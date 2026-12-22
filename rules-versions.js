/* Rules Library versions follow the API flow (2026-12-09).
   Size Charts and Algorithms list their versions in the left card, create a new version
   with Duplicate (auto-numbered), confirm before Publish, save edits right away, and show
   the same read-only notice as API. Rules have no Active state: Draft → Published, and several versions can be published at once. */
(function(){
const L=localized;
const verParts=v=>String(v||'').replace(/^v/i,'').split('.').map(Number);
const verOk=v=>/^v\d+(\.\d+)*$/i.test(String(v||''));
const verCmp=(a,b)=>{const x=verParts(a),y=verParts(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
const verNext=labels=>{const ok=labels.filter(verOk).sort(verCmp);if(!ok.length)return 'v1.0';const p=verParts(ok.at(-1));while(p.length<2)p.push(0);p[p.length-1]++;return 'v'+p.join('.')};
/* version numbers start at v1.0: a chain that still has v0.x labels is renumbered v1.0, v1.1, … in its current order */
const renumber=(items,get,set)=>{if(!items.some(x=>verParts(get(x))[0]<1))return null;const map={};items.slice().sort((x,y)=>verCmp(get(x),get(y))).forEach((x,i)=>{const nv='v1.'+i;map[get(x)]=nv;set(x,nv)});return map};
const lockNote=(status,newer)=>`<div class="ct-lock">${icon('info',16)}<span>${status==='Published'?L('This version is live for users and read-only.','這個版本正在前台使用，無法編輯。','这个版本正在前台使用，无法编辑。'):L('This version is retired and read-only.','這個版本已停用，無法編輯。','这个版本已停用，无法编辑。')} ${status==='Retired'||newer?L('Switch to the newer version to make changes.','請切換到較新的版本修改。','请切换到较新的版本修改。'):L('Duplicate it to make changes.','請複製成新版本後修改。','请复制成新版本后修改。')}</span></div>`;
/* deleting a version some frames use: say where those frames go */
const framesNote=(n,to)=>!n?'':' '+(to?L(`${n} frame${n>1?'s':''} using it will switch to ${to}.`,`使用中的 ${n} 台車架會改用 ${to}。`,`使用中的 ${n} 台车架会改用 ${to}。`):L(`${n} frame${n>1?'s':''} using it will be left unassigned.`,`使用中的 ${n} 台車架會變成未指派。`,`使用中的 ${n} 台车架会变成未指派。`));
const deleteText=()=>L('This version and its changes will be removed. This cannot be undone.','這個版本和它的修改都會被移除，無法復原。','这个版本和它的修改都会被移除，无法复原。');
const btn=(attr,label,cls='btn')=>`<button type="button" class="${cls}" ${attr}>${label}</button>`;
/* Edit / Delete live in the site's ⋯ action menu (same component as the output menu), placed after the main buttons */
const moreMenu=items=>`<details class="action-menu al-menu rv-more"><summary aria-label="${L('More actions','更多操作','更多操作')}">⋯</summary><div class="action-popover">${items.map(([attrs,label,danger])=>`<button type="button" ${attrs}${danger?' class="danger"':''}>${label}</button>`).join('')}</div></details>`;
const editItem=attrs=>[attrs,L('Edit','編輯','编辑')],deleteItem=attrs=>[attrs,L('Delete','刪除','删除'),true];
const createdToast=v=>{if(typeof toast==='function')toast(L(`${v} created · Draft`,`已建立 ${v} · 草稿`,`已建立 ${v} · 草稿`))};
const verRow=(attr,label,status,active)=>`<button type="button" class="ct-nav-ver${active?' active':''}" ${attr}><span>${esc(label)}</span>${ctStatusPill(status)}</button>`;
/* collapsible list like the earlier API nav: name + chevron + count; status only on version rows */
var rvOpen={};
/* version lists go by version number, newest first; Published is not pinned to the top. A Draft shows the next number, so it comes first */
/* Rules 3: the confirm button names the action ("Publish v1.1"), not "Confirm" */
const publishBtn=v=>{const b=document.querySelector('#studio-dialog-form button[type=submit]');if(b)b.textContent=L(`Publish ${v}`,`發布 ${v}`,`发布 ${v}`)};
/* Rules 5: every completed publish gets its own toast */
const publishedToast=(nm,v)=>{if(typeof toast==='function')toast(L(`${nm} ${v} published`,`已發布 ${nm} ${v}`,`已发布 ${nm} ${v}`))};
/* (2026-12-15, review Rules 2) a Draft shows the number it will be published as, like API: "v1.1" + Draft */
const draftTag=(st,line,next)=>{if(st!=='Draft'||!line)return;const tag=line.querySelector('.ct-ver-tag');if(tag)tag.textContent=next();else line.querySelector('.ct-status')?.insertAdjacentHTML('beforebegin',`<span class="pill ct-ver-tag">${esc(next())}</span>`)};
/* (2026-12-15, review Rules 1) one line about the frames a Draft affects, for Size Charts and Algorithms */
const draftNote=(old,n)=>!old?L('Not used by any frame yet','目前沒有車架使用','目前没有车架使用'):n?L(`Replaces ${old} on ${n} frame${n>1?'s':''} when published`,`發布後取代 ${old}，${n} 台車架會改用`,`发布后取代 ${old}，${n} 台车架会改用`):L(`Replaces ${old} when published`,`發布後取代 ${old}`,`发布后取代 ${old}`);
const newestFirst=(list,status,ver)=>[...list].sort((a,b)=>(status(b)==='draft')-(status(a)==='draft')||verCmp(ver(b),ver(a)));
const publishNote=v=>L(`${v} becomes available to use. After that it can no longer be edited.`,`${v} 發布後即可使用，之後就無法再編輯。`,`${v} 发布后即可使用，之后就无法再编辑。`);
const rvGroup=(key,name,count,cur,rows)=>{if(rvOpen[key]===undefined&&cur)rvOpen[key]=true;const open=!!rvOpen[key];return `<div class="ct-nav-group${open?' open':''}"><button type="button" class="ct-nav-api${cur?' current':''}" data-rv-toggle="${esc(key)}" aria-expanded="${open}"><span class="ct-chev" aria-hidden="true">${icon('chevron',16)}</span><span class="ct-nav-name">${esc(name)}</span><span class="ct-nav-count">${count}</span></button>${open?`<div class="ct-nav-vers">${rows}</div>`:''}</div>`};

/* ---------- Size Charts: each version is one chart record; records of one chart share a family ---------- */
const fam=c=>c.family||c.id;
/* same rules as Algorithms (2026-12-10): at most one Published + one Draft per chart. The Draft shows the number it will get (2026-12-15); the Published version it replaces becomes Suspended (read-only history). Renaming the Draft only renames the Draft. */
const chartStatus=c=>c.status==='draft'?'Draft':c.status==='suspended'?'Suspended':'Published';
if(sizeCharts.some(c=>c.status==='retired')){for(const c of sizeCharts)if(c.status==='retired')c.status='suspended';saveSizeCharts()}
const familyOf=c=>sizeCharts.filter(x=>fam(x)===fam(c)).sort((a,b)=>verCmp(b.version,a.version));
/* one Published per chart (newest wins; the others become Suspended and their frames follow it) and at most one Draft
   (drafts older than the Published one were demoted versions: Suspended; of the rest the newest stays Draft) */
(function onePublishedChart(){let changed=false,moved=false;const seen=new Set();for(const c of sizeCharts){if(seen.has(fam(c)))continue;seen.add(fam(c));const f=familyOf(c),pubs=f.filter(x=>x.status==='published'),keep=pubs[0];
  for(const x of pubs.slice(1)){x.status='suspended';changed=true;for(const k of Object.keys(sizeChartAssignments))if(sizeChartAssignments[k]===x.id){sizeChartAssignments[k]=keep.id;moved=true}}
  if(keep)for(const x of f)if(x.status==='draft'&&verCmp(x.version,keep.version)<=0){x.status='suspended';changed=true}
  for(const x of f.filter(x=>x.status==='draft').slice(1)){x.status='suspended';changed=true}}
  if(changed)saveSizeCharts();if(moved)saveSizeChartAssignments()})();
/* (2026-12-15) an assignment always points at the Published version. Publishing used to move the frames but not the parent rows
   (Year, Brand, Bicycle, Category), so the next change in Equipment wrote the suspended chart back onto every frame under them
   and Fitting Workspace step 2 had nothing to run. Runs on load (repairs saved data) and after every publish. */
function followPublished(){const live=id=>{const c=sizeCharts.find(x=>x.id===id);return c?c.status==='published'?id:familyOf(c).find(x=>x.status==='published')?.id||'':''};
  let moved=false;for(const [k,id] of Object.entries(sizeChartAssignments))if(id&&live(id)!==id){sizeChartAssignments[k]=live(id);moved=true}if(moved)saveSizeChartAssignments();
  let g;try{g=JSON.parse(localStorage.getItem('frame-group-assign-v1'))}catch{}if(!g)return;let up=false;
  for(const [k,id] of Object.entries(g.chart||{})){const to=live(id);if(to!==id){if(to)g.chart[k]=to;else delete g.chart[k];up=true}}
  for(const [k,id] of Object.entries(g.algo||{}))if(!studio.algorithms.some(a=>a.id===id&&a.versions.some(v=>v.status==='published'))){delete g.algo[k];up=true}
  if(up){localStorage.setItem('frame-group-assign-v1',JSON.stringify(g));dispatchEvent(new Event('group-assign-changed'))}}
followPublished();
const familyPick=f=>f.find(x=>x.status==='published')||f.find(x=>x.status==='draft')||f[0];
const chartDraft=f=>f.find(x=>x.status==='draft');
const chartNextVer=f=>verNext(f.filter(x=>x.status!=='draft').map(x=>x.version));
const families=()=>{const seen=new Map();for(const c of sizeCharts){const k=fam(c);if(!seen.has(k))seen.set(k,familyOf(c))}return [...seen.values()]};
{let changed=false;for(const g of families())if(renumber(g,c=>c.version,(c,v)=>c.version=v))changed=true;if(changed)saveSizeCharts()}

/* (2026-12-16, review Ease of use 3) whole centimetres between the first and the last range that no size covers; overlaps are normal */
const chartGaps=(rows,k)=>{const rs=rows.map(x=>(String(x[k]).match(/\d+(?:\.\d+)?/g)||[]).map(Number)).filter(x=>x.length===2).sort((a,b)=>a[0]-b[0]),out=[];let end=null;
  for(const [lo,hi] of rs){if(end!==null&&lo-end>1){const a=Math.floor(end)+1,b=Math.ceil(lo)-1;out.push(a===b?String(a):a+'–'+b)}end=end===null?hi:Math.max(end,hi)}return out};
/* (2026-12-18, review Ease of use 10) two sizes that share more than 5 cm (or one inside the other): the App can't tell them apart well */
const RV_OVERLAP=5;
const chartOverlaps=(rows,k)=>{const rs=rows.map(x=>[x[0],...(String(x[k]).match(/\d+(?:\.\d+)?/g)||[]).map(Number)]).filter(x=>x.length===3).sort((a,b)=>a[1]-b[1]),out=[];
  for(let i=1;i<rs.length;i++){const a=rs[i-1],b=rs[i],o=Math.min(a[2],b[2])-b[1];if(o>RV_OVERLAP)out.push(`${a[0]}–${b[0]} (${o} cm)`)}return out};
const overlapNote=chart=>{const h=chartOverlaps(chart.rows,1),i=chartOverlaps(chart.rows,2),en=x=>x.join(', '),zh=x=>x.join('、');if(!h.length&&!i.length)return '';
  return `<div class="notice warning rv-gap rv-overlap" role="status">${icon('info',17)}<div>${[h.length?L(`Heights overlap a lot: ${en(h)}.`,`身高重疊太多：${zh(h)}。`,`身高重叠太多：${zh(h)}。`):'',i.length?L(`Inseams overlap a lot: ${en(i)}.`,`Inseam 重疊太多：${zh(i)}。`,`Inseam 重叠太多：${zh(i)}。`):''].filter(Boolean).join(' ')}</div></div>`};
/* (2026-12-18, review Ease of use 10) the publish dialog lists what the draft changes against the version it replaces */
const chartChanges=(old,chart)=>{if(!old)return '';const by=rows=>new Map(rows.map(r=>[String(r[0]).toUpperCase(),r])),a=by(old.rows),b=by(chart.rows),out=[];
  const cols=[[1,L('Height','身高','身高')],[2,'Inseam']],num=v=>(String(v).match(/\d+(?:\.\d+)?/g)||[]);
  for(const [z,r] of b){const o=a.get(z);if(!o){out.push([z,L('New size','新增尺寸','新增尺寸'),'—',`${r[1]} · ${r[2]} cm`]);continue}
    for(const [k,n] of cols){const x=num(o[k]),y=num(r[k]);[[0,L('min','最小','最小')],[1,L('max','最大','最大')]].forEach(([j,w])=>{if(x[j]!==y[j])out.push([z,`${n} ${w}`,`${x[j]??'—'} cm`,`${y[j]??'—'} cm`])})}}
  for(const [z,o] of a)if(!b.has(z))out.push([z,L('Size removed','移除尺寸','移除尺寸'),`${o[1]} · ${o[2]} cm`,'—']);
  if(!out.length)return `<p class="ct-confirm rv-changes-none">${L(`No numbers changed from ${old.version}.`,`和 ${old.version} 相比沒有改數字。`,`和 ${old.version} 相比没有改数字。`)}</p>`;
  return `<div class="rv-changes"><p class="rv-changes-title">${L(`Changes from ${old.version}`,`和 ${old.version} 相比的修改`,`和 ${old.version} 相比的修改`)}</p><div class="table-wrap"><table class="range-table"><thead><tr><th>${L('Size','尺寸','尺寸')}</th><th>${L('Value','欄位','字段')}</th><th>${esc(old.version)}</th><th>${L('Draft','草稿','草稿')}</th></tr></thead><tbody>${out.map(r=>`<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td><strong>${esc(r[3])}</strong></td></tr>`).join('')}</tbody></table></div></div>`};
const gapNote=chart=>{const h=chartGaps(chart.rows,1),i=chartGaps(chart.rows,2),en=x=>x.join(', '),zh=x=>x.join('、');if(!h.length&&!i.length)return '';
  return `<div class="notice warning rv-gap" role="status">${icon('info',17)}<div>${[h.length?L(`No size covers a height of ${en(h)} cm.`,`身高 ${zh(h)} cm 沒有對應的尺寸。`,`身高 ${zh(h)} cm 没有对应的尺寸。`):'',i.length?L(`No size covers an inseam of ${en(i)} cm.`,`Inseam ${zh(i)} cm 沒有對應的尺寸。`,`Inseam ${zh(i)} cm 没有对应的尺寸。`):''].filter(Boolean).join(L(' ','',''))}</div></div>`};

var rvChartBase=sizeRecommendationChartsPage;
sizeRecommendationChartsPage=function(){
  const html=rvChartBase(),chart=selectedSizeChart();if(!chart)return html;
  const t=document.createElement('template');t.innerHTML=html;const c=t.content,f=familyOf(chart),st=chartStatus(chart);
  const list=c.querySelector('.size-chart-list');
  if(list){const fs=families();list.querySelector('.size-chart-list-head strong').textContent=fs.length;list.querySelectorAll('.size-chart-list-item').forEach(n=>n.remove());
    list.insertAdjacentHTML('beforeend',`<nav class="ct-nav rv-nav" aria-label="${L('Size charts','尺寸表','尺寸表')}">`+fs.map(g=>{const pick=familyPick(g),cur=fam(pick)===fam(chart);return rvGroup('chart:'+fam(pick),pick.name,g.length,cur,newestFirst(g,v=>v.status,v=>v.version).map(v=>verRow(`data-size-chart-select="${esc(v.id)}"`,v.status==='draft'?chartNextVer(g):v.version,chartStatus(v),v.id===chart.id)).join(''))}).join('')+'</nav>')}
  const code=c.querySelector('.size-chart-editor>.card-head code');if(code)code.textContent=fam(chart);const pill=c.querySelector('.size-chart-editor .lookup-title-line .ct-status');if(pill)pill.outerHTML=ctStatusPill(st);draftTag(st,c.querySelector('.size-chart-editor .lookup-title-line'),()=>chartNextVer(f));
  const draft=chartDraft(f);
  const acts=c.querySelector('.size-chart-editor>.card-head .action-row');
  /* only one Draft: from Published/Suspended, Duplicate makes it, or Edit draft opens the one that exists */
  if(acts)acts.innerHTML=(st==='Draft'?'':draft?btn(`data-size-chart-select="${esc(draft.id)}"`,L('Edit draft','編輯草稿','编辑草稿')):btn('data-rv-chart-dup',L('Duplicate','複製','复制')))+(st==='Draft'?btn('data-rv-chart-publish',L('Publish','發布','发布'),'btn primary'):'')
    /* same rules as Algorithms: the Published version is locked, only Drafts can be edited or deleted */
    +(st==='Draft'?moreMenu([editItem('data-rv-chart-rename'),deleteItem('data-rv-chart-delete')]):'');
  /* size mismatches: a pill next to the chart summary; the info icon opens the frame list */
  const health=c.querySelector('.size-chart-health'),sub=c.querySelector('.size-chart-editor>.card-head p.sub');
  if(health&&sub){const pill=health.querySelector('.pill'),list=health.querySelector(':scope>div');
    /* <details> cannot live inside <p>: the summary line becomes a div */const line=document.createElement('div');line.className='sub rv-summary';line.innerHTML=sub.innerHTML;sub.replaceWith(line);line.insertAdjacentHTML('beforeend',`<details class="rv-health"><summary aria-label="${L('Show frames with size mismatches','顯示尺寸不符的車架','显示尺寸不符的车架')}">${pill.outerHTML.replace(/<\/span>$/,icon('info',14)+'</span>')}</summary><div class="action-popover rv-health-pop">${list?.innerHTML||''}</div></details>`);health.remove()}
  /* Rules 2: a Draft that will replace a Published version talks about those frames, and checks against them */
  if(st==='Draft'){const old=f.find(x=>x!==chart&&x.status==='published');if(old){const fr=db.frames.filter(fm=>sizeChartAssignments[fm.id]===old.id),n=fr.length;
    const sum=c.querySelector('.size-chart-editor .rv-summary')||c.querySelector('.size-chart-editor>.card-head .sub');
    if(sum){const tn=[...sum.childNodes].find(x=>x.nodeType===3&&/\d/.test(x.textContent));const rest=' · '+chart.rows.length+' '+L('sizes','個尺寸','个尺寸');const txt=draftNote(old.version,n)+rest;if(tn)tn.textContent=txt+' ';else sum.insertAdjacentText('afterbegin',txt+' ')}
    const iss=fr.map(frame=>({frame,...sizeChartCompatibility(chart,frame)})).filter(x=>x.missing.length||x.extra.length);
    const pill=c.querySelector('.size-chart-editor .rv-health .pill');if(pill){pill.classList.toggle('amber',!!iss.length);pill.classList.toggle('green',!iss.length);const t0=[...pill.childNodes].find(x=>x.nodeType===3);const msg=iss.length?L(`${iss.length} of these frames have size mismatches`,`其中 ${iss.length} 台車架尺寸不相容`,`其中 ${iss.length} 台车架尺寸不兼容`):n?L('Compatible with these frames','與這些車架相容','与这些车架兼容'):'';if(!msg)c.querySelector('.size-chart-editor .rv-health')?.remove();else if(t0)t0.textContent=msg}
    const pop=c.querySelector('.size-chart-editor .rv-health-pop');if(pop)pop.innerHTML=iss.map(x=>`<p><strong>${esc(x.frame.name)}</strong>: ${x.missing.length?L('missing','缺少','缺少')+' '+x.missing.map(esc).join(' / '):''}${x.missing.length&&x.extra.length?' · ':''}${x.extra.length?L('chart-only','尺寸表多出','尺寸表多出')+' '+x.extra.map(esc).join(' / '):''}</p>`).join('')}}
  /* (2026-12-18, review Ease of use 8) the mismatch list says how bad each one is: red = the App recommends a size the frame
     does not have, amber = a size of the frame is never recommended. Names open the frame in Bike Catalog */
  {const pop=c.querySelector('.size-chart-editor .rv-health-pop'),old=st==='Draft'?f.find(x=>x!==chart&&x.status==='published'):null,ref=old||chart;
    if(pop&&!pop.dataset.rvFit){const rows=db.frames.filter(fm=>sizeChartAssignments[fm.id]===ref.id).map(frame=>({frame,...sizeChartCompatibility(chart,frame)})).filter(x=>x.missing.length||x.extra.length)
      .sort((a,b)=>(b.extra.length?1:0)-(a.extra.length?1:0)||a.frame.name.localeCompare(b.frame.name));
      const sz=a=>a.map(esc).join(' / ');
      pop.innerHTML=rows.map(x=>`<button type="button" class="rv-fit" data-rv-open-frame="${esc(x.frame.id)}"><span class="notif-dot ${x.extra.length?'critical':'warning'}"></span><span><strong>${esc(x.frame.name)}</strong><span class="rv-fit-why">${[x.extra.length?L(`Recommends ${sz(x.extra)}, not on this frame`,`會推薦 ${sz(x.extra)}，但這台車沒有`,`会推荐 ${sz(x.extra)}，但这台车没有`):'',x.missing.length?L(`${sz(x.missing)} ${x.missing.length===1?'is':'are'} never recommended`,`${sz(x.missing)} 永遠不會被推薦`,`${sz(x.missing)} 永远不会被推荐`):''].filter(Boolean).join(' · ')}</span></span></button>`).join('');
      pop.dataset.rvFit='1'}}
  /* a Draft with nothing to replace is not used yet: no "Compatible" pill */
  if(st==='Draft'&&!f.some(x=>x!==chart&&x.status==='published')){c.querySelector('.size-chart-editor .rv-health')?.remove();const sum=c.querySelector('.size-chart-editor .rv-summary')||c.querySelector('.size-chart-editor>.card-head .sub');if(sum)sum.textContent=draftNote('',0)+' · '+chart.rows.length+' '+L('sizes','個尺寸','个尺寸')}
  /* a Published or Suspended version no frame uses has nothing to be compatible with: no green pill */
  if(st!=='Draft'&&!db.frames.some(fm=>sizeChartAssignments[fm.id]===chart.id))c.querySelector('.size-chart-editor .rv-health')?.remove();
  /* Rules 7: read-only versions have no actions column (it only showed "—") */
  if(st!=='Draft')c.querySelectorAll('.size-chart-editor .range-table tr').forEach(tr=>{const last=tr.lastElementChild;if(last&&(last.tagName==='TH'?!last.textContent.trim():/^—?$/.test(last.textContent.trim())))last.remove()});
  const body=c.querySelector('.size-chart-body');
  if(body){const g=gapNote(chart)+overlapNote(chart);if(g)body.querySelector('.table-wrap')?.insertAdjacentHTML('afterend',g)}
  if(body){body.querySelector(':scope>.ct-lock')?.remove();if(st!=='Draft')body.insertAdjacentHTML('afterbegin',`<div class="ct-lock">${icon('info',16)}<span>${st==='Published'?L('This version is live for users and read-only.','這個版本正在前台使用，無法編輯。','这个版本正在前台使用，无法编辑。'):L('This version is suspended and read-only.','這個版本已暫停使用，無法編輯。','这个版本已暂停使用，无法编辑。')} ${draft?L('Edit the draft to make changes.','請到草稿修改。','请到草稿修改。'):L('Duplicate it to make changes.','請複製成草稿後修改。','请复制成草稿后修改。')}</span></div>`)}
  return t.innerHTML};

function chartDuplicate(){const src=selectedSizeChart(),f=familyOf(src),ex=chartDraft(f);if(ex){selectedSizeChartId=ex.id;render();return}const copy=structuredClone(src);copy.family=fam(src);copy.id='SRC-'+Date.now().toString(36).toUpperCase();copy.version=chartNextVer(f);copy.status='draft';delete copy.draftOf;sizeCharts.push(copy);selectedSizeChartId=copy.id;saveSizeCharts();render();if(typeof toast==='function')toast(L('Draft created','已建立草稿','已建立草稿'))}
function chartPublish(){const chart=selectedSizeChart();if(!chart.rows.length){toast(L('Add at least one size before publishing.','發布前請至少新增一個尺寸。','发布前请至少新增一个尺寸。'));return}
  /* the Draft gets the next number now; the current Published one becomes Suspended and its frames move over */
  const f=familyOf(chart),old=f.find(x=>x!==chart&&x.status==='published'),next=chartNextVer(f),users=old?Object.keys(sizeChartAssignments).filter(k=>sizeChartAssignments[k]===old.id):[],n=users.length,nm=esc(chart.name);
  const note=old?L(`The draft will be published as ${next} and replace ${old.version}. ${old.version} will be suspended${n?` and the ${n} frame${n>1?'s':''} using it will switch to ${next}`:''}. After that ${next} can no longer be edited.`,`草稿會發布為 ${next} 並取代 ${old.version}。${old.version} 會暫停使用${n?`，使用中的 ${n} 台車架會改用 ${next}`:''}。發布後 ${next} 就無法再編輯。`,`草稿会发布为 ${next} 并取代 ${old.version}。${old.version} 会暂停使用${n?`，使用中的 ${n} 台车架会改用 ${next}`:''}。发布后 ${next} 就无法再编辑。`)
    :L(`The draft will be published as ${next} and become available to use. After that it can no longer be edited.`,`草稿會發布為 ${next}，發布後即可使用，之後就無法再編輯。`,`草稿会发布为 ${next}，发布后即可使用，之后就无法再编辑。`);
  studioDialog(L(`Publish ${nm}?`,`發布 ${nm}？`,`发布 ${nm}？`),`<p class="ct-confirm">${note}</p>${chartChanges(old,chart)}${gapNote(chart)}${overlapNote(chart)}${n&&window.DraftTestLink?DraftTestLink('chart',chart.id):''}`,()=>{
    if(old){old.status='suspended';for(const k of users)sizeChartAssignments[k]=chart.id;if(n)saveSizeChartAssignments()}
    chart.version=next;chart.status='published';saveSizeCharts();followPublished();publishedToast(chart.name,next)});publishBtn(next)}
function chartDelete(){const chart=selectedSizeChart();if(chart.status!=='draft')return;
  const users=Object.keys(sizeChartAssignments).filter(k=>sizeChartAssignments[k]===chart.id),to=familyOf(chart).find(x=>x!==chart&&x.status==='published');
  const nm=esc(chart.name);studioDialog(L(`Delete the draft of ${nm}?`,`刪除 ${nm} 的草稿？`,`删除 ${nm} 的草稿？`),`<p class="ct-confirm">${L('This draft and its changes will be removed. This cannot be undone.','這份草稿和它的修改都會被移除，無法復原。','这份草稿和它的修改都会被移除，无法复原。')}${framesNote(users.length,to?.version)}</p>`,()=>{
    if(users.length){for(const k of users){if(to)sizeChartAssignments[k]=to.id;else delete sizeChartAssignments[k]}saveSizeChartAssignments()}
    const k=sizeCharts.indexOf(chart);if(k>-1)sizeCharts.splice(k,1);const rest=sizeCharts.filter(x=>fam(x)===fam(chart));const next=rest.length?familyPick(rest.sort((a,b)=>verCmp(b.version,a.version))):sizeCharts[0];selectedSizeChartId=next?.id;saveSizeCharts()});ctDangerBtn()}
function chartRename(){const chart=selectedSizeChart();if(chart.status!=='draft')return;
  studioDialog(L('Edit chart','編輯尺寸表','编辑尺寸表'),field('name',L('Chart name','尺寸表名稱','尺寸表名称'),chart.name,{required:true,wide:true}),d=>{const name=d.name.trim();if(!name)throw Error(L('Enter a chart name.','請輸入尺寸表名稱。','请输入尺寸表名称。'));chart.name=name;saveSizeCharts()})}
document.addEventListener('click',e=>{const open=document.querySelector('.rv-health[open]');if(open&&!open.contains(e.target))open.open=false},true);
document.addEventListener('click',e=>{if(page!=='sizeCharts')return;const b=e.target.closest('button');if(!b)return;
  const run=b.matches('[data-rv-chart-dup]')?chartDuplicate:b.matches('[data-rv-chart-publish]')?chartPublish:b.matches('[data-rv-chart-delete]')?chartDelete:b.matches('[data-rv-chart-rename]')?chartRename:null;
  if(run){e.preventDefault();e.stopImmediatePropagation();run()}},true);

/* ---------- Algorithms (2026-12-10): at most one Published + one Draft per algorithm ----------
   Published is always the newest number. The Draft shows the next number, which it gets when it is published,
   and the version it replaces becomes Suspended (read-only, kept as history). The name is part of the Draft
   and only goes live on Publish. */
const algoStatus=v=>v.status==='draft'?'Draft':v.status==='suspended'?'Suspended':'Published';
const algoDraft=a=>a?.versions.find(v=>v.status==='draft');
const algoNextLabel=a=>verNext(a.versions.filter(v=>v.status!=='draft').map(v=>v.label));
/* the name shown for a version: a Draft may carry a new name that is not live yet */
const algoName=(a,v)=>v?.status==='draft'?v.name||a.name:v?.status==='suspended'&&v.publishedName||a.name;
function algoLabels(){let changed=false;for(const a of studio.algorithms)for(const v of a.versions){if(v.status==='archived'){v.status='suspended';changed=true}if(!verOk(v.label)){v.label=verNext(a.versions.map(x=>x.label));changed=true}}if(changed)saveStudio()}
algoLabels();
/* one Published (newest wins; the others become Suspended and their frames follow it) and at most one Draft
   (drafts older than the Published one were demoted versions: Suspended; of the rest the newest stays Draft) */
(function onePublished(){let changed=false;for(const a of studio.algorithms){const pubs=a.versions.filter(v=>v.status==='published').sort((x,y)=>verCmp(y.label,x.label)),keep=pubs[0];
  for(const v of pubs.slice(1)){v.status='suspended';changed=true;for(const x of studio.assignments)if(x.algorithmId===a.id&&x.versionLabel===v.label)x.versionLabel=keep.label}
  let drafts=a.versions.filter(v=>v.status==='draft');if(keep)for(const v of drafts)if(verCmp(v.label,keep.label)<=0){v.status='suspended';changed=true}
  drafts=a.versions.filter(v=>v.status==='draft').sort((x,y)=>String(y.created||'').localeCompare(String(x.created||''))||verCmp(y.label,x.label));
  for(const v of drafts.slice(1)){v.status='suspended';changed=true}}if(changed)saveStudio()})();
(function(){let changed=false;for(const a of studio.algorithms){const map=renumber(a.versions,v=>v.label,(v,l)=>v.label=l);if(map){changed=true;for(const x of studio.assignments||[])if(x.algorithmId===a.id&&map[x.versionLabel])x.versionLabel=map[x.versionLabel]}}if(changed)saveStudio()})();

algorithmListRail=function(){const rows=studio.algorithms.filter(a=>a.type==='config');return `<aside class="algorithm-list-rail"><div class="algorithm-list-head"><span class="eyebrow">${L('Algorithms','演算法','算法')}</span><strong>${rows.length}</strong></div><nav class="ct-nav rv-nav" aria-label="${L('Algorithms','演算法','算法')}">${rows.map(a=>{const cur=a.id===S.id;return rvGroup('algo:'+a.id,a.name,a.versions.length,cur,newestFirst(a.versions.map((v,i)=>({v,i})),x=>x.v.status,x=>x.v.label).map(({v,i})=>verRow(`data-rv-algo-ver="${esc(a.id)}|${i}"`,v.status==='draft'?algoNextLabel(a):v.label,algoStatus(v),cur&&i===S.version)).join(''))}).join('')}</nav></aside>`};

var rvAlgoBase=algorithmPage;
algorithmPage=function(){if(S.tab==='versions')S.tab='editor';const html=rvAlgoBase(),a=currentAlgo();if(!a||!S.id)return html;const v=currentVersion(),st=algoStatus(v);
  const t=document.createElement('template');t.innerHTML=html;const c=t.content;
  c.querySelector('.algorithm-hero .ct-summary')?.remove();
  const title=c.querySelector('.algorithm-hero .api-title');title?.querySelector('.pill:not(.ct-ver-tag)')?.remove();title?.insertAdjacentHTML('beforeend',ctStatusPill(st));
  const h=title?.querySelector('h2');if(h)h.textContent=algoName(a,v);draftTag(st,title,()=>algoNextLabel(a));
  /* a Draft says what publishing it changes, like Size Charts */
  if(st==='Draft'){const old=a.versions.find(x=>x!==v&&x.status==='published'),n=old?new Set(studio.assignments.filter(x=>x.algorithmId===a.id&&x.versionLabel===old.label).map(x=>x.frameId)).size:0;c.querySelector('.algorithm-hero>div:first-child')?.insertAdjacentHTML('beforeend',`<div class="sub rv-summary">${draftNote(old&&old.label,n)}</div>`)}
  const draft=algoDraft(a),draftIdx=draft?a.versions.indexOf(draft):-1;
  c.querySelector('[data-studio-tab="versions"]')?.remove();
  const box=c.querySelector('.algorithm-hero-actions');
  if(box){const hidden='<button hidden id="studio-save"></button><button hidden id="studio-versions"></button><button hidden id="studio-back"></button>';
    /* only one Draft: from Published/Suspended, Duplicate makes it, or Edit draft opens the one that exists */
    box.innerHTML=(st==='Draft'?'':draft?btn(`data-rv-algo-ver="${esc(a.id)}|${draftIdx}"`,L('Edit draft','編輯草稿','编辑草稿')):btn(`data-create-draft="${S.version}"`,L('Duplicate','複製','复制')))+(st==='Draft'?btn('id="studio-publish"',L('Publish','發布','发布'),'btn primary'):'<button hidden id="studio-publish"></button>')
      +(st==='Draft'?moreMenu([editItem('id="studio-rename"'),deleteItem(`data-version-delete="${S.version}"`)]):'<button hidden id="studio-rename"></button>')+hidden}
  if(st!=='Draft')c.querySelector('.studio-detail')?.insertAdjacentHTML('afterbegin',`<div class="ct-lock">${icon('info',16)}<span>${st==='Published'?L('This version is live for users and read-only.','這個版本正在前台使用，無法編輯。','这个版本正在前台使用，无法编辑。'):L('This version is suspended and read-only.','這個版本已暫停使用，無法編輯。','这个版本已暂停使用，无法编辑。')} ${draft?L('Edit the draft to make changes.','請到草稿修改。','请到草稿修改。'):L('Duplicate it to make changes.','請複製成草稿後修改。','请复制成草稿后修改。')}</span></div>`);
  return t.innerHTML};

createDraftFromVersion=function(index){const a=currentAlgo(),src=a?.versions[index];if(!src)return;const ex=algoDraft(a);if(ex){S.version=a.versions.indexOf(ex);S.tab='editor';S.trial=null;render();return}saveStudio();const d=structuredClone(src);d.label=algoNextLabel(a);d.status='draft';delete d.name;d.created=new Date().toISOString();delete d.params;delete d.publishedAt;delete d.publishedName;a.versions.push(d);S.version=a.versions.length-1;S.tab='editor';S.trial=null;S.output=Math.max(0,d.categories?.all?.outputs?.findIndex(o=>o.kind==='output')??0);saveStudio();render();if(typeof toast==='function')toast(L('Draft created','已建立草稿','已建立草稿'))};

deleteDraftVersion=function(index){const a=currentAlgo(),v=a?.versions[index];if(!v||v.status!=='draft')return;
  /* only Draft versions can be deleted; the Published one is locked */
  const nm=esc(algoName(a,v));studioDialog(L(`Delete the draft of ${nm}?`,`刪除 ${nm} 的草稿？`,`删除 ${nm} 的草稿？`),`<p class="ct-confirm">${L('This draft and its changes will be removed. This cannot be undone.','這份草稿和它的修改都會被移除，無法復原。','这份草稿和它的修改都会被移除，无法复原。')}</p>`,()=>{
    a.versions.splice(index,1);if(!a.versions.length){studio.algorithms=studio.algorithms.filter(x=>x!==a);studio.assignments=studio.assignments.filter(x=>x.algorithmId!==a.id);S.id=null;S.version=0}
    else{const pub=a.versions.findIndex(x=>x.status==='published');S.version=pub>-1?pub:a.versions.length-1}S.tab='editor';S.trial=null});ctDangerBtn()};

/* the same checks Publish runs; returns the first error, or '' when the draft can be published */
function publishProblem(){const a=currentAlgo(),c=currentConfig();if(!a||!c)return 'none';
  try{const probe=structuredClone(c);analyzeConfig(probe);computeConfig(probe,Object.fromEntries(studio.params.map(p=>[p.id,p.sample])),studio.params);return ''}catch(e){return e.message||'error'}}
/* Publish stays clickable (Rules 4); a problem is shown when it is pressed */
function syncPublish(){const b=document.getElementById('studio-publish');if(b)b.disabled=false;const ed=document.getElementById('expression-editor');if(ed&&ed.classList.contains('invalid')&&!publishProblem()){ed.classList.remove('invalid');ed.closest('.field')?.querySelector('.rv-pub-error')?.remove();document.getElementById('expression-error')?.classList.remove('rv-on')}}
function showPublishProblem(msg){const ed=document.getElementById('expression-editor');if(ed){ed.classList.add('invalid');/* reuse the editor's own error line when it has one; it turns red */const own=document.getElementById('expression-error');if(own){own.textContent=msg;own.classList.add('rv-on')}else{const f=ed.closest('.field')||ed.parentElement;let e=f.querySelector('.rv-pub-error');if(!e){e=document.createElement('small');e.className='field-error on rv-pub-error';f.append(e)}e.textContent=msg}ed.scrollIntoView({block:'center',behavior:'smooth'});ed.focus({preventScroll:true})}
  if(typeof toast==='function')toast(L(`Can't publish yet: ${msg}`,`還不能發布：${msg}`,`还不能发布：${msg}`))}
document.addEventListener('input',e=>{if(e.target.id==='expression-editor')setTimeout(syncPublish,50)});
/* (2026-12-22 review Rules 2) the Publish dialog lists what the Draft changes: every formula with the version it replaces above it and
   the new part in green (same as the Formula AI result), outputs added or removed, and parameters with another value */
const algoChanges=(old,v)=>{if(!old)return '';
  const name=o=>{const n=o.name||o.key;return esc(appLanguage==='en'&&window.i18nConvert?window.i18nConvert(n):n)},list=x=>new Map(Object.entries(x.categories||{}).flatMap(([c,g])=>(g.outputs||[]).map(o=>[c+':'+o.key,o])));
  const a=list(old),b=list(v),draft=L('Draft','草稿','草稿'),out=[];
  const line=(label,code)=>`<div class="rv-formula-line"><span>${label}</span><pre class="al-ai-code">${code}</pre></div>`,block=(title,tag,body)=>out.push(`<div class="rv-formula"><p><strong>${title}</strong>${tag?`<span class="pill">${tag}</span>`:''}</p>${body}</div>`);
  for(const [k,o] of b){const was=a.get(k);
    if(!was){block(name(o),L('Added','新增','新增'),line(draft,`<mark class="al-ai-new">${esc(o.expression)}</mark>`));continue}
    const renamed=name(was)!==name(o),unit=(was.unit||'')!==(o.unit||'');
    if(was.expression!==o.expression)block(renamed?`${name(was)} → ${name(o)}`:name(o),unit?`${esc(was.unit||'—')} → ${esc(o.unit||'—')}`:'',line(esc(old.label),esc(was.expression))+line(draft,window.FormulaDiff?FormulaDiff(was.expression,o.expression):esc(o.expression)));
    else if(renamed||unit)block(renamed?`${name(was)} → ${name(o)}`:name(o),unit?`${esc(was.unit||'—')} → ${esc(o.unit||'—')}`:'','')}
  for(const [k,o] of a)if(!b.has(k))block(name(o),L('Removed','移除','移除'),line(esc(old.label),esc(o.expression)));
  if(old.params){const was=new Map(old.params.map(p=>[p.id,p]));for(const p of studio.params){const q=was.get(p.id);if(/^parameter\./.test(p.id)&&q&&String(q.sample)!==String(p.sample)){const u=p.unit&&p.unit!=='無'?' '+esc(p.unit):'';block(name(p),'',line(esc(old.label),esc(q.sample)+u)+line(draft,`<mark class="al-ai-new">${esc(p.sample)}</mark>`+u))}}}
  if(!out.length)return `<p class="ct-confirm rv-changes-none">${L(`No formulas changed from ${old.label}.`,`和 ${old.label} 相比沒有改公式。`,`和 ${old.label} 相比没有改公式。`)}</p>`;
  return `<div class="rv-changes"><p class="rv-changes-title">${L(`Changes from ${old.label}`,`和 ${old.label} 相比的修改`,`和 ${old.label} 相比的修改`)}</p><div class="rv-formulas" tabindex="0">${out.join('')}</div></div>`};
var rvPublishBase=publishStudio;
publishStudio=function(){const a=currentAlgo(),v=currentVersion();{const pr=publishProblem();if(pr)return showPublishProblem(pr)}
  /* run the original checks; its dialog is replaced by the API-style confirm below */
  const realDialog=studioDialog;let failed=false;studioDialog=(title,body,accept)=>{if(/尚無法 Publish/.test(title)){failed=true;realDialog(title,body,accept)}};
  try{rvPublishBase()}finally{studioDialog=realDialog}if(failed)return;
  /* the Draft gets the next number now; the current Published one becomes Suspended and its frames move over */
  const old=a.versions.find(x=>x!==v&&x.status==='published'),next=algoNextLabel(a),users=old?studio.assignments.filter(x=>x.algorithmId===a.id&&x.versionLabel===old.label):[],nm=esc(algoName(a,v)),n=users.length;
  const note=old?L(`The draft will be published as ${next} and replace ${old.label}. ${old.label} will be suspended${n?` and the ${n} frame${n>1?'s':''} using it will switch to ${next}`:''}. After that ${next} can no longer be edited.`,`草稿會發布為 ${next} 並取代 ${old.label}。${old.label} 會暫停使用${n?`，使用中的 ${n} 台車架會改用 ${next}`:''}。發布後 ${next} 就無法再編輯。`,`草稿会发布为 ${next} 并取代 ${old.label}。${old.label} 会暂停使用${n?`，使用中的 ${n} 台车架会改用 ${next}`:''}。发布后 ${next} 就无法再编辑。`)
    :L(`The draft will be published as ${next} and become available to use. After that it can no longer be edited.`,`草稿會發布為 ${next}，發布後即可使用，之後就無法再編輯。`,`草稿会发布为 ${next}，发布后即可使用，之后就无法再编辑。`);
  studioDialog(L(`Publish ${nm}?`,`發布 ${nm}？`,`发布 ${nm}？`),`<p class="ct-confirm">${note}</p>${algoChanges(old,v)}${n&&window.DraftTestLink?DraftTestLink('algo',a.id):''}`,()=>{
    if(old)old.status='suspended';v.label=next;for(const x of users)x.versionLabel=next;
    if(v.name){a.name=v.name;delete v.name}
    v.status='published';v.publishedName=a.name;v.params=structuredClone(studio.params);v.publishedAt=new Date().toISOString();S.tab='editor';S.trial=null;publishedToast(a.name,next)});publishBtn(next)};

/* Edit (rename) on the Draft only renames the Draft; the live name changes when it is published */
document.addEventListener('click',e=>{const b=e.target.closest?.('#studio-rename');if(!b)return;e.preventDefault();e.stopImmediatePropagation();b.closest('details')?.removeAttribute('open');const a=currentAlgo(),v=currentVersion();if(!a||v?.status!=='draft')return;
  studioDialog(L('Edit algorithm','編輯 Algorithm','编辑 Algorithm'),field('name',L('Algorithm name','Algorithm 名稱','Algorithm 名称'),algoName(a,v),{required:true,wide:true}),d=>{const name=d.name.trim();if(!name)throw Error(L('Enter an algorithm name.','請輸入 Algorithm 名稱。','请输入 Algorithm 名称。'));
    if(a.versions.some(x=>x.status!=='draft')){if(name===a.name)delete v.name;else v.name=name}else{a.name=name;delete v.name}})},true);

/* edits save right away, like API */
var rvDirtyBase=dirtyStudio,rvSaveTimer;
dirtyStudio=function(){rvDirtyBase.apply(this,arguments);clearTimeout(rvSaveTimer);rvSaveTimer=setTimeout(saveStudio,400)};

document.addEventListener('click',e=>{const b=e.target.closest?.('[data-rv-algo-ver]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();saveStudio();const [id,idx]=b.dataset.rvAlgoVer.split('|');S.id=id;S.version=Number(idx);S.category=Object.keys(currentVersion()?.categories||{})[0]||S.category;S.tab='editor';S.trial=null;S.output=Math.max(0,currentConfig()?.outputs.findIndex(o=>o.kind==='output')??0);render()},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-rv-toggle]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const k=b.dataset.rvToggle;
  /* Rules 6: a name that is not open yet opens its Published version (or the newest) and expands; the open one just folds */
  if(!b.classList.contains('current')){rvOpen[k]=true;const [kind,id]=[k.slice(0,k.indexOf(':')),k.slice(k.indexOf(':')+1)];
    if(kind==='chart'){const g=sizeCharts.filter(x=>fam(x)===id).sort((x,y)=>verCmp(y.version,x.version));const pick=g.find(x=>x.status==='published')||g[0];if(pick)selectedSizeChartId=pick.id}
    else if(kind==='algo'){const a=studio.algorithms.find(x=>x.id===id);if(a){saveStudio();let i=a.versions.findIndex(x=>x.status==='published');if(i<0)i=a.versions.length-1;S.id=a.id;S.version=i;S.category=Object.keys(a.versions[i]?.categories||{})[0]||S.category;S.tab='editor';S.trial=null;S.output=Math.max(0,currentConfig()?.outputs.findIndex(o=>o.kind==='output')??0)}}}
  else rvOpen[k]=!rvOpen[k];render()},true);
/* ---------- API: same ⋯ menu; Edit renames the API (like Rules' Edit) ---------- */
var rvApiPageBase=contractPage;
contractPage=function(){const html=rvApiPageBase(),api=currentApi();if(!api)return html;const t=document.createElement('template');t.innerHTML=html;const acts=t.content.querySelector('.ct-actions');
  if(acts){const del=acts.querySelector('[data-ct-delete]');del?.remove();
    /* a Published API version can't be renamed: no Edit item, and no ⋯ at all when nothing is left */
    const editable=typeof ctEditable!=='function'||ctEditable(ctVer(api)),items=[...(editable?[editItem('data-ct-edit')]:[]),...(del?[deleteItem('data-ct-delete')]:[])];if(items.length)acts.insertAdjacentHTML('beforeend',moreMenu(items))}
  return t.innerHTML};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ct-edit]');if(!b)return;e.preventDefault();const api=currentApi();if(!api)return;if(typeof ctEditable==='function'&&!ctEditable(ctVer(api)))return;
  studioDialog(L('Edit API','編輯 API','编辑 API'),field('name',L('API name','API 名稱','API 名称'),api.name,{required:true,wide:true}),d=>{const name=d.name.trim();if(!name)throw Error(L('Enter an API name.','請輸入 API 名稱。','请输入 API 名称。'));api.name=name;saveContract()})});

/* (2026-12-18, review Ease of use 10) Edit size range / Add size: each number is checked against a sensible range when it is left
   (height 100 to 230 cm, inseam 50 to 110 cm), like Bike Geometry. Outside it the field turns red and the size can't be saved.
   Ranges still to be confirmed by DCF. */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rv-open-frame]');if(b&&window.DcfOpenFrame)window.DcfOpenFrame(b.dataset.rvOpenFrame)});
(function(){const base=sizeChartRangeDialog,LIM={heightMin:[100,230],heightMax:[100,230],inseamMin:[50,110],inseamMax:[50,110]};
  sizeChartRangeDialog=function(){const v=base.apply(this,arguments),f=document.getElementById('studio-dialog-form');if(!f)return v;
    const check=el=>{const lim=LIM[el.name];if(!lim)return true;const t=String(el.value).trim(),n=Number(t),bad=t!==''&&(!(n>=lim[0])||!(n<=lim[1])),fld=el.closest('.field');
      el.classList.toggle('invalid',bad);bad?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid');
      let m=fld&&fld.querySelector(':scope>.wf-field-error');if(!bad){m&&m.remove();return true}
      if(!m){m=document.createElement('small');m.className='wf-field-error';m.setAttribute('role','alert');fld.append(m)}m.textContent=L(`Enter a value from ${lim[0]} to ${lim[1]} cm.`,`請輸入 ${lim[0]} 到 ${lim[1]} cm。`,`请输入 ${lim[0]} 到 ${lim[1]} cm。`);return false};
    f.addEventListener('change',e=>check(e.target));f.addEventListener('input',e=>{if(e.target.classList.contains('invalid'))check(e.target)});
    f.addEventListener('submit',e=>{let first=null;f.querySelectorAll('input[name]').forEach(el=>{if(!check(el)&&!first)first=el});if(first){e.preventDefault();e.stopImmediatePropagation();first.focus()}},true);
    /* (2026-12-18, review Ease of use 9) a saved size range gets a toast, like Duplicate and the other saves */
    const editing=Number.isInteger(arguments[0]);
    f.addEventListener('submit',()=>{const size=String(f.elements.size?.value||'').trim().toUpperCase();setTimeout(()=>{if(!f.isConnected&&size&&typeof toast==='function')toast(editing?L(`${size} updated`,`已更新 ${size}`,`已更新 ${size}`):L(`${size} added`,`已新增 ${size}`,`已新增 ${size}`))},0)});
    return v}})();

})();


