/* DCF pages bridge (2026-12-04).
   Audit Center and Equipment come from the manager's DCF console (dcf/), untouched. That code is a
   whole app of its own (own render, header, state, CSS), so it runs in its own function scope and draws
   into a shadow root: its CSS and element ids cannot reach the other pages, and ours cannot reach it.
   - document.querySelector / getElementById / body / event listeners → the shadow root
   - localStorage: Audit Center, Equipment and the UI language are shared with the rest of the site;
     every other key it writes is kept under "dcf:" so it cannot overwrite Rules Library / API data
   - hash routes: it only reacts to its own pages; our header and router stay in charge */
(function(){
  const FILES=['app.js','workspace.js','contract.js','algorithm.js','i18n.js','ui-select.js','ui-skeleton.js'];
  const VERSION='7';
  const DCF_PAGES=new Set(['audit','frames','pedals','saddles','categories','sizeChartAssignments','assignments','visibility']);
  const SHARED=new Set(['fitting-audit-lab-v1','fitting-audit-settings-v1','fitting-workspace-preview-v1','fitting-ui-language']);
  const routeOf=()=>location.hash.slice(1).split('/')[0];
  const isDcf=r=>DCF_PAGES.has(r);

  const host=document.createElement('div');host.id='dcf-host';host.hidden=true;
  document.getElementById('app').after(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<link rel="stylesheet" href="dcf/tokens.css?v=${VERSION}"><link rel="stylesheet" href="dcf/style.css?v=${VERSION}"><link rel="stylesheet" href="dcf-shadow.css?v=${VERSION}"><div class="dcf-body"><div id="app"></div><div id="overlay"></div><div id="toast" role="status"></div></div>`;
  const body=root.querySelector('.dcf-body');

  /* events: listeners the DCF code puts on document go on the shadow root; events that start outside
     the shadow root (our header, the page background, keys pressed with nothing focused) are forwarded */
  const fwd=new Map();
  const docAdd=(type,fn,opt)=>{root.addEventListener(type,fn,opt);const f=e=>{if(!e.composedPath().includes(host))fn.call(document,e)};fwd.set(fn,f);document.addEventListener(type,f,opt)};
  const docRemove=(type,fn,opt)=>{root.removeEventListener(type,fn,opt);const f=fwd.get(fn);if(f)document.removeEventListener(type,f,opt)};
  const doc=new Proxy(document,{get(t,k){
    switch(k){
      case 'body':return body;
      case 'head':return root;
      case 'querySelector':return s=>root.querySelector(s);
      case 'querySelectorAll':return s=>root.querySelectorAll(s);
      case 'getElementById':return id=>root.getElementById(id);
      case 'activeElement':return root.activeElement||body;
      case 'addEventListener':return docAdd;
      case 'removeEventListener':return docRemove;
      case 'createTreeWalker':case 'createNodeIterator':return (r,...a)=>document[k](r===doc||r===document?body:r,...a);
    }
    const v=Reflect.get(t,k);return typeof v==='function'?v.bind(t):v}});

  const lang=v=>v==='zh-CN'?'zh-TW':v;
  const store={
    getItem:k=>{if(k==='fitting-ui-language')return lang(localStorage.getItem(k));if(SHARED.has(k))return localStorage.getItem(k);const own=localStorage.getItem('dcf:'+k);return own!==null?own:localStorage.getItem(k)},
    setItem:(k,v)=>localStorage.setItem(SHARED.has(k)?k:'dcf:'+k,v),
    removeItem:k=>localStorage.removeItem(SHARED.has(k)?k:'dcf:'+k),
    get length(){return localStorage.length},key:i=>localStorage.key(i),clear:()=>{}
  };
  /* window: hashchange handlers only run for DCF routes (or their frames/FR-001 sub-routes) */
  const winAdd=(type,fn,opt)=>{if(type==='hashchange'){const f=e=>{if(isDcf(routeOf()))fn(e)};return window.addEventListener(type,f,opt)}return window.addEventListener(type,fn,opt)};
  const win=new Proxy(window,{get(t,k){if(k==='addEventListener')return winAdd;if(k==='document')return doc;if(k==='localStorage')return store;const v=Reflect.get(t,k);return typeof v==='function'&&!/^[A-Z]/.test(String(k))?v.bind(t):v}});

  let api=null,ready=null;
  function load(){
    if(ready)return ready;
    ready=Promise.all(FILES.map(f=>fetch(`dcf/${f}?v=${VERSION}`).then(r=>r.text()))).then(parts=>{
      const code=parts.join('\n;\n')+`
;return {
  show(p){if(p!==page||detailId)navigate(p);else render()},
  openFrame(id){if(typeof openFrame==='function')openFrame(id)},
  setLang(l){if(languageMeta[l]&&appLanguage!==l){appLanguage=l;render()}},
  page:()=>page,
  audit(){const open=auditIssues.filter(x=>x.status==='open');return {critical:open.filter(x=>x.severity==='critical').length,warning:open.filter(x=>x.severity==='warning').length,lastScan:fmtDateTime(auditSettings.lastScan)}}
};`;
      // eslint-disable-next-line no-new-func
      api=new Function('document','window','localStorage','addEventListener','removeEventListener','self','globalThis',code)(doc,win,store,winAdd,window.removeEventListener.bind(window),win,win);
      return api});
    return ready}

  /* Our side: on a DCF route keep our header, hide our page body and show the DCF page under it */
  function sync(){
    const r=routeOf(),on=isDcf(r);
    document.body.classList.toggle('dcf-on',on);host.hidden=!on;
    if(!on)return;
    load().then(a=>{if(!isDcf(routeOf()))return;a.setLang(lang(localStorage.getItem('fitting-ui-language')||'en'));
      const sub=location.hash.slice(1);
      if(sub.startsWith('frames/')){if(a.page()!=='frames')a.show('frames');a.openFrame(decodeURIComponent(sub.slice(7)))}
      else a.show(r)})
  }
  /* Audit banner on our pages: same numbers as the DCF Audit Center (its issue list, demo issues and dates) */
  auditBanner=function(){if(!api)return'';const a=api.audit();if(!a.critical&&!a.warning)return'';
    const en=(localStorage.getItem('fitting-ui-language')||'en')==='en';/* same wording as the DCF banner */
    const c=a.critical?(en?a.critical+' critical':a.critical+' 個重大問題'):(en?'No critical issues':'目前沒有重大問題');
    const rest=en?`${a.warning} warnings · Latest full scan: ${esc(a.lastScan)}`:`${a.warning} 個警告 · 最近完整掃描：${esc(a.lastScan)}`;
    return `<button class="audit-banner ${a.critical?'critical':''}" data-nav="audit"><span>${icon('info',17)}</span><strong>${c}</strong><span>${rest}</span><b>${en?'View Audit Center →':'查看 Audit Center →'}</b></button>`};
  const baseRender=render;
  /* design system header: DCF mark + wordmark with the product line under it (same as the DCF console) */
  const brandHtml='<span class="brand-mark"></span><span class="brand-text"><span class="brand-word"></span><span class="brand-sub">Fitting Console</span></span>';
  render=function(){baseRender.apply(this,arguments);const b=document.querySelector('#app .global-brand');if(b){b.innerHTML=brandHtml;b.setAttribute('role','img');b.setAttribute('aria-label','Dynamic Cycling Fit · Fitting Console')}sync()};
  addEventListener('hashchange',()=>{const r=routeOf();if(isDcf(r)&&typeof page!=='undefined'&&page!==r){page=r;baseRender()}sync()});
  /* coming back from Equipment: re-read the equipment data the DCF pages may have changed */
  let wasDcf=false;
  addEventListener('hashchange',()=>{const on=isDcf(routeOf());if(wasDcf&&!on){try{const d=JSON.parse(localStorage.getItem('fitting-workspace-preview-v1'));if(d&&Array.isArray(d.frames))db=d}catch{}render()}wasDcf=on});
  wasDcf=isDcf(routeOf());
  if(isDcf(routeOf())&&typeof page!=='undefined'&&page!==routeOf()){page=routeOf()}
  render();
  /* load the DCF code up front so the banner has its numbers on every page */
  load().then(()=>{if(!isDcf(routeOf()))render()});
})();
