/* (2026-12-15, review Candace 15) Skeleton loading for every page, like Service Management.
   Anything that would fetch data shows grey blocks first. Titles, tabs, buttons, filters and table heads stay.
   - entering a page or a tab: 900ms, all data on the page
   - filter, search (0.3s after typing stops), sort: 450ms, only the table
   - the first time a frame's panel or Edit frame opens, Workspace Calculate, another chart / algorithm / API version: data area
   Not for a panel that was loaded before, App visibility checkboxes, or switching an output.
   With a real back end: call Skel.start when the request goes out only if it takes longer than about 150ms.
   The blocks are drawn in a layer on top, measured from the real content (which is only made transparent), so pages can redraw
   themselves as often as they like, nothing jumps, and the layer works for the Equipment / Audit shadow root too. */
(function(){
const PAGE=900,TABLE=450,WAIT=300,GIVE_UP=6000;
const SHAPE='.rv-gap,.unit-input,.audit-thumb,.audit-size,.syntax-ok,.ct-nav-count,.action-menu>summary,img,svg,input,textarea,button,select,.ui-select,.pill,.thumb,.frame-image,.page-tab-count';
const shadow=()=>document.getElementById('dcf-host')?.shadowRoot||null;
const hash=()=>location.hash.slice(1).split('/')[0];
const isDcf=()=>{const h=document.getElementById('dcf-host');return !!h&&!h.hidden};
const pick=(sel)=>[...((isDcf()?shadow():document)?.querySelectorAll(sel)||[])].filter(e=>e.getClientRects().length);

/* data areas */
const ENTRY='.audit-count,.audit-status-text>p,.audit-side strong,.audit-table tbody,#records .frame-catalog-tree,#records tbody,'+
  '.body-data39 tbody,.rv-nav,.size-chart-editor>.card-head>div:first-child,.range-table tbody,.rv-gap,.algorithm-hero>div:first-child,.output-item,.output-editor,'+
  '.ct-ver-nav,.ct-hero-text,.contract-table tbody,#selected-bike';
const LIST='.audit-table tbody,#records .frame-catalog-tree,#records tbody,.body-data39 tbody';
const RULE='.size-chart-editor>.card-head>div:first-child,.range-table tbody,.rv-gap,.algorithm-hero>div:first-child,.output-item,.output-editor,.ct-hero-text,.contract-table tbody';
const RESULT='#wf-step-1 .dimension-grid .unit-input,#wf-step-2 .rank,#wf-step-3 .wf-body-mirror .unit-input,#wf-step-3 .wf-cfg-out>*';
const PANEL='.drawer .frame-summary,.drawer .eq-geo-read tbody',EDIT='.drawer .upload-tile,.drawer #edit-form .form-grid :is(input:not([type=checkbox]),.ui-select),.drawer .eq-geo-table tbody';

const jobs=new Map();
const clipOf=el=>{let c=null;for(let n=el.parentElement||el.getRootNode().host;n&&n!==document.documentElement;n=n.parentElement||n.getRootNode().host){
  const s=getComputedStyle(n);if(n!==document.body&&/auto|scroll|hidden|clip/.test(s.overflowX+s.overflowY)){const r=n.getBoundingClientRect();c=c?{l:Math.max(c.l,r.left),t:Math.max(c.t,r.top),r:Math.min(c.r,r.right),b:Math.min(c.b,r.bottom)}:{l:r.left,t:r.top,r:r.right,b:r.bottom}}}return c};
function blocks(region){const out=[],seen=new Map(),clip=n=>{const p=n.parentElement;if(!seen.has(p))seen.set(p,clipOf(n));return seen.get(p)};
  const add=(x,y,w,h,r,n)=>{const c=clip(n);let l=x,t=y,R=x+w,B=y+h;if(c){l=Math.max(l,c.l);t=Math.max(t,c.t);R=Math.min(R,c.r);B=Math.min(B,c.b)}
    if(R-l<3||B-t<3||B<-200||t>innerHeight+400)return;out.push([l,t,R-l,B-t,r])};
  const walk=n=>{if(n.nodeType===3){if(!n.nodeValue.trim())return;const g=document.createRange();g.selectNodeContents(n);
      /* text cut off with … reports its line twice */let was=null;
      for(const r of g.getClientRects())if(r.width>2){if(was&&Math.abs(was.top-r.top)<2&&Math.abs(was.left-r.left)<2)continue;was=r;const h=Math.max(8,Math.min(14,Math.round(r.height*.6)));add(r.left,r.top+(r.height-h)/2,r.width,h,h/2,n)}return}
    if(n.nodeType!==1||n.hidden)return;
    /* (2026-12-16) content that is not on screen, like the frame list inside a closed <details>, still has a size: no blocks for it */
    if(n.checkVisibility&&!n.checkVisibility({visibilityProperty:true})&&getComputedStyle(n).display!=='contents')return;
    /* a button that is only words (a frame name, "Reset to Road") is text */
    const words=n.matches('button')&&!n.querySelector('svg,img')&&getComputedStyle(n).borderTopStyle==='none'&&/, 0\)$|^transparent$/.test(getComputedStyle(n).backgroundColor);
    if(n.matches(SHAPE)&&!words&&!n.matches('.output-item,.ct-nav-api,.ct-nav-ver')){const r=n.getBoundingClientRect(),s=getComputedStyle(n);if(s.display!=='none'&&s.visibility!=='hidden'&&r.width>4&&r.height>4&&!n.matches('select[data-ui-select]'))
      add(r.left,r.top,r.width,r.height,Math.min(r.height/2,n.matches('.pill,.page-tab-count,.ct-nav-count,.syntax-ok')?99:6),n);return}
    /* the grey line under a name ("● Visible · FR-001 · S / M / L") is one bar, dot included */
    if(n.matches('.frame-tree-copy>span')){const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(r.width>2)add(r.left,r.top+(r.height-12)/2,r.width,12,6,n);return}
    n.childNodes.forEach(walk)};
  walk(region);return out}
function paint(job){const now=job.find();
  for(const e of job.on)if(!now.includes(e)){e.classList.remove('sk-load');job.on.delete(e)}
  if(!now.length)return;
  if(!job.until){job.until=performance.now()+job.ms;setTimeout(()=>{if(jobs.get(job.key)===job)stop(job.key,true)},job.ms)}
  for(const e of now){e.classList.add('sk-load');job.on.add(e)}
  const sx=scrollX,sy=scrollY;job.layer.style.zIndex=now[0].closest('.drawer')?60:10;
  const html=now.flatMap(blocks).map(([x,y,w,h,r])=>`<i style="left:${(x+sx).toFixed(1)}px;top:${(y+sy).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${r}px"></i>`).join('');
  if(job.html!==html){job.html=html;job.layer.innerHTML=html}}
let queued=false;const repaint=()=>{if(queued||!jobs.size)return;queued=true;requestAnimationFrame(()=>{queued=false;jobs.forEach(paint)})};
/* content drawn again while loading: hide it before the browser paints it, then measure again */
const onMut=()=>{if(!jobs.size)return;jobs.forEach(j=>j.find().forEach(e=>{if(!e.classList.contains('sk-load')){e.classList.add('sk-load');j.on.add(e)}}));jobs.forEach(paint)};
const OBS={childList:true,subtree:true,characterData:true};new MutationObserver(onMut).observe(document.getElementById('app'),OBS);
let shadowSeen=null;const watch=()=>{const s=shadow();if(s&&s!==shadowSeen){shadowSeen=s;/* styles too: the Equipment lists place their columns by hand right after drawing, and the blocks must follow before they show */
  new MutationObserver(()=>{onMut();panelCheck()}).observe(s,{...OBS,attributes:true,attributeFilter:['style']});bind(s)}};
function stop(key,done){const j=jobs.get(key);if(!j)return;jobs.delete(key);j.layer.remove();
  for(const e of j.on){if([...jobs.values()].some(x=>x.on.has(e)))continue;e.classList.remove('sk-load');if(done){e.classList.add('sk-in');setTimeout(()=>e.classList.remove('sk-in'),300)}}}
function start(key,sel,ms){stop(key);if(key==='page')stop('table');const layer=document.createElement('div');layer.className='sk-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer);
  const j={key,ms,layer,on:new Set(),until:0,find:()=>pick(sel)};jobs.set(key,j);paint(j);repaint();
  setTimeout(()=>{if(jobs.get(key)===j&&!j.until)stop(key)},GIVE_UP)}
window.Skel={start,stop,PAGE,TABLE};
['scroll','resize'].forEach(t=>addEventListener(t,repaint,{capture:true,passive:true}));

/* ---------- pages and tabs ---------- */
let last=null;const pageCheck=()=>{watch();const k=hash();if(k===last)return;last=k;start('page',ENTRY,PAGE)};
const base=render;render=function(){const r=base.apply(this,arguments);pageCheck();return r};
addEventListener('hashchange',pageCheck);

/* ---------- first time a frame (or pedal, saddle, category) panel / its edit form opens ---------- */
const loaded=new Set();let panelNow='';
function panelCheck(){const s=shadow(),d=s?.querySelector('.drawer');if(!d){panelNow='';return}
  const id=d.querySelector('.drawer-head .badge-label')?.textContent.trim();if(!id)return;const edit=!!d.querySelector('#edit-form'),k=(edit?'edit:':'view:')+id;if(k===panelNow)return;panelNow=k;
  stop('panel');if(loaded.has(k))return;loaded.add(k);if(loaded.has((edit?'view:':'edit:')+id))return;/* the same data was just on screen */start('panel',edit?EDIT:PANEL,TABLE);
  /* the panel slides in: follow it until it stands still */
  const j=jobs.get('panel'),t0=performance.now(),follow=()=>{if(jobs.get('panel')!==j)return;paint(j);if(performance.now()-t0<350)requestAnimationFrame(follow)};requestAnimationFrame(follow)}

/* ---------- filter, search, sort, another version ---------- */
const SEARCH='#search';let pass=false,timer=0;
const FILTER='#year-filter,#cat-filter,[data-frame-opt],[data-audit-sev],[data-audit-cat]';
const table=()=>start('table',LIST,TABLE);
function bind(t){
  /* the list waits until typing stops, so the old rows stay until the new ones load */
  t.addEventListener('input',e=>{const i=e.target;if(pass||!i.matches?.(SEARCH))return;e.stopImmediatePropagation();clearTimeout(timer);
    timer=setTimeout(()=>{if(!i.isConnected)return;pass=true;try{i.dispatchEvent(new Event('input',{bubbles:true}))}finally{pass=false}table()},WAIT)},true);
  t.addEventListener('change',e=>{if(e.target.matches?.(FILTER))table()},true);
  t.addEventListener('click',e=>{const c=e.target.closest?.bind(e.target);if(!c)return;
    if(c('[data-audit-sort],[data-sort],[data-frame-clear],[data-audit-clear],.list-result button,.frame-no-match button,[data-body39]:not(.active)'))table()},true)}
bind(document);
/* Rules Library and API: another chart, algorithm or version */
window.addEventListener('click',e=>{const b=e.target.closest?.('[data-size-chart-select],[data-rv-algo-ver],[data-rv-toggle],.ct-ver-nav .ct-nav-ver,.ct-api-tabs .tab');if(!b||b.matches('.active'))return;
  const key=()=>hash()+'|'+(document.querySelector('.size-chart-editor>.card-head>div,.algorithm-hero>div,.ct-hero-text')?.textContent||''),was=key();
  setTimeout(()=>{if(key()!==was)start('rule',RULE,TABLE)},0)},true);
/* Workspace: Calculate and Recalculate */
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-wf-run-all]'))return;if(typeof wfFieldsToCheck==='function'&&wfFieldsToCheck().some(el=>wfFieldMsg(el)))return;start('result',RESULT,PAGE)},true);

pageCheck();
})();
