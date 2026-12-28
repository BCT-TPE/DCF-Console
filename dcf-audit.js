/* Audit Center (2026-12-16 meeting 9 to 12). Runs inside the DCF code (dcf-bridge.js loads it after the manager's files), so it
   uses that code's own variables: auditIssues, db, page, render…
   - Nobody closes an issue by hand. Every save checks the open issues again; what is solved closes itself, and opens again if the
     problem comes back.
   - The list only has open issues: no AUD number, no Open / Closed tabs, no Action column.
   - A solved issue stays in its place as "Resolved" until the user leaves the page or scans. After that it is under "N resolved today".
   - "Last full scan" only changes with a scan; "Updated" is the last time a save changed the list. */
let auditReady=false,auditDone=0,auditJust=new Set(),auditShown=new Set(),auditTodayOpen=false,auditEnterAt=0;/* auditEnterAt: when this visit to the page started, for the motion that plays once */
const auditKey=n=>String(n).toLowerCase().replace(/[^a-z]/g,'').replace(/(mm|deg)$/,'');
const auditCell=(f,size,key)=>{const g=f&&(f.bikeGeometry||[]).find(x=>x.size===size),v=g&&g.fields.find(x=>auditKey(x.name)===auditKey(key));return v&&String(v.value).trim()!==''?String(v.value).trim():''};
/* (2026-12-16 review Ease of use 1) geometry values that are still empty, as [{size,name}]: every field the frame has, in every size
   it comes in. A frame without any geometry counts the standard fields. The frame panel's tag and the issues below both use this. */
const geoMissing=f=>{const geo=f.bikeGeometry||[],names=new Map();for(const z of f.availableSizes||[])for(const v of geo.find(g=>g.size===z)?.fields||[])if(!names.has(auditKey(v.name)||v.name))names.set(auditKey(v.name)||v.name,v.name);
  const list=names.size?[...names.values()]:GEO_FIELDS.map(x=>x[0]);
  return (f.availableSizes||[]).flatMap(z=>{const g=geo.find(x=>x.size===z);return list.filter(n=>!g||!g.fields.some(v=>(v.name===n||auditKey(v.name)&&auditKey(v.name)===auditKey(n))&&String(v.value).trim()!=='')).map(name=>({size:z,name}))})};
const auditSingle=x=>x.message.match(/欄位 ([A-Za-z]+) 沒有值/);
/* every empty value is in the list once: up to three in one size are a row each ("stackMm has no value"), more are one row with
   the number ("18 geometry values missing"), which stays until that size is complete */
function auditGeoSync(){
  let changed=false,n=Math.max(0,...auditIssues.map(x=>+String(x.id).replace(/\D/g,'')||0));
  const at=x=>x.ref?.kind==='frames'&&x.status==='open',add=o=>{auditIssues.push({id:'AUD-'+String(++n).padStart(3,'0'),severity:'critical',category:'Geometry',firstSeen:new Date().toISOString(),status:'open',isNew:auditReady,...o});changed=true};
  for(const f of db.frames){const miss=geoMissing(f);
    for(const z of f.availableSizes){const list=miss.filter(m=>m.size===z);if(!list.length)continue;
      const here=auditIssues.filter(x=>at(x)&&x.ref.id===f.id&&x.ref.size===z),group=here.find(x=>x.missing),keys=new Set(list.map(m=>auditKey(m.name))),singles=here.filter(x=>{const m=auditSingle(x);return m&&keys.has(auditKey(m[1]))});
      const base={object:`${f.name} · ${z}`,ref:{kind:'frames',id:f.id,size:z}};
      if(group||list.length>3||[...keys].includes('')){
        if(group){if(group.missing!==list.length){group.missing=list.length;changed=true}}else add({...base,missing:list.length,message:'Geometry 數值未填完',...(singles.length?{firstSeen:singles.map(x=>x.firstSeen).sort()[0]}:{})});
        if(singles.length){auditIssues=auditIssues.filter(x=>!singles.includes(x));changed=true}}
      else{const have=new Set(singles.map(x=>auditKey(auditSingle(x)[1])));
        for(const m of list)if(!have.has(auditKey(m.name))){const unit=(GEO_FIELDS.find(g=>auditKey(g[0])===auditKey(m.name))||[])[1];
          add({...base,message:`必要 Geometry 欄位 ${m.name.trim().toLowerCase().replace(/[^a-z]+([a-z])/g,(_,c)=>c.toUpperCase()).replace(/[^A-Za-z]/g,'')+(unit==='mm'?'Mm':'')} 沒有值`})}}}}
  return changed}
/* (2026-12-22 review Equipment 2) the same frame name can be in the list for two model years: an issue belongs to the frame it was
   found on (ref.id), not to the first frame with that name, and the name shown has the year: "TCR Advanced SL · 2027" */
const auditObjectBase=auditObject;
auditObject=function(x){
  const ref=x.ref||{},r=ref.id&&(db[ref.kind]||[]).find(v=>v.id===ref.id),name=f=>`${f.name} · ${f.modelYear}`;
  if(r&&ref.kind==='frames')return {frame:r,kind:'frames',name:name(r),size:ref.size||'',img:r.imageURL};
  if(r)return {frame:null,acc:r,kind:ref.kind,name:`${r.brand} ${r.type}`,size:'',img:r.imageURL};
  const none={frame:null,kind:'',name:x.object,size:'',img:''};
  if(ref.id)return ref.year?{...none,name:`${ref.size?x.object.slice(0,-(' · '+ref.size).length):x.object} · ${ref.year}`,size:ref.size||''}:none;/* deleted: the year it had */
  const o=auditObjectBase(x);if(!o.frame)return o;
  /* "Defy Advanced 1 · 2026" is about that year only */
  const y=(x.object.match(/ · (\d{4})$/)||[])[1],f=y?db.frames.find(v=>v.name===o.name&&String(v.modelYear)===y):o.frame;
  return f?{...o,frame:f,name:name(f),img:f.imageURL}:none};
const auditLabel=x=>{const o=auditObject(x);return o.name+(o.size?' · '+o.size:'')};
const auditSnap=x=>JSON.stringify(Object.entries(x).filter(([k])=>k!=='appVisibility').sort());
/* what the issue was about when it was found: the record, the size, and the value that was wrong */
function auditRemember(x){
  if(x.ref)return x;const o=auditObject(x),r=o.frame||o.acc;x.ref={kind:o.kind,id:r?r.id:'',size:o.size||''};
  if(!r)return x;const m=x.message.match(/^([A-Za-z]+) (?:([\d.]+)°? |數值)?超出/);
  if(m)x.ref.was=m[2]||auditCell(o.frame,o.size,m[1]);else if(/圖片仍是舊版/.test(x.message))x.ref.was=r.imageURL||'';else if(x.category==='Catalog Sync')x.ref.was=auditSnap(r);
  return x}
/* is the problem still there? */
function auditStill(x){
  const ref=x.ref||{},list=db[ref.kind]||[];let m;
  if(!ref.id){/* on the website, no frame here yet */const [n,y]=x.object.split(' · ');return !db.frames.some(f=>f.name===n&&(!y||String(f.modelYear)===y))}
  const r=list.find(v=>v.id===ref.id);if(!r)return false;/* deleted */
  if(ref.size&&!r.availableSizes.includes(ref.size))return false;
  if(x.missing)return geoMissing(r).some(v=>v.size===ref.size);
  if(m=x.message.match(/欄位 ([A-Za-z]+) 沒有值/))return !auditCell(r,ref.size,m[1]);
  if(m=x.message.match(/^([A-Za-z]+) 比 (\S+) 尺寸小/)){const a=auditCell(r,ref.size,m[1]),b=auditCell(r,m[2],m[1]);return a!==''&&b!==''&&Number(a)<Number(b)}
  if(m=x.message.match(/^([A-Za-z]+) .*超出|^([A-Za-z]+) 數值超出/))return auditCell(r,ref.size,m[1]||m[2])===ref.was;
  if(m=x.message.match(/官網有 (\S+) 尺寸/))return !r.availableSizes.includes(m[1]);
  if(/圖片仍是舊版/.test(x.message))return (r.imageURL||'')===ref.was;
  if(/已下架/.test(x.message))return r.appVisibility!=='hidden';
  return auditSnap(r)===ref.was}
/* (2026-12-18, review Ease of use 3) a Hidden frame is still being set up and does not reach the App: its critical issues count as
   warnings, so they don't turn the red notice on for every page. Showing the frame in the App makes them critical again. */
function auditVisSync(){let changed=false;
  for(const x of auditIssues){if(x.status!=='open'||!x.ref||x.ref.kind!=='frames'||!x.ref.id)continue;const f=db.frames.find(v=>v.id===x.ref.id);if(!f)continue;
    const base=x.baseSeverity||x.severity,sev=base==='critical'&&f.appVisibility==='hidden'?'warning':base;
    if(!x.baseSeverity&&base==='critical'){x.baseSeverity=base;changed=true}
    if(x.severity!==sev){x.severity=sev;changed=true}}
  return changed}
function auditRecheck(){
  let n=0,changed=false;
  for(const x of auditIssues){
    if(x.status==='open'){auditRemember(x);
      /* a renamed record keeps its issue */
      const r=x.ref.id&&(db[x.ref.kind]||[]).find(v=>v.id===x.ref.id);if(r){const now=x.ref.kind==='frames'?r.name+(x.ref.size?' · '+x.ref.size:''):`${r.brand} ${r.type}`;if(x.object!==now){x.object=now;changed=true}}
      if(!auditStill(x)){x.status='closed';x.auto=true;x.isNew=false;x.closedAt=new Date().toISOString();auditJust.add(x.id);n++}}
    else if(x.auto&&!x.missing&&auditStill(x)){x.status='open';delete x.auto;delete x.closedAt;auditJust.delete(x.id);changed=true}}
  if(auditGeoSync())changed=true;
  if(auditVisSync())changed=true;
  /* the year stays with the issue, for when its frame is deleted */
  for(const x of auditIssues)if(x.status==='open'&&x.ref?.kind==='frames'){const f=db.frames.find(v=>v.id===x.ref.id);if(f)x.ref.year=f.modelYear}
  if(n||changed){auditSettings.updated=new Date().toISOString();saveAuditSettings()}
  saveAudit();return n}
/* every save checks again. The toast of that save says how many were solved; a save without a toast gets its own */
(function(){const base=save;save=function(){const ok=base.apply(this,arguments);if(ok&&auditReady){const n=auditRecheck();if(n){auditDone+=n;setTimeout(()=>{if(auditDone)toast(auditTakeDone())})}if(eqHook&&eqHook.alerts)eqHook.alerts()}return ok}})();
function auditTakeDone(){const n=auditDone;auditDone=0;return n?localized(`${n} ${n===1?'issue':'issues'} resolved`,`已解決 ${n} 個問題`):''}
/* first look at stored issues: one that is already solved closes quietly, as of the last scan (it was not solved today) */
function auditStart(){
  /* demo data: frames have no Wheelbase field, so that issue is about Reach, and the cell is empty like the issue says */
  const w=auditIssues.find(x=>x.id==='AUD-012'&&x.demo&&x.status==='open'&&/wheelbase/.test(x.message)),g=w&&db.frames.find(f=>f.id==='FR-005')?.bikeGeometry?.find(x=>x.size==='S'),r=g&&g.fields.find(v=>v.name==='Reach'&&String(v.value)==='375');
  if(r){g.fields=g.fields.filter(v=>v!==r);w.message='必要 Geometry 欄位 reachMm 沒有值';save();saveAudit()}
  const was=auditSettings.updated,open=new Set(auditIssues.filter(i=>i.status==='open').map(i=>i.id));auditReady=true;
  if(auditRecheck()){auditIssues.forEach(i=>{if(open.has(i.id)&&i.status==='closed')i.closedAt=new Date(auditSettings.lastScan).toISOString()});saveAudit()}
  if(was)auditSettings.updated=was;else delete auditSettings.updated;auditDemoDates();saveAudit();saveAuditSettings();auditJust.clear()}
/* leaving the page: what was shown as Resolved moves to "resolved today" */
function auditLeave(){auditShown.forEach(id=>auditJust.delete(id));auditShown.clear();auditTodayOpen=false;auditEnterAt=0}

/* a demo scan never finds an empty value: those are already in the list, saving finds them */
(function(){const base=auditScanFindings,real=x=>!auditSingle(x);
  /* (2026-12-21 review Candace 1) a scan shows the latest result: rows shown as Resolved go under "N resolved today", and a
     solved issue that is back opens again */
  auditScanFindings=function(){auditRecheck();auditJust.clear();auditShown.clear();auditTodayOpen=false;let out=[];for(let i=0;i<40&&!out.length;i++)out=base().filter(real);return out.map(auditRemember)}})();

/* (2026-12-28, client review 1) the list has two parts, "Fix now" (critical) and "Review when you can" (the rest), with one row per
   bike: its picture and name once, its issues as lines next to it. What waited longest is on top. In the second part warnings come
   before info. Lines just resolved stay where they were. */
function auditGroups(crit){
  const groups=new Map(),t=x=>+new Date(x.firstSeen);
  auditIssues.filter(x=>(x.status==='open'||auditJust.has(x.id))&&(x.severity==='critical')===crit&&auditSevs[x.severity]!==false)
    .forEach(x=>{const k=auditObject(x).name;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)});
  return [...groups.values()].map(list=>{const items=[...list].sort((a,b)=>auditRank[a.severity]-auditRank[b.severity]||t(a)-t(b));return {items,worst:auditRank[items[0].severity],first:t(items[0])}})
    .sort((a,b)=>a.worst-b.worst||a.first-b.first)}
/* the one "Fix next issue" opens: the first open line under Fix now, whatever the list is filtered to */
function auditNextIssue(){const sevs=auditSevs;auditSevs={critical:true};const x=auditGroups(true).flatMap(g=>g.items).find(x=>x.status==='open');auditSevs=sevs;return x||null}
const auditDays=v=>{const d=new Date(v),n=new Date();return Math.max(0,Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5))};
const auditOpenFor=v=>{const n=auditDays(v);return n?localized(`Open ${n} ${n===1?'day':'days'}`,`已放 ${n} 天`):localized('Found today','今天發現')};
/* when the scheduled scan runs next, after a given time */
function auditNextScan(from){const s=auditSettings,at=(d,t)=>{const [h,m]=String(t||'03:00').split(':');d.setHours(+h,+m,0,0);return d},d=new Date(from);
  if(s.scheduleMode==='weekly'){const n=at(new Date(d),s.weeklyTime);n.setDate(n.getDate()+(Number(s.weeklyDay)%7-n.getDay()+7)%7);if(n<=d)n.setDate(n.getDate()+7);return n}
  if(s.scheduleMode==='monthly'){const day=(y,m)=>{const last=new Date(y,m+1,0).getDate();return at(new Date(y,m,Math.min(Number(s.monthlyDay)||last,last)),s.monthlyTime)},n=day(d.getFullYear(),d.getMonth());return n>d?n:day(d.getFullYear(),d.getMonth()+1)}
  if(s.scheduleMode==='daily'){const n=at(new Date(d),s.dailyTime);if(n<=d)n.setDate(n.getDate()+1);return n}
  const n=Math.max(1,Number(s.intervalValue)||1);if(s.intervalUnit==='hours')d.setHours(d.getHours()+n);else d.setDate(d.getDate()+n*(s.intervalUnit==='weeks'?7:1));return d}
/* demo data: its dates move along with today, so the list looks the same whenever it is shown (oldest critical: 28 days). The
   scheduled scans since the last visit count as done */
function auditDemoDates(){
  const n=new Date(),by=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(2026,11,23))/864e5);
  if(by>0)for(const d of auditDefaults){const x=d.status==='open'&&auditIssues.find(v=>v.id===d.id);if(!x)continue;const t=new Date(d.firstSeen);t.setDate(t.getDate()+by);x.firstSeen=t.toISOString()}
  let last=new Date(auditSettings.lastScan);if(isNaN(last))return;
  for(let i=0;i<20000;i++){const next=auditNextScan(last);if(!(next>last)||next>n)break;last=next}
  if(last>new Date(auditSettings.lastScan))auditSettings.lastScan=last.toISOString()}
const auditAgo=v=>{const m=Math.floor((Date.now()-new Date(v))/6e4);return m<1?localized('just now','剛剛'):m<60?localized(`${m} min ago`,`${m} 分鐘前`):m<1440?localized(`${Math.floor(m/60)} h ago`,`${Math.floor(m/60)} 小時前`):fmtDateTime(v)};
const auditToday=()=>{const d=new Date().toDateString();return auditIssues.filter(x=>x.status==='closed'&&x.closedAt&&new Date(x.closedAt).toDateString()===d).sort((a,b)=>new Date(b.closedAt)-new Date(a.closedAt))};

/* (2026-12-21 demo check) the message names a field the way the frame's geometry table does ("Stack", not "stackMm") and calls the
   frame list Bike Catalog. The stored message stays as it is: the checks above read the field from it. */
function auditText(m){
  const N=w=>{const k=auditKey(w),g=GEO_FIELDS.find(x=>auditKey(x[0])===k);return g?g[0]:w.replace(/Mm$|Deg$/,'').replace(/([A-Z])/g,' $1').trim().replace(/^./,c=>c.toUpperCase())};let r;
  if(r=m.match(/^必要 Geometry 欄位 ([A-Za-z]+) 沒有值$/))return localized(`${N(r[1])} has no value`,`${N(r[1])} 沒有值`);
  if(r=m.match(/^([A-Za-z]+) ([\d.]+°?) 超出同車系範圍$/))return localized(`${N(r[1])} ${r[2]} is outside the range for this series`,`${N(r[1])} ${r[2]} 超出同車系範圍`);
  if(r=m.match(/^([A-Za-z]+) 數值超出同車系範圍$/))return localized(`${N(r[1])} is outside the range for this series`,`${N(r[1])} 數值超出同車系範圍`);
  if(r=m.match(/^([A-Za-z]+) 比 (\S+) 尺寸小，尺寸順序不合理$/))return localized(`${N(r[1])} is smaller than size ${r[2]}, so the size order is wrong`,`${N(r[1])} 比 ${r[2]} 尺寸小，尺寸順序不合理`);
  if(r=m.match(/^官網有 (\S+) 尺寸，但車架清單沒有$/))return localized(`The official website lists size ${r[1]}, but Bike Catalog does not`,`官網有 ${r[1]} 尺寸，但車款目錄沒有`);
  if(/^官網已上架，但 Frame List 找不到對應車架$/.test(m))return localized('Published on the official website, but no matching frame exists in Bike Catalog','官網已上架，但車款目錄找不到對應車架');
  if(/^缺少踏板高度 stackHeightMm/.test(m))return localized('Pedal stack height is missing, so a default is used in calculations','缺少踏板高度，計算時改用預設值');
  const fixed={'官網規格已更新，CMS 的坐墊資料尚未同步':'The official specs changed, but the saddle data in the CMS is not synced yet','官網圖片已更新，車架圖片仍是舊版':'The official website has a new image, but the frame image is still the old one','官網已下架，但 App 仍顯示這個坐墊':'Removed from the official website, but the App still shows this saddle','官網已下架，但 CMS 仍保留此車款':'Removed from the official website, but the CMS still keeps this model'};
  if(fixed[m])return localized(fixed[m],m);
  if(r=m.match(/^官網車名已改為 (.+)$/))return localized(`The official website renamed it ${r[1]}`,m);
  return m}
function auditGroupHtml({items},n,end){
  const open=items.filter(x=>x.status==='open'),to=open.find(x=>auditObject(x).kind||x.category==='Catalog Sync'),o=auditObject(items[0]),span=`rowspan="${items.length}"`,photo=o.img?`<img src="${esc(o.img)}" alt="">`:bikeSvg('#8a9bb0');
  const name=to?`<button type="button" class="audit-name-link audit-name" data-audit-action="open:${to.id}">${esc(o.name)}</button>`:`<span class="audit-name">${esc(o.name)}</span>`;
  return items.map((x,i)=>{const done=x.status==='closed',lead=i===0,go=done?lead&&to:to&&x,crit=x.severity==='critical',size=auditObject(x).size;
    const sev=done?`<span class="audit-sev audit-resolved">${icon('check',16)}${localized('Resolved','已解決')}</span>`:`<span class="audit-sev ${x.severity}"><i class="audit-dot ${x.severity}"></i>${severityLabel(x.severity)}</span>`;
    const cls=[lead?'audit-lead':'audit-cont',items.length>1&&'audit-multi',i===items.length-1&&'audit-last',end&&'audit-end',crit&&'audit-crit-row',go&&'is-link',done&&'is-done',!open.length&&'is-all-done',items.some(v=>v.isNew)&&'audit-is-new',items.some(v=>auditFlash.has(v.id))&&'audit-flash'].filter(Boolean).join(' ');
    return `<tr class="${cls}" style="--n:${n}" ${go?`data-audit-row="${go.id}"`:''}>${lead?`<td class="audit-bike" ${span}>${items.some(v=>v.isNew)?'<span class="audit-new-dot"><span class="sr-only">新問題</span></span>':''}<div class="audit-obj"><span class="audit-thumb">${photo}</span><span class="audit-obj-text"><strong>${name}</strong></span></div></td>`:''}<td>${sev}</td><td class="audit-msg">${size?`<span class="audit-size">${esc(size)}</span>`:''}${esc(x.missing?localized(`${x.missing} geometry ${x.missing===1?'value':'values'} missing`,`還缺 ${x.missing} 格 Geometry 數值`):auditText(x.message))}</td><td class="audit-time">${esc(done?auditAgo(x.closedAt):auditOpenFor(x.firstSeen))}</td>${lead?`<td class="audit-act" ${span}>${to&&items.some(v=>v.severity==='critical')?`<button type="button" class="btn" data-audit-action="open:${to.id}" aria-label="${esc(localized('Fix','修正')+' '+o.name)}">${localized('Fix','修正')}</button>`:''}</td>`:''}</tr>`}).join('')}

auditPage=function(){
  const open=auditIssues.filter(x=>x.status==='open'),count=k=>open.filter(x=>x.severity===k).length,today=auditToday(),clear=!open.length;
  if(clear&&!auditJust.size)auditSevs={critical:true,warning:true,info:true};
  const fix=auditGroups(true),later=auditGroups(false);auditShown=new Set([...auditJust]);
  const only=v=>Object.keys(auditSevs).every(k=>auditSevs[k]===(k===v)),filtered=Object.values(auditSevs).some(v=>v===false);
  const shown=[...fix,...later].flatMap(g=>g.items),inList=new Set(shown.map(x=>x.id)),rest=clear?today:today.filter(x=>!inList.has(x.id));
  /* motion plays once per visit, after the 0.9s skeleton. The page is drawn again while it plays: --t keeps it going from where it was */
  if(!auditEnterAt&&/^(#audit.*|#?)$/.test(location.hash))auditEnterAt=Date.now();
  const past=Date.now()-auditEnterAt,motion=past<3600?` audit-enter" style="--t:${900-past}ms`:'';
  const up=auditSettings.updated&&new Date(auditSettings.updated)>new Date(auditSettings.lastScan)?` · ${localized('Updated','更新於')} ${auditAgo(auditSettings.updated)}`:'';
  const crit=count('critical'),others=open.length-crit,critOpen=open.filter(x=>x.severity==='critical'),bikes=new Set(critOpen.map(x=>auditObject(x).name)).size,oldest=Math.max(0,...critOpen.map(x=>auditDays(x.firstSeen)));
  const was=crit+auditIssues.filter(x=>x.status==='closed'&&x.severity==='critical'&&auditJust.has(x.id)).length,tick='<span class="audit-tick"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7"/></svg></span>';
  const next=localized('Next scan: ','下次掃描：')+fmtDateTime(auditNextScan(new Date())),n=(k,en,zh)=>localized(`${db[k].length} ${db[k].length===1?en:en+'s'}`,`${db[k].length} ${zh}`);
  const status=clear?`<section class="audit-status is-ok${today.length?'':' is-alone'}">${tick}<div class="audit-status-text"><h2>${localized('All clear','全部完成')}</h2><p>${localized(`No open issues in ${n('frames','frame','')}, ${n('pedals','pedal','')} and ${n('saddles','saddle','')}. ${next}.`,`${n('frames','','台車架')}、${n('pedals','','個踏板')}、${n('saddles','','個坐墊')}都沒有待處理的問題。${next}。`)}</p></div></section>`
    :crit?`<section class="audit-status is-critical"><strong class="audit-count">${was>crit&&motion?`<span class="audit-count-old" aria-hidden="true">${was}</span>`:''}<span class="audit-count-now">${crit}</span></strong><div class="audit-status-text"><h2>${crit===1?localized('Critical issue needs fixing now','個重大問題要馬上處理'):localized('Critical issues need fixing now','個重大問題要馬上處理')}</h2><p>${localized(`May affect fitting results on ${bikes} ${bikes===1?'bike':'bikes'}.${oldest?` Oldest open for ${oldest} ${oldest===1?'day':'days'}.`:''}`,`可能影響 ${bikes} 台車的 Fitting 結果。${oldest?`最久的已經放了 ${oldest} 天。`:''}`)}</p></div><button type="button" class="btn primary" data-audit-action="open:${auditNextIssue().id}">${localized('Fix next issue','修正下一個')}</button></section>`
    :`<section class="audit-status is-ok">${tick}<div class="audit-status-text"><h2>${localized('No critical issues','沒有重大問題')}</h2><p>${localized(`${others} other ${others===1?'issue':'issues'} to review when you can.`,`還有 ${others} 個問題，有空再看。`)}</p></div></section>`;
  const card=(k,t)=>`<button type="button" class="${only(k)?'active':''}" data-audit-severity="${k}" aria-pressed="${only(k)}"><span class="audit-sum-label"><i class="audit-dot ${k}"></i>${t}</span><strong>${count(k)}</strong></button>`;
  const cols='<colgroup><col class="c-obj"><col class="c-sev"><col class="c-msg"><col class="c-time"><col class="c-act"></colgroup>';
  let row=0;const part=(title,groups,extra='')=>`<table class="audit-table">${cols}<thead><tr><th colspan="5"><span class="audit-part">${title}${extra}</span></th></tr></thead>${groups.length?`<tbody>${groups.map((g,i)=>auditGroupHtml(g,row++,i===groups.length-1)).join('')}</tbody>`:''}</table>`;
  const all=rest.length>4&&clear,list=clear?(auditTodayOpen?rest:rest.slice(0,4)):auditTodayOpen?rest:[];
  const done=rest.length?part(localized('Resolved today','今天解決')+`<span class="audit-part-n">${rest.length}</span>`,list.map(x=>({items:[x]})),clear?'':`<button type="button" class="text-link" data-audit-today aria-expanded="${auditTodayOpen}">${auditTodayOpen?localized('Hide','收合'):localized('Show','顯示')}</button>`)
    +(all?`<div class="audit-more"><button type="button" class="text-link" data-audit-today aria-expanded="${auditTodayOpen}">${auditTodayOpen?localized('Show less','收合'):localized(`Show all ${rest.length}`,`顯示全部 ${rest.length} 個`)}</button></div>`:''):'';
  const body=(filtered?`<p class="audit-result">${shown.length} 筆符合篩選 <button type="button" data-audit-clear>Clear</button></p>`:'')
    +(clear?'':(fix.length?part(crit?localized('Fix now','馬上修正')+`<span class="audit-part-n">${localized(`${crit} ${crit===1?'issue':'issues'} on ${bikes} ${bikes===1?'bike':'bikes'}`,`${bikes} 台車，${crit} 個問題`)}</span>`:localized('Fixed','已修正'),fix):'')+(later.length?part(localized('Review when you can','有空再看')+(n2=>n2?`<span class="audit-part-n">${localized(`${n2} ${n2===1?'issue':'issues'}`,`${n2} 個問題`)}</span>`:'')(later.flatMap(g=>g.items).filter(x=>x.status==='open').length),later):'')+(shown.length?'':`<div class="audit-empty">${eqNoMatch('issues','data-eq-audit-clear')}</div>`))+done;
  return `<div class="audit-page${motion}"><div class="audit-hero">`+header('Audit Center',`<span class="audit-sched">${localized('Last full scan: ','最近完整掃描：')}<span>${esc(fmtDateTime(auditSettings.lastScan))}</span>${up}</span>${infoTip('同一個問題再次掃到只會更新時間，不會重複新增。','掃描規則')}<button type="button" class="text-link" id="audit-settings-inline">${localized('Scan & email settings','掃描與 Email 設定')}</button>`,'<button type="button" class="btn audit-scan-btn" id="audit-scan">立即掃描</button>')
    +`<div class="audit-top">${status}${clear?'':`<section class="audit-side" aria-label="問題摘要">${card('warning','警告')}${card('info','資訊')}</section>`}</div></div>${body?`<section class="card audit-card"><div class="audit-table-wrap">${body}</div></section>`:''}</div>`};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-audit-today]')){auditTodayOpen=!auditTodayOpen;render();$('[data-audit-today]')?.focus()}});
