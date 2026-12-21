/* (2026-12-21 review Ease of use 2 and 9) try a Draft before publishing it.
   - Workspace: when the frame's size chart (step 2) or algorithm (step 3) has a Draft, "Compare with Draft v1.1" shows the
     Published and the Draft result side by side for the same rider, with what changed marked.
   - The Publish dialog of a size chart or an algorithm has "Test in Workspace": it closes the dialog, picks a frame that uses
     the Published version, calculates, and opens the comparison. */
(function(){
const L=localized;
const famOf=c=>c.family||c.id;
const nextLabel=v=>{const p=String(v||'v1.0').replace(/^v/i,'').split('.').map(Number);return 'v'+(p[0]||1)+'.'+((p[1]||0)+1)};
const frameNow=()=>db.frames.find(f=>f.id===W.input.frameId);
W.draftCmp=W.draftCmp||{};

/* ---------- what can be compared ---------- */
function chartPair(id){const pub=workspaceSizeChart(id);if(!pub)return null;const draft=sizeCharts.find(c=>famOf(c)===famOf(pub)&&c.status==='draft');return draft?{pub,draft}:null}
function algoPair(){const choice=selectedAlgorithm('config'),a=choice&&choice.algorithm;if(!a||!Array.isArray(a.versions))return null;
  const draft=a.versions.find(v=>v.status==='draft');return draft&&choice.version?{a,pub:choice.version,draft}:null}
function suggestWith(chart,frame){const keep=workspaceSizeChart;workspaceSizeChart=()=>chart;try{return executeWorkspaceAlgorithm('suggest',frame)}finally{workspaceSizeChart=keep}}
function outputsOf(version,frame){const c=version.categories&&version.categories.all;if(!c)return null;const i=Math.max(0,frame.availableSizes.indexOf(W.size));
  try{return {list:c.outputs.filter(o=>o.kind!=='helper'),results:computeConfig(c,workspaceValues(i),version.params||studio.params).results}}catch(e){return {error:e.message}}}

/* ---------- the comparison block ---------- */
const CHANGED=()=>`<span class="pill amber">${L('Changed','有變動','有变动')}</span>`;
function block(kind,pubLabel,draftLabel,rows){const open=!!W.draftCmp[kind],id='wf-cmp-'+kind;
  const table=`<div class="table-wrap wf-cmp-table" id="${id}"><table class="range-table"><thead><tr><th>${L('Result','結果','结果')}</th><th>${L('Published','已發布','已发布')} ${esc(pubLabel)}</th><th>${L('Draft','草稿','草稿')} ${esc(draftLabel)}</th></tr></thead><tbody>${rows.map(r=>`<tr${r[1]!==r[2]?' class="is-changed"':''}><td>${r[0]}</td><td>${esc(r[1])}</td><td><span class="wf-cmp-val">${esc(r[2])}${r[1]!==r[2]?CHANGED():''}</span></td></tr>`).join('')}</tbody></table></div>`;
  const n=rows.filter(r=>r[1]!==r[2]).length;
  return `<div class="wf-cmp wf-cmp-${kind}"><button type="button" class="go-link" data-draft-cmp="${kind}" aria-expanded="${open}" aria-controls="${id}">${L(`Compare with Draft ${draftLabel}`,`和草稿 ${draftLabel} 比較`,`和草稿 ${draftLabel} 比较`)}<span class="wf-cmp-chev${open?' open':''}">${icon('chevron',16)}</span></button>${open?`<p class="sub wf-cmp-sum">${n?L(`${n} ${n===1?'result changes':'results change'} with the Draft.`,`用草稿算，有 ${n} 項結果不同。`,`用草稿算，有 ${n} 项结果不同。`):L('Same result with the Draft.','用草稿算，結果一樣。','用草稿算，结果一样。')}</p>`+table:''}</div>`}
const sizeOf=run=>run&&!run.error&&run.rows&&run.rows[0]?run.rows[0].size:L('No size fits','沒有合適尺寸','没有合适尺寸');
const secondOf=run=>{const s=run&&!run.error&&(run.rows&&run.rows[1]||run.alternative);return s?s.size:'—'};

var cmpSuggestBase=suggestionResult;
suggestionResult=function(){const h=cmpSuggestBase.apply(this,arguments),f=frameNow(),run=W.suggest&&W.suggest.algorithmRun;if(!f||!run||run.error)return h;
  const pair=chartPair(f.id);if(!pair)return h;const pub=suggestWith(pair.pub,f),dr=suggestWith(pair.draft,f);
  return h+block('chart',pair.pub.version,pair.draft.version,[[L('Suggested size','建議尺寸','建议尺寸'),sizeOf(pub),sizeOf(dr)],[L('Second choice','第二選擇','第二选择'),secondOf(pub),secondOf(dr)]])};

var cmpConfigBase=configResult;
configResult=function(){const h=cmpConfigBase.apply(this,arguments);if(typeof page==='undefined'||page!=='workspace'||!W.snapshot)return h;const f=frameNow(),pair=f&&algoPair();if(!pair)return h;
  const a=outputsOf(pair.pub,f),b=outputsOf(pair.draft,f);if(!a||!b||a.error||b.error)return h;
  const fmt=(v,u)=>v===undefined||v===null||v===''?'—':typeof v==='number'?`${Math.round(v*10)/10}${u?' '+u:''}`:String(v);
  const name=o=>{const n=o.name||o.key;return appLanguage==='en'&&window.i18nConvert?window.i18nConvert(n):n};
  const keys=[...new Map([...a.list,...b.list].map(o=>[o.key,o])).values()];
  return h+block('algo',pair.pub.label,nextLabel(pair.pub.label),keys.map(o=>[esc(name(o)),fmt(a.results[o.key],o.unit),fmt(b.results[o.key],o.unit)]))};

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-draft-cmp]');if(!b)return;const k=b.dataset.draftCmp;W.draftCmp[k]=!W.draftCmp[k];
  const y=scrollY;render();scrollTo(0,y);document.querySelector(`[data-draft-cmp="${k}"]`)?.focus()});

/* ---------- Test in Workspace (Publish dialog) ---------- */
window.DraftTestLink=(kind,id)=>`<p class="rv-test"><button type="button" class="go-link" data-test-draft="${kind}:${esc(id)}">${L('Test in Workspace','到 Workspace 試算','到 Workspace 试算')}${icon('arrow',16)}</button></p>`;
/* the link sits in the dialog's button row, on the left, so the text above keeps no empty line for it */
const ov=document.getElementById('overlay');if(ov)new MutationObserver(()=>{const p=ov.querySelector('.form-grid .rv-test'),row=ov.querySelector('#studio-dialog-form .action-row');if(!p||!row)return;const b=p.querySelector('[data-test-draft]');b.classList.add('rv-test-link');row.prepend(b);p.remove()}).observe(ov,{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-test-draft]');if(!b)return;e.preventDefault();
  const [kind,id]=b.dataset.testDraft.split(':');let users=[];
  if(kind==='chart'){const d=sizeCharts.find(c=>c.id===id),pub=d&&sizeCharts.find(c=>famOf(c)===famOf(d)&&c.status==='published');if(pub)users=Object.keys(sizeChartAssignments).filter(k=>sizeChartAssignments[k]===pub.id)}
  else users=studio.assignments.filter(x=>x.algorithmId===id&&x.type==='config').map(x=>x.frameId);
  users=users.filter(fid=>db.frames.some(f=>f.id===fid));
  if(users.length&&!users.includes(W.input.frameId))W.input.frameId=users[0];
  W.draftCmp[kind]=true;$('#dialog-close')?.click();navigate('workspace');
  setTimeout(()=>{document.querySelector('[data-wf-run-all]')?.click();setTimeout(()=>{const t=document.querySelector(`[data-draft-cmp="${kind}"]`);if(t){t.scrollIntoView({block:'center'});t.focus({preventScroll:true})}},400)},60)});
})();
