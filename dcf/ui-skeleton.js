/* 2026-11-27 Skeleton loading (Service Management Skeleton spec + Candace's rule: anything that would fetch data gets a skeleton).
   - Entering a page or opening a frame: the whole content area turns into grey shimmer blocks for 900ms (SM page load). Page title and tabs stay.
   - Filtering, searching (after typing stops) and sorting: only the table content shimmers, 450ms (SM SK_DELAY).
   The real content is rendered first and only painted over, so blocks sit exactly where the content will be and nothing jumps.
   Clicks are ignored while it shimmers. prefers-reduced-motion: no shimmer, plain grey. */
(()=>{
/* 2026-12-01 only data shimmers: buttons, the filter row, the Audit Center tab bar and table headers stay as they are (a grey block on a blue button looked broken) */
const KEEP='.page-head,.page-tabs,.btn,.toolbar,.audit-tools,thead,.frame-thead';
const SHAPE='img,svg,input,textarea,canvas,.ui-select,.app-switch,.day-dot,.audit-thumb,.thumb,.frame-image,.tb,.pp-switch';
let timers=new WeakMap();

function skeletonize(root,ms){
  if(!root)return;
  clearTimeout(timers.get(root));
  const marked=[];
  root.querySelectorAll('*').forEach(el=>{
    if(el.closest(KEEP))return;
    if(el.matches(SHAPE)){el.classList.add('sk-on');marked.push(el);return}
    const texts=[...el.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim());
    if(!texts.length)return;
    /* block boxes (cells, paragraphs, flex rows) would turn into big slabs: shade only the words */
    if(getComputedStyle(el).display.startsWith('inline')&&!el.matches('td,th')){el.classList.add('sk-on');marked.push(el);return}
    texts.forEach(n=>{const w=document.createElement('span');w.className='sk-on';w.dataset.skWrap='1';n.replaceWith(w);w.append(n);marked.push(w)});
  });
  root.classList.add('sk-loading');
  /* like Service Management: when the data arrives the real content fades in once (.25s) */
  timers.set(root,setTimeout(()=>{marked.forEach(el=>{el.classList.remove('sk-on');el.classList.add('sk-fade')});root.classList.remove('sk-loading');setTimeout(()=>marked.forEach(el=>{el.classList.remove('sk-fade');/* 2026-12-01 unwrap the temporary span so the text is styled as before (a leftover span picked up ".frame-tree-copy span": 13px grey names) */if(el.dataset.skWrap&&el.isConnected)el.replaceWith(...el.childNodes)}),300)},ms));
}
window.skeletonize=skeletonize;

/* page-level: wrap render() */
const baseRender=render;let lastKey=null;
render=function(){
  const key=page+'|'+(detailId||''),changed=key!==lastKey,table=window.__skTable;
  lastKey=key;window.__skTable=null;
  baseRender.apply(this,arguments);
  /* after the dropdown enhancer (a MutationObserver microtask) has built its buttons, before the frame is painted */
  if(changed)queueMicrotask(()=>skeletonize(document.querySelector('.content'),900));
  else if(table)queueMicrotask(()=>skeletonize(document.querySelector(table),450));
};

/* list pages: filters and (debounced) search only refresh #records */
if(typeof refreshRecords==='function'){
  const baseRefresh=refreshRecords;
  refreshRecords=function(){baseRefresh.apply(this,arguments);/* 2026-12-01 no skeleton for changes made on the page (App visibility checkboxes): nothing is fetched */if(window.__skSkip){window.__skSkip=false;return}queueMicrotask(()=>skeletonize(document.querySelector('#records'),450))};
}

/* the first render already happened before this file loaded */
lastKey=page+'|'+(detailId||'');
skeletonize(document.querySelector('.content'),900);
})();
