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
  const VERSION='19';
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
  /* (2026-12-08) Header: the audit banner becomes a notification bell next to the profile, and the language picker
     moves into the profile menu. The numbers are the same as the DCF Audit Center. */
  auditBanner=function(){return ''};
  const T=(en,tw,cn=tw)=>{const l=localStorage.getItem('fitting-ui-language')||'en';return l==='en'?en:l==='zh-CN'?cn:tw};
  const bellSvg='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  function headerMenus(){const actions=document.querySelector('#app .global-actions');if(!actions)return;
    /* profile menu with the language choices */
    const lp=actions.querySelector('.language-picker'),av=actions.querySelector(':scope>.avatar');
    let prof=actions.querySelector('.profile-menu');
    const ic=d=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const chev=ic('<path d="m9 6 6 6-6 6"/>'),back=ic('<path d="m15 6-6 6 6 6"/>');
    if(!prof){prof=document.createElement('details');prof.className='profile-menu header-menu';prof.innerHTML=`<summary class="avatar" aria-label="${T('Profile','個人設定','个人设置')}">BF</summary><div class="header-popover profile-popover"><div class="pm-view pm-main"><div class="pm-item pm-account"><span class="avatar pm-avatar" aria-hidden="true">BF</span><span><strong>Admin</strong><small>${T('Admin workspace','管理者工作區','管理者工作区')}</small></span></div><button type="button" class="pm-item" data-pm-lang>${ic('<path d="M4 5h8M8 3v2m2 0c-1 4-3.5 7-6 8.5M6 9c1 2 2.6 3.6 4.5 4.5"/><path d="m12 21 4.5-10L21 21m-7.5-3h6"/>')}<span>${T('Language','語言','语言')}</span><small class="pm-value"></small>${chev}</button></div><div class="pm-view pm-langs" hidden><button type="button" class="pm-item pm-back" data-pm-back>${back}<span>${T('Language','語言','语言')}</span></button><div class="profile-langs"></div></div></div>`;actions.append(prof)}
    if(av)av.remove();
    if(lp){prof.querySelector('.profile-langs').replaceChildren(...lp.querySelectorAll('[data-language]'));lp.remove()}
    const cur=localStorage.getItem('fitting-ui-language')||'en',curBtn=prof.querySelector(`.profile-langs [data-language="${cur}"]`);prof.querySelector('.pm-value').textContent=curBtn?curBtn.textContent.trim():'';
    prof.querySelectorAll('.profile-langs [data-language]').forEach(b=>b.classList.add('pm-item'));
    const show=v=>{prof.querySelector('.pm-main').hidden=v!=='main';prof.querySelector('.pm-langs').hidden=v!=='langs';(v==='langs'?prof.querySelector('.profile-langs .active')||prof.querySelector('.profile-langs button'):prof.querySelector('[data-pm-lang]'))?.focus()};
    prof.querySelector('[data-pm-lang]').onclick=()=>show('langs');prof.querySelector('[data-pm-back]').onclick=()=>show('main');
    prof.ontoggle=()=>{if(!prof.open){prof.querySelector('.pm-main').hidden=false;prof.querySelector('.pm-langs').hidden=true}};
    /* notification bell */
    let bell=actions.querySelector('.notif-menu');if(!bell){bell=document.createElement('details');bell.className='notif-menu header-menu';actions.insertBefore(bell,prof)}
    const a=api?api.audit():null,crit=a?a.critical:0,warn=a?a.warning:0,n=crit||warn;
    const label=n?T(`Notifications: ${crit} critical, ${warn} warnings`,`通知：${crit} 個重大問題、${warn} 個警告`,`通知：${crit} 个重大问题、${warn} 个警告`):T('Notifications','通知','通知');
    const open=bell.open;bell.innerHTML=`<summary class="notif-btn" aria-label="${label}">${bellSvg}${n?`<span class="notif-badge ${crit?'critical':'warning'}">${n>99?'99+':n}</span>`:''}</summary><div class="header-popover notif-popover"><div class="header-popover-label">Audit Center</div>${a?`<div class="notif-row"><span class="notif-dot critical"></span><strong>${T(`${crit} critical`,`${crit} 個重大問題`,`${crit} 个重大问题`)}</strong></div><div class="notif-row"><span class="notif-dot warning"></span><span>${T(`${warn} warnings`,`${warn} 個警告`,`${warn} 个警告`)}</span></div><p class="notif-meta">${T('Latest full scan','最近完整掃描','最近完整扫描')}: ${esc(a.lastScan)}</p>`:`<p class="notif-meta">${T('Loading…','載入中…','加载中…')}</p>`}<button type="button" class="btn small notif-go">${T('View Audit Center','查看 Audit Center','查看 Audit Center')} →</button></div>`;bell.open=open;
    bell.querySelector('.notif-go').onclick=()=>{bell.open=false;document.querySelector('[data-module-target="audit"]')?.click()}}
  const menuRender=render;render=function(){menuRender.apply(this,arguments);headerMenus()};
  document.addEventListener('click',e=>{document.querySelectorAll('#app details.header-menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('#app details.header-menu[open]').forEach(d=>{d.open=false;d.querySelector('summary')?.focus()})});
  document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.header-menu')&&d.open)document.querySelectorAll('#app details.header-menu[open]').forEach(o=>{if(o!==d)o.open=false})},true);
  /* the two assignment pages use the same words: "Frames assigned" / "Not assigned" and "N published charts|algorithms" */
  const ASSIGN_WORDS={en:['Frames assigned','Not assigned',' published charts',' published algorithms'],'zh-TW':['已完成指派','尚未指派',' 個 Published 尺寸表',' 個 Published Algorithm'],'zh-CN':['已完成指派','尚未指派',' 个 Published 尺寸表',' 个 Published Algorithm']};
  const assignWords=()=>{const r=routeOf();if(r!=='sizeChartAssignments'&&r!=='assignments')return;
    const t=ASSIGN_WORDS[lang(localStorage.getItem('fitting-ui-language')||'en')]||ASSIGN_WORDS.en;
    const set=(n,v)=>{if(n&&n.textContent!==v)n.textContent=v};
    const ov=root.querySelectorAll('.assignment-overview > div > span');set(ov[0],t[0]);set(ov[1],t[1]);
    const head=root.querySelector('.assignment-board-head > div'),num=head&&head.querySelector('strong');
    if(num){const tail=num.nextSibling;const v=r==='sizeChartAssignments'?t[2]:t[3];if(tail&&tail.nodeType===3)set(tail,v);else num.after(v)}};
  new MutationObserver(assignWords).observe(root,{childList:true,subtree:true,characterData:true});
  render();
  /* load the DCF code up front so the banner has its numbers on every page */
  load().then(()=>{if(!isDcf(routeOf()))render();else headerMenus()});
})();
