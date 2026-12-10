/* Rules Library versions follow the API flow (2026-12-09).
   Sizing Charts and Algorithms list their versions in the left card, create a new version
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
/* like API: the live Published version first, then newest first */
/* every published version first (keeping the list's newest-first order), then drafts */
const pubFirst=(list,isPub)=>[...list.filter(isPub),...list.filter(x=>!isPub(x))];
const publishNote=v=>L(`${v} becomes available to use. After that it can no longer be edited.`,`${v} 發布後即可使用，之後就無法再編輯。`,`${v} 发布后即可使用，之后就无法再编辑。`);
const rvGroup=(key,name,count,cur,rows)=>{if(rvOpen[key]===undefined&&cur)rvOpen[key]=true;const open=!!rvOpen[key];return `<div class="ct-nav-group${open?' open':''}"><button type="button" class="ct-nav-api${cur?' current':''}" data-rv-toggle="${esc(key)}" aria-expanded="${open}"><span class="ct-chev" aria-hidden="true">${icon('chevron',16)}</span><span class="ct-nav-name">${esc(name)}</span><span class="ct-nav-count">${count}</span></button>${open?`<div class="ct-nav-vers">${rows}</div>`:''}</div>`};

/* ---------- Sizing Charts: each version is one chart record; records of one chart share a family ---------- */
const fam=c=>c.family||c.id;
/* size charts have only Draft and Published; several versions can be published at once */
const chartStatus=c=>c.status==='draft'?'Draft':'Published';
if(sizeCharts.some(c=>c.status==='retired')){for(const c of sizeCharts)if(c.status==='retired')c.status='published';saveSizeCharts()}
const familyOf=c=>sizeCharts.filter(x=>fam(x)===fam(c)).sort((a,b)=>verCmp(b.version,a.version));
/* one Published version per chart (newest wins); the others go back to Draft and their frames follow the Published one */
(function onePublishedChart(){let changed=false,moved=false;for(const c of sizeCharts){if(c.status!=='published')continue;const keep=familyOf(c).find(x=>x.status==='published');if(keep===c)continue;c.status='draft';changed=true;for(const k of Object.keys(sizeChartAssignments))if(sizeChartAssignments[k]===c.id){sizeChartAssignments[k]=keep.id;moved=true}}if(changed)saveSizeCharts();if(moved)saveSizeChartAssignments()})();
const familyPick=f=>f.find(x=>x.status==='published')||f[0];
const families=()=>{const seen=new Map();for(const c of sizeCharts){const k=fam(c);if(!seen.has(k))seen.set(k,familyOf(c))}return [...seen.values()]};
{let changed=false;for(const g of families())if(renumber(g,c=>c.version,(c,v)=>c.version=v))changed=true;if(changed)saveSizeCharts()}

var rvChartBase=sizeRecommendationChartsPage;
sizeRecommendationChartsPage=function(){
  const html=rvChartBase(),chart=selectedSizeChart();if(!chart)return html;
  const t=document.createElement('template');t.innerHTML=html;const c=t.content,f=familyOf(chart),st=chartStatus(chart);
  const list=c.querySelector('.size-chart-list');
  if(list){const fs=families();list.querySelector('.size-chart-list-head strong').textContent=fs.length;list.querySelectorAll('.size-chart-list-item').forEach(n=>n.remove());
    list.insertAdjacentHTML('beforeend',`<nav class="ct-nav rv-nav" aria-label="${L('Size charts','尺寸表','尺寸表')}">`+fs.map(g=>{const pick=familyPick(g),cur=fam(pick)===fam(chart);return rvGroup('chart:'+fam(pick),pick.name,g.length,cur,pubFirst(g,v=>v.status==='published').map(v=>verRow(`data-size-chart-select="${esc(v.id)}"`,v.version,chartStatus(v),v.id===chart.id)).join(''))}).join('')+'</nav>')}
  const code=c.querySelector('.size-chart-editor>.card-head code');if(code)code.textContent=fam(chart);const pill=c.querySelector('.size-chart-editor .lookup-title-line .ct-status');if(pill)pill.outerHTML=ctStatusPill(st);
  const acts=c.querySelector('.size-chart-editor>.card-head .action-row');
  if(acts)acts.innerHTML=btn('data-rv-chart-dup',L('Duplicate','複製','复制'))+(st==='Draft'?btn('data-rv-chart-publish'+(chart.rows.length?'':' disabled'),L('Publish','發布','发布'),'btn primary'):'')
    /* same rules as Algorithms: the Published version is locked, only Drafts can be edited or deleted */
    +(st==='Draft'?moreMenu([editItem('data-rv-chart-rename'),deleteItem('data-rv-chart-delete')]):'');
  /* size mismatches: a pill next to the chart summary; the info icon opens the frame list */
  const health=c.querySelector('.size-chart-health'),sub=c.querySelector('.size-chart-editor>.card-head p.sub');
  if(health&&sub){const pill=health.querySelector('.pill'),list=health.querySelector(':scope>div');
    /* <details> cannot live inside <p>: the summary line becomes a div */const line=document.createElement('div');line.className='sub rv-summary';line.innerHTML=sub.innerHTML;sub.replaceWith(line);line.insertAdjacentHTML('beforeend',`<details class="rv-health"><summary aria-label="${L('Show frames with size mismatches','顯示尺寸不符的車架','显示尺寸不符的车架')}">${pill.outerHTML.replace(/<\/span>$/,icon('info',14)+'</span>')}</summary><div class="action-popover rv-health-pop">${list?.innerHTML||''}</div></details>`);health.remove()}
  const body=c.querySelector('.size-chart-body');
  if(body){body.querySelector(':scope>.ct-lock')?.remove();if(st!=='Draft')body.insertAdjacentHTML('afterbegin',lockNote(st,f.some(x=>x!==chart&&verCmp(x.version,chart.version)>0&&x.status==='draft')))}
  return t.innerHTML};

function chartDuplicate(){const src=selectedSizeChart(),f=familyOf(src),copy=structuredClone(src);copy.family=fam(src);copy.id='SRC-'+Date.now().toString(36).toUpperCase();copy.version=verNext(f.map(x=>x.version));copy.status='draft';copy.name=familyPick(f).name;delete copy.draftOf;sizeCharts.push(copy);selectedSizeChartId=copy.id;saveSizeCharts();render();createdToast(copy.version)}
function chartPublish(){const chart=selectedSizeChart();if(!chart.rows.length){toast(L('Add at least one size before publishing.','發布前請至少新增一個尺寸。','发布前请至少新增一个尺寸。'));return}
  /* one Published version per chart: the current one goes back to Draft and its frames move to the new one */
  const old=familyOf(chart).find(x=>x!==chart&&x.status==='published');
  const note=old?L(`${chart.version} will replace ${old.version} as published version, and after that it can no longer be edited.`,`${chart.version} 會取代 ${old.version} 成為 Published 版本，之後就無法再編輯。`,`${chart.version} 会取代 ${old.version} 成为 Published 版本，之后就无法再编辑。`):publishNote(chart.version);
  studioDialog(L(`Publish ${esc(chart.name)} ${chart.version}?`,`發布 ${esc(chart.name)} ${chart.version}？`,`发布 ${esc(chart.name)} ${chart.version}？`),`<p class="ct-confirm">${note}</p>`,()=>{
    if(old){old.status='draft';let moved=false;for(const k of Object.keys(sizeChartAssignments))if(sizeChartAssignments[k]===old.id){sizeChartAssignments[k]=chart.id;moved=true}if(moved)saveSizeChartAssignments()}
    chart.status='published';saveSizeCharts()})}
function chartDelete(){const chart=selectedSizeChart();if(chart.status!=='draft')return;
  const users=Object.keys(sizeChartAssignments).filter(k=>sizeChartAssignments[k]===chart.id),to=familyOf(chart).find(x=>x!==chart&&x.status==='published');
  studioDialog(L(`Delete ${esc(chart.name)} ${chart.version}?`,`刪除 ${esc(chart.name)} ${chart.version}？`,`删除 ${esc(chart.name)} ${chart.version}？`),`<p class="ct-confirm">${deleteText()}${framesNote(users.length,to?.version)}</p>`,()=>{
    if(users.length){for(const k of users){if(to)sizeChartAssignments[k]=to.id;else delete sizeChartAssignments[k]}saveSizeChartAssignments()}
    const k=sizeCharts.indexOf(chart);if(k>-1)sizeCharts.splice(k,1);const rest=sizeCharts.filter(x=>fam(x)===fam(chart));const next=rest.length?familyPick(rest.sort((a,b)=>verCmp(b.version,a.version))):sizeCharts[0];selectedSizeChartId=next?.id;saveSizeCharts()})}
function chartRename(){const chart=selectedSizeChart();
  studioDialog(L('Edit chart','編輯尺寸表','编辑尺寸表'),field('name',L('Chart name','尺寸表名稱','尺寸表名称'),chart.name,{required:true,wide:true}),d=>{const name=d.name.trim();if(!name)throw Error(L('Enter a chart name.','請輸入尺寸表名稱。','请输入尺寸表名称。'));for(const x of familyOf(chart))x.name=name;saveSizeCharts()})}
document.addEventListener('click',e=>{const open=document.querySelector('.rv-health[open]');if(open&&!open.contains(e.target))open.open=false},true);
document.addEventListener('click',e=>{if(page!=='sizeCharts')return;const b=e.target.closest('button');if(!b)return;
  const run=b.matches('[data-rv-chart-dup]')?chartDuplicate:b.matches('[data-rv-chart-publish]')?chartPublish:b.matches('[data-rv-chart-delete]')?chartDelete:b.matches('[data-rv-chart-rename]')?chartRename:null;
  if(run){e.preventDefault();e.stopImmediatePropagation();run()}},true);

/* ---------- Algorithms: versions live in a.versions; Draft or Published (any number published) ---------- */
/* algorithms have only Draft and Published; several versions can be published at once */
const algoStatus=v=>v.status==='draft'?'Draft':'Published';
function algoLabels(){let changed=false;for(const a of studio.algorithms)for(const v of a.versions){if(v.status==='archived'){v.status='published';changed=true}if(!verOk(v.label)){v.label=verNext(a.versions.map(x=>x.label));changed=true}}if(changed)saveStudio()}
algoLabels();
/* one Published version per algorithm (newest wins); the others go back to Draft and their frames follow the Published one */
(function onePublished(){let changed=false;for(const a of studio.algorithms){const pubs=a.versions.filter(v=>v.status==='published').sort((x,y)=>verCmp(y.label,x.label));if(pubs.length<2)continue;const keep=pubs[0];for(const v of pubs.slice(1)){v.status='draft';for(const x of studio.assignments)if(x.algorithmId===a.id&&x.versionLabel===v.label)x.versionLabel=keep.label}changed=true}if(changed)saveStudio()})();
(function(){let changed=false;for(const a of studio.algorithms){const map=renumber(a.versions,v=>v.label,(v,l)=>v.label=l);if(map){changed=true;for(const x of studio.assignments||[])if(x.algorithmId===a.id&&map[x.versionLabel])x.versionLabel=map[x.versionLabel]}}if(changed)saveStudio()})();

algorithmListRail=function(){const rows=studio.algorithms.filter(a=>a.type==='config');return `<aside class="algorithm-list-rail"><div class="algorithm-list-head"><span class="eyebrow">${L('Algorithms','演算法','算法')}</span><strong>${rows.length}</strong></div><nav class="ct-nav rv-nav" aria-label="${L('Algorithms','演算法','算法')}">${rows.map(a=>{const cur=a.id===S.id;return rvGroup('algo:'+a.id,a.name,a.versions.length,cur,a.versions.map((v,i)=>({v,i})).sort((x,y)=>verCmp(y.v.label,x.v.label)).sort((x,y)=>(y.v.status==='published')-(x.v.status==='published')).map(({v,i})=>verRow(`data-rv-algo-ver="${esc(a.id)}|${i}"`,v.label,algoStatus(v),cur&&i===S.version)).join(''))}).join('')}</nav></aside>`};

var rvAlgoBase=algorithmPage;
algorithmPage=function(){if(S.tab==='versions')S.tab='editor';const html=rvAlgoBase(),a=currentAlgo();if(!a||!S.id)return html;const v=currentVersion(),st=algoStatus(v);
  const t=document.createElement('template');t.innerHTML=html;const c=t.content;
  c.querySelector('.algorithm-hero .ct-summary')?.remove();
  const title=c.querySelector('.algorithm-hero .api-title');title?.querySelector('.pill:not(.ct-ver-tag)')?.remove();title?.insertAdjacentHTML('beforeend',ctStatusPill(st));
  c.querySelector('[data-studio-tab="versions"]')?.remove();
  const box=c.querySelector('.algorithm-hero-actions');
  if(box){const hidden='<button hidden id="studio-save"></button><button hidden id="studio-versions"></button><button hidden id="studio-back"></button>';
    box.innerHTML=btn(`data-create-draft="${S.version}"`,L('Duplicate','複製','复制'))+(st==='Draft'?btn('id="studio-publish"'+(publishProblem()?' disabled':''),L('Publish','發布','发布'),'btn primary'):'<button hidden id="studio-publish"></button>')
      +(st==='Draft'?moreMenu([editItem('id="studio-rename"'),deleteItem(`data-version-delete="${S.version}"`)]):'<button hidden id="studio-rename"></button>')+hidden}
  if(st!=='Draft')c.querySelector('.studio-detail')?.insertAdjacentHTML('afterbegin',lockNote(st,a.versions.some(x=>x!==v&&x.status==='draft'&&verCmp(x.label,v.label)>0)));
  return t.innerHTML};

createDraftFromVersion=function(index){const a=currentAlgo(),src=a?.versions[index];if(!src)return;saveStudio();const d=structuredClone(src);d.label=verNext(a.versions.map(x=>x.label));d.status='draft';d.created=new Date().toISOString();delete d.params;delete d.publishedAt;delete d.publishedName;a.versions.push(d);S.version=a.versions.length-1;S.tab='editor';S.trial=null;S.output=Math.max(0,d.categories?.all?.outputs?.findIndex(o=>o.kind==='output')??0);saveStudio();render();createdToast(d.label)};

deleteDraftVersion=function(index){const a=currentAlgo(),v=a?.versions[index];if(!v||v.status!=='draft')return;
  /* only Draft versions can be deleted; the Published one is locked */
  studioDialog(L(`Delete ${esc(a.name)} ${v.label}?`,`刪除 ${esc(a.name)} ${v.label}？`,`删除 ${esc(a.name)} ${v.label}？`),`<p class="ct-confirm">${deleteText()}</p>`,()=>{
    a.versions.splice(index,1);if(!a.versions.length){studio.algorithms=studio.algorithms.filter(x=>x!==a);studio.assignments=studio.assignments.filter(x=>x.algorithmId!==a.id);S.id=null;S.version=0}
    else{const pub=a.versions.findIndex(x=>x.status==='published');S.version=pub>-1?pub:a.versions.length-1}S.tab='editor';S.trial=null})};

/* the same checks Publish runs; returns the first error, or '' when the draft can be published */
function publishProblem(){const a=currentAlgo(),c=currentConfig();if(!a||!c)return 'none';
  try{const probe=structuredClone(c);analyzeConfig(probe);computeConfig(probe,Object.fromEntries(studio.params.map(p=>[p.id,p.sample])),studio.params);return ''}catch(e){return e.message||'error'}}
function syncPublish(){const b=document.getElementById('studio-publish');if(b&&!b.hidden)b.disabled=!!publishProblem()}
document.addEventListener('input',e=>{if(e.target.id==='expression-editor')setTimeout(syncPublish,50)});
var rvPublishBase=publishStudio;
publishStudio=function(){const a=currentAlgo(),v=currentVersion();if(publishProblem())return syncPublish();
  /* run the original checks; its dialog is replaced by the API-style confirm below */
  const realDialog=studioDialog;let failed=false;studioDialog=(title,body,accept)=>{if(/尚無法 Publish/.test(title)){failed=true;realDialog(title,body,accept)}};
  try{rvPublishBase()}finally{studioDialog=realDialog}if(failed)return;
  /* one Published version per algorithm: the current one goes back to Draft and its frames move to the new one */
  const old=a.versions.find(x=>x!==v&&x.status==='published'),users=old?studio.assignments.filter(x=>x.algorithmId===a.id&&x.versionLabel===old.label):[];
  const note=old?L(`${v.label} will replace ${old.label} as published version, and after that it can no longer be edited.`,`${v.label} 會取代 ${old.label} 成為 Published 版本，之後就無法再編輯。`,`${v.label} 会取代 ${old.label} 成为 Published 版本，之后就无法再编辑。`):publishNote(v.label);
  studioDialog(L(`Publish ${esc(a.name)} ${v.label}?`,`發布 ${esc(a.name)} ${v.label}？`,`发布 ${esc(a.name)} ${v.label}？`),`<p class="ct-confirm">${note}</p>`,()=>{
    if(old){old.status='draft';for(const x of users)x.versionLabel=v.label}
    v.status='published';v.publishedName=a.name;v.params=structuredClone(studio.params);v.publishedAt=new Date().toISOString();S.tab='editor';S.trial=null})};

/* edits save right away, like API */
var rvDirtyBase=dirtyStudio,rvSaveTimer;
dirtyStudio=function(){rvDirtyBase.apply(this,arguments);clearTimeout(rvSaveTimer);rvSaveTimer=setTimeout(saveStudio,400)};

document.addEventListener('click',e=>{const b=e.target.closest?.('[data-rv-algo-ver]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();saveStudio();const [id,idx]=b.dataset.rvAlgoVer.split('|');S.id=id;S.version=Number(idx);S.category=Object.keys(currentVersion()?.categories||{})[0]||S.category;S.tab='editor';S.trial=null;S.output=Math.max(0,currentConfig()?.outputs.findIndex(o=>o.kind==='output')??0);render()},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-rv-toggle]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const k=b.dataset.rvToggle;rvOpen[k]=!rvOpen[k];render()},true);
/* ---------- API: same ⋯ menu; Edit renames the API (like Rules' Edit) ---------- */
var rvApiPageBase=contractPage;
contractPage=function(){const html=rvApiPageBase(),api=currentApi();if(!api)return html;const t=document.createElement('template');t.innerHTML=html;const acts=t.content.querySelector('.ct-actions');
  if(acts){const del=acts.querySelector('[data-ct-delete]');del?.remove();
    /* a Published API version can't be renamed: no Edit item, and no ⋯ at all when nothing is left */
    const editable=typeof ctEditable!=='function'||ctEditable(ctVer(api)),items=[...(editable?[editItem('data-ct-edit')]:[]),...(del?[deleteItem('data-ct-delete')]:[])];if(items.length)acts.insertAdjacentHTML('beforeend',moreMenu(items))}
  return t.innerHTML};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ct-edit]');if(!b)return;e.preventDefault();const api=currentApi();if(!api)return;if(typeof ctEditable==='function'&&!ctEditable(ctVer(api)))return;
  studioDialog(L('Edit API','編輯 API','编辑 API'),field('name',L('API name','API 名稱','API 名称'),api.name,{required:true,wide:true}),d=>{const name=d.name.trim();if(!name)throw Error(L('Enter an API name.','請輸入 API 名稱。','请输入 API 名称。'));api.name=name;saveContract()})});

})();

