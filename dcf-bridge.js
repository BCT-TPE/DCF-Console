/* DCF pages bridge (2026-12-04).
   Audit Center and Equipment come from the manager's DCF console (dcf/), untouched. That code is a
   whole app of its own (own render, header, state, CSS), so it runs in its own function scope and draws
   into a shadow root: its CSS and element ids cannot reach the other pages, and ours cannot reach it.
   - document.querySelector / getElementById / body / event listeners → the shadow root
   - localStorage: Audit Center, Equipment and the UI language are shared with the rest of the site;
     every other key it writes is kept under "dcf:" so it cannot overwrite Rules Library / API data
   - hash routes: it only reacts to its own pages; our header and router stay in charge */
(function(){
  const FILES=['app.js','workspace.js','contract.js','algorithm.js','i18n.js','ui-select.js','../dcf-audit.js'];/* loading blocks: skeleton.js on our side covers every page (ui-skeleton.js lost its blocks whenever a page redrew itself) */
  const VERSION='276';
  const DCF_PAGES=new Set(['audit','frames','pedals','saddles','categories','visibility']);
  const SHARED=new Set(['fitting-audit-lab-v1','fitting-audit-settings-v1','fitting-workspace-preview-v1','fitting-ui-language',
    /* assignments, algorithms and size charts are one set of data for Equipment, Rules Library and the Fitting Workspace */
    'algorithm-studio-v2','size-chart-assignments-v1','size-recommendation-charts-v2']);
  /* (2026-12-11) earlier the DCF pages kept their own "dcf:" copy of these; the site's copy is the one used for fittings */
  for(const k of ['algorithm-studio-v2','size-chart-assignments-v1','size-recommendation-charts-v2'])localStorage.removeItem('dcf:'+k);
  const routeOf=()=>location.hash.slice(1).split('/')[0];
  const isDcf=r=>DCF_PAGES.has(r);

  const host=document.createElement('div');host.id='dcf-host';host.hidden=true;
  document.getElementById('app').after(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<link rel="stylesheet" href="design-system/tokens.css?v=${VERSION}"><link rel="stylesheet" href="dcf/style.css?v=${VERSION}"><link rel="stylesheet" href="dcf-shadow.css?v=${VERSION}"><link rel="stylesheet" href="toast.css?v=${VERSION}"><div class="dcf-body"><div id="app"></div><div id="overlay"></div><div id="toast" role="status"></div></div>`;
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

  let api=null,ready=null,eqHookInit=null;
  function load(){
    if(ready)return ready;
    ready=Promise.all(FILES.map(f=>fetch(`dcf/${f}?v=${VERSION}`).then(r=>r.text()))).then(parts=>{
      /* (2026-12-16) algorithm.js on our side already hands out the demo algorithms once; the DCF copy would do it again on every load */
      const seed='if(!items.length){ids.forEach(',src=parts.join('\n;\n');if(!src.includes(seed))console.warn('demo algorithm seed not found');
      const code=src.replace(seed,'if(!items.length){continue;ids.forEach(').replace("'Enter a valid http or https image URL','請輸入有效的 http / https 圖片網址'","'Enter a valid http or https image URL.','請輸入有效的 http / https 圖片網址。'")+`
var eqHook=null;
;/* (2026-12-16 meeting 1, 3) size chart and algorithm are assigned in the Frames list, so the two assignment tabs are gone;
   Categories sits with Frames, Pedals and Saddles */
;(function(){var base=pageTabs;pageTabs=function(m){var t=base(m);return m.id==='equipment'?t.concat([['categories',localized('Categories','自行車分類')]]):t};pageTabsLater=function(){return []}})();
;/* demo data: every frame size without geometry gets a starter set of fields (once; saved with the frames) */
try{if(!db.geoDemoSeed){const T={XXS:[495,368,74.5,70.5,500,95,960],XS:[510,373,74.5,71,515,110,970],S:[530,380,74,72,530,125,975],M:[550,385,73.5,72.5,545,145,985],ML:[565,390,73.5,73,560,160,990],L:[580,395,73,73,575,175,1000],XL:[600,405,73,73,590,195,1010]};
  const N=[['Stack','mm'],['Reach','mm'],['Seat Tube Angle','°'],['Head Tube Angle','°'],['Top Tube Length','mm'],['Head Tube Length','mm'],['Wheelbase','mm']];
  for(const f of db.frames){const cn=(db.categories.find(c=>c.id===f.categoryId)?.name||'').toLowerCase(),d=/mountain|mtb|山/.test(cn)?[10,25,2,-6.5,30,-20,150]:/gravel|礫/.test(cn)?[20,-5,0,-1.5,5,15,40]:/tt|tri|三鐵/.test(cn)?[-45,15,4.5,0,10,-30,5]:[0,0,0,0,0,0,0];
    f.bikeGeometry=Array.isArray(f.bikeGeometry)?f.bikeGeometry:[];
    for(const size of f.availableSizes||[]){const base=T[size];if(!base)continue;let g=f.bikeGeometry.find(x=>x.size===size);if(g&&g.fields&&g.fields.length)continue;
      if(!g){g={size,fields:[]};f.bikeGeometry.push(g)}g.fields=N.map(([name,unit],i)=>({name,value:String(Math.round((base[i]+d[i])*10)/10),unit}))}}
  db.geoDemoSeed=1;save()}}catch(e){console.warn("geo seed",e)}
;/* (2026-12-15, PM sheet "DCF 新版算式所需幾何表 1207") Bike Geometry uses the 21 fields the new formulas need.
   Demo sizes that still hold the old 7 starter fields get the sheet's values (closest model; road values stand in for other categories).
   Sizes someone edited by hand are left alone. */
var GEO_FIELDS=[['Seat Tube Angle','°'],['Seat Tube Length','mm'],['Seatpost Length','mm'],['Seatpost Min Insertion','mm'],['Seatpost Max Insertion','mm'],['Saddle Stack Height','mm'],['Saddle Max Forward','mm'],['Saddle Max Backward','mm'],['Seatpost Offset','mm'],['Stack','mm'],['Reach','mm'],['Head Tube Angle','°'],['Crank Length','mm'],['Headset Cap Height','mm'],['Min Spacer Height','mm'],['Max Spacer Height','mm'],['Stem Height','mm'],['Stem Angle','°'],['Stem Length','mm'],['Handlebar Reach','mm'],['Brake Lever Reach','mm']];
try{const OLD='stack,reach,seat tube angle,head tube angle,top tube length,head tube length,wheelbase',T={"TCR SL":{"XS":[74.5,680,0,0,110,44,30,30,5,517,376,71,165,10,0,44,40,-10,80,72,70],"S":[74,710,0,0,110,44,30,30,5,528,383,72.3,165,10,0,44,40,-10,90,72,70],"M":[73.5,740,0,0,110,44,30,30,5,545,388,73,170,10,0,44,40,-10,100,72,70],"ML":[73,770,0,0,100,44,30,30,5,562,393,73,170,10,0,44,40,-10,110,72,70],"L":[73,800,0,0,100,44,30,30,5,581,402,73,172.5,10,0,44,40,-10,110,72,70],"XL":[72.5,830,0,0,100,44,30,30,5,596,412,73,172.5,10,0,44,40,-10,120,72,70]},"TCR":{"XS":[74.5,425,350,70,200,44,30,30,5,517,376,71,165,10,0,44,40,-10,80,72,70],"S":[74,445,350,70,200,44,30,30,5,528,383,72.3,165,10,0,44,40,-10,90,72,70],"M":[73.5,470,350,70,200,44,30,30,5,545,388,73,170,10,0,44,40,-10,100,72,70],"ML":[73,500,350,70,200,44,30,30,5,562,393,73,170,10,0,44,40,-10,110,72,70],"L":[73,530,350,70,200,44,30,30,5,581,402,73,172.5,10,0,44,40,-10,110,72,70],"XL":[72.5,560,350,70,200,44,30,30,5,596,412,73,172.5,10,0,44,40,-10,120,72,70]},"Propel":{"XS":[74.5,484,350,70,110,43,30,30,5,515,377,71.5,165,7,7,52,34,-10,80,72,70],"S":[74,505,350,70,130,43,30,30,5,530,383,72.5,165,7,7,52,34,-10,90,72,70],"M":[73.5,528.5,350,70,165,43,30,30,5,546,388,73,170,7,7,52,34,-10,100,72,70],"ML":[73,554,350,70,200,43,30,30,5,565,392,73,170,7,7,52,34,-10,110,72,70],"L":[73,576,350,70,235,43,30,30,5,582,402,73,172.5,7,7,52,34,-10,110,72,70],"XL":[72.5,595,350,70,270,43,30,30,5,596,412,73,172.5,7,7,52,34,-10,120,72,70]},"Langma SL":{"XXS":[75,600,350,0,110,44,30,30,5,499,364,70,160,10,0,44,40,-10,80,72,70],"XS":[75,640,350,0,110,44,30,30,5,517,370,71,165,10,0,44,40,-10,80,72,70],"S":[74.5,680,350,0,110,44,30,30,5,532,377,72,165,10,0,44,40,-10,90,72,70],"M":[74,720,350,0,110,44,30,30,5,553,382,72.5,170,10,0,44,40,-10,100,72,70],"L":[73.5,760,350,0,100,44,30,30,5,572,386,72.5,172.5,10,0,44,40,-10,110,72,70]},"Avail":{"XXS":[75,385,350,70,200,45,30,30,5,510,363,69.8,165,10,0,40,40,-10,70,70,70],"XS":[74.5,405,350,70,200,45,30,30,5,528,373,71,165,10,0,40,40,-10,70,70,70],"S":[74.5,435,350,70,200,45,30,30,5,547,373,71,170,10,0,40,40,-10,80,70,70],"M":[74,465,350,70,200,45,30,30,5,566,373,71,170,10,0,40,40,-10,90,70,70],"L":[74,495,350,70,200,45,30,30,5,589,381,72,172.5,10,0,40,40,-10,90,70,70]},"Defy":{"XS":[74.5,410,360,70,190,43,30,30,5,527,369,70.5,165,10,0,40,44,-10,80,72,70],"S":[74,445,360,70,235,43,30,30,5,541,375,71.8,165,10,0,40,44,-10,90,72,70],"M":[73.5,480,360,70,290,43,30,30,5,558,380,72.5,170,10,0,40,44,-10,100,72,70],"ML":[73,515,360,70,340,43,30,30,5,577,384,72.5,170,10,0,40,44,-10,100,72,70],"L":[73,535,360,70,340,43,30,30,5,596,393,72.5,172.5,10,0,40,44,-10,110,72,70],"XL":[73,565,360,70,390,43,30,30,5,615,402,72.5,172.5,10,0,40,44,-10,110,72,70]}},Z=['XXS','XS','S','M','ML','L','XL'];
  const pick=n=>{n=n.toLowerCase();return /tcr/.test(n)?(/(^| )sl( |$)/.test(n)?T['TCR SL']:T.TCR):/propel/.test(n)?T.Propel:/langma/.test(n)?T['Langma SL']:/avail/.test(n)?T.Avail:/defy/.test(n)?T.Defy:T.TCR};
  const near=(t,z)=>{if(t[z])return t[z];const i=Z.indexOf(z);for(let d=1;d<Z.length;d++)for(const j of [i-d,i+d])if(Z[j]&&t[Z[j]])return t[Z[j]];return null};
  if(!db.geoDemoSeed2){
  for(const f of db.frames){const t=pick(f.name||'');for(const g of f.bikeGeometry||[]){if(g.fields.map(x=>String(x.name).toLowerCase()).join(',')!==OLD)continue;const v=near(t,g.size);if(!v)continue;
    g.fields=GEO_FIELDS.map(([name,unit],i)=>({name,value:String(v[i]),unit}))}}
  db.geoDemoSeed2=1;save()}
  /* (2026-12-15) demo geometry that fits each bike: seed 2 gave every gravel, TT, MTB and fitness frame road (TCR) numbers,
     and TCR SL / Langma had 0 for seatpost values. Each family now has its own believable set, sizes XXS to XL.
     Only sizes still holding the seed 2 numbers are replaced, anything edited by hand stays. */
  if(!db.geoDemoSeed3){
    const L=(a,b,k,r)=>{const v=a+(b-a)*k/6;return r?Math.round(v/r)*r:Math.round(v)};
    const C={road:[160,165,170,170,172.5,172.5,175],gravel:[165,165,170,170,172.5,172.5,175],mtb:[165,170,170,175,175,175,175],emtb:[165,165,165,165,165,165,165]};
    /* per field: [XXS value, XL value, rounding] or a fixed number; crank from C */
    const P={
      gravel:{c:'gravel',f:[[74,72.5,0.5],[420,575],400,80,[180,260],45,30,30,15,[540,640],[365,402],[70,72,0.5],0,10,0,40,40,-6,[60,110,10],75,80]},
      tt:{c:'road',f:[78,[440,560],300,90,[150,210],50,40,20,0,[480,560],[395,445],[71.5,73,0.5],0,15,0,60,40,-6,[60,100,10],80,70]},
      xc:{c:'mtb',f:[75,[380,520],400,100,[200,280],45,25,25,0,[590,640],[410,480],68.5,0,8,0,20,40,0,[50,70,10],20,75]},
      trail:{c:'mtb',f:[[75,76,0.5],[390,500],400,100,[210,290],45,25,25,0,[595,645],[415,485],67,0,8,0,20,40,0,[50,60,10],20,75]},
      emtb:{c:'emtb',f:[76,[390,500],430,110,[230,300],45,25,25,0,[600,650],[420,490],65.5,0,8,0,20,40,0,[45,50,5],20,75]},
      fitness:{c:'road',f:[[73.5,72.5,0.5],[430,560],350,80,[160,240],45,30,30,15,[560,640],[370,405],[70.5,72,0.5],0,10,0,30,40,8,[70,100,10],20,75]}};
    const fam=f=>{const n=String(f.name||'').toLowerCase();return /revolt/.test(n)?'gravel':/trinity/.test(n)?'tt':/trance/.test(n)?'emtb':/anthem/.test(n)?'trail':/xtc/.test(n)?'xc':/fastroad/.test(n)?'fitness':null};
    const gen=(k,z)=>{const p=P[k],i=Math.max(0,Z.indexOf(z));return p.f.map((x,j)=>j===12?C[p.c][i]:Array.isArray(x)?L(x[0],x[1],i,x[2]):x)};
    /* road frames keep the PM sheet numbers; TCR SL takes the TCR seatpost set and Langma gets a real min insertion */
    const road=(f,z)=>{const n=String(f.name||'').toLowerCase(),t=/tcr/.test(n)?T.TCR:pick(n),v=near(t,z);if(!v)return null;const o=v.slice();if(!o[3])o[3]=70;if(!o[2])o[2]=350;if(o[1]>=600)o[1]=L(400,560,Math.max(0,Z.indexOf(z)));return o};
    for(const f of db.frames){const k=fam(f);const t=pick(f.name||'');for(const g of f.bikeGeometry||[]){const old=near(t,g.size);if(!old||!g.fields||g.fields.length!==GEO_FIELDS.length)continue;
      if(!g.fields.every((x,j)=>x.name===GEO_FIELDS[j][0]&&String(x.value)===String(old[j])))continue;
      const v=k?gen(k,g.size):road(f,g.size);if(!v)continue;g.fields=GEO_FIELDS.map(([name,unit],j)=>({name,value:String(v[j]),unit}))}}
    db.geoDemoSeed3=1;save()}
  /* (2026-12-15 review Candace 6) the Liv demo frames have XXS to L like the PM sheet (they only had XXS, XS, S) */
  if(!db.geoDemoSeed4){
    const L4=(a,b,k)=>Math.round(a+(b-a)*k/6);
    for(const f of db.frames){if(!/^(avail advanced pro|langma advanced sl)( 0)?$/i.test(String(f.name||'')))continue;if((f.availableSizes||[]).join()!=='XXS,XS,S')continue;
      const t=/langma/i.test(f.name)?T['Langma SL']:T.Avail;f.availableSizes=['XXS','XS','S','M','L'];f.bikeGeometry=Array.isArray(f.bikeGeometry)?f.bikeGeometry:[];
      for(const z of ['M','L']){if(f.bikeGeometry.some(g=>g.size===z))continue;const v=near(t,z);if(!v)continue;const o=v.slice();if(!o[3])o[3]=70;if(!o[2])o[2]=350;if(o[1]>=600)o[1]=L4(400,560,Z.indexOf(z));
        f.bikeGeometry.push({size:z,fields:GEO_FIELDS.map(([name,unit],j)=>({name,value:String(o[j]),unit}))})}}
    db.geoDemoSeed4=1;save()}
  /* (2026-12-16) the demo issues match the data: a cell an open issue calls missing is empty, a value it calls out of range is there.
     Only cells still holding the demo number change. */
  if(!db.geoDemoSeed5){
    const cell=(id,z,n)=>{const g=(db.frames.find(f=>f.id===id)?.bikeGeometry||[]).find(x=>x.size===z);return g&&{g,v:g.fields.find(v=>v.name===n)}};
    for(const [id,z,n,was,now] of [['FR-001','XS','Stack','517',''],['FR-001','XS','Reach','376',''],['FR-002','XL','Head Tube Angle','73',''],['FR-004','S','Stack','507',''],['FR-002','XL','Seat Tube Angle','72.5','74.9'],['FR-003','M','Reach','384','374']]){
      const c=cell(id,z,n);if(!c||!c.v||String(c.v.value)!==was)continue;if(now)c.v.value=now;else c.g.fields=c.g.fields.filter(v=>v!==c.v)}
    db.geoDemoSeed5=1;save()}
}catch(e){console.warn("geo seed",e)}
;/* (2026-12-16, review Ease of use 4) nothing found: one wording and one look on every list */
function eqNoMatch(kind,attr){var n={frames:['frames','車架'],pedals:['pedals','踏板'],saddles:['saddles','坐墊'],categories:['categories','分類'],issues:['issues','問題']}[kind]||['records','資料'];
  return '<div class="frame-no-match">'+empty(localized('No '+n[0]+' match','沒有符合的'+n[1]),kind==='issues'?localized('Change the filters.','調整篩選條件。'):localized('Change the search or filters.','調整搜尋或篩選條件。'),'search')+'<p><button type="button" class="frame-clear" '+attr+'>'+localized('Clear filters','清除篩選')+'</button></p></div>'}
frameNoMatch=function(){return eqNoMatch(page,'data-frame-clear')};
(function(){var _e=empty;empty=function(t,d,i){return t==='沒有符合的資料'&&query?eqNoMatch(page,'data-frame-clear'):_e(t,d,i)}})();
/* (2026-12-16) a new frame, pedal or saddle starts Hidden and is saved that way (it had no value, so a reload showed it as Visible) */
(function(){var _s=save;save=function(){['frames','pedals','saddles'].forEach(function(k){db[k].forEach(function(x){if(x.appVisibility!=='visible'&&x.appVisibility!=='hidden')x.appVisibility='hidden'})});return _s.apply(this,arguments)}})();
;/* default bike picture (no image uploaded): a calm line drawing in the UI greys */
bikeSvg=function(color,large){return '<svg width="'+(large?290:84)+'" height="'+(large?140:48)+'" viewBox="0 0 300 150" fill="none" aria-hidden="true"><g stroke="#c5cdd8" stroke-width="3"><circle cx="72" cy="98" r="40"/><circle cx="228" cy="98" r="40"/></g><g stroke="#e1e6ed" stroke-width="1.5"><circle cx="72" cy="98" r="31"/><circle cx="228" cy="98" r="31"/></g><g stroke="#7a8799" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M72 98 112 48h82l-48 50H72z"/><path d="m112 48 34 50"/><path d="M194 48l34 50"/><path d="m106 34 6 14"/><path d="m188 30 6 18"/></g><g stroke="#4c596b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M94 32h26"/><path d="M180 30h20c10 0 10 14 2 16"/></g><circle cx="146" cy="98" r="7" fill="#fff" stroke="#4c596b" stroke-width="3"/><circle cx="72" cy="98" r="3.5" fill="#7a8799"/><circle cx="228" cy="98" r="3.5" fill="#7a8799"/></svg>'};
;/* Pedals / Saddles: clicking a row opens a read-only preview panel (like a frame); its Edit link opens the edit panel,
   whose back arrow, Cancel, Save and Esc return to the preview, and X closes */
var itemPanel=null,backToItem=null;
function openItem(id){var it=(db[page]||[]).find(function(x){return x.id===id});if(!it)return openDrawer(id);
  if(document.querySelector('#overlay .drawer'))closeDrawer();
  itemPanel=id;var cat=page==='categories',title=cat?it.name:(it.brand+' '+it.type).trim(),img=cat?(it.imageURL||''):'',vis=it.appVisibility==='visible',noun=cat?localized('Edit category','編輯分類'):page==='pedals'?localized('Edit pedal','編輯踏板'):localized('Edit saddle','編輯坐墊');
  var n=cat?db.frames.filter(function(f){return f.categoryId===id}).length:0,head=cat?'<h2>'+esc(it.name)+'</h2><p class="sub">'+n+' '+localized(n===1?'frame':'frames','款車架')+'</p>':eqInfo([[localized('Brand','品牌'),it.brand],[localized('Type','類型'),it.type],page==='saddles'&&it.modelYear?[localized('Year','年份'),it.modelYear]:null,[localized('App visibility','App 顯示'),vis?localized('Visible','顯示'):localized('Hidden','隱藏')]]);
  $('#overlay').innerHTML='<div class="modal-backdrop"><section class="drawer frame-panel item-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1"><div class="drawer-head"><div><div class="badge-label">'+esc(id)+'</div><h2 id="drawer-title">'+esc(title)+'</h2></div><button class="icon-btn" id="close-drawer" aria-label="'+localized('Close','關閉')+'">'+icon('close')+'</button></div>'+
    '<div class="drawer-body"><div class="card frame-summary'+(cat?'':' eq-noimg-summary')+'">'+(cat?'<div class="frame-image">'+(img?'<img src="'+esc(img)+'" alt="'+esc(title)+'" onerror="this.parentNode&&this.parentNode.classList.add(\\'eq-noimg\\');this.remove()">':bikeSvg('#6e7d90',true))+'</div>':'')+'<div>'+head+'<button type="button" class="btn frame-panel-edit" data-item-edit="'+esc(id)+'">'+noun+'</button></div></div></div></section></div>';
  document.body.style.overflow='hidden';$('.drawer').focus();$('#close-drawer').onclick=function(){closeDrawer()};
  $('.modal-backdrop').onclick=function(e){if(e.target.classList.contains('modal-backdrop'))closeDrawer()};$('.drawer').onkeydown=function(e){if(e.key==='Escape')closeDrawer()};
  $('[data-item-edit]').onclick=function(){closeDrawer();openDrawer(id);backToItem=id;var head=document.querySelector('#overlay .drawer-head');if(head){head.insertAdjacentHTML('afterbegin','<button type="button" class="icon-btn drawer-back" aria-label="'+esc(localized('Back to '+title,'返回 '+title))+'">'+icon('arrow',18)+'</button>');head.querySelector('.drawer-back').onclick=function(){closeDrawer()};$('#close-drawer').onclick=function(){backToItem=null;closeDrawer()}}};
  sidePanelShow(id)}
(function(){var _cd=closeDrawer;closeDrawer=function(){itemPanel=null;var b=backToItem;backToItem=null;var r=_cd.apply(this,arguments);if(b)setTimeout(function(){if((page==='pedals'||page==='saddles'||page==='categories')&&!document.querySelector('#overlay .drawer'))openItem(b)});return r}})();
;/* (2026-12-15 review Equipment 1) search matches only what the list shows: name, brand, family, year and ID.
   It used to search the whole record, so "Avail" matched every frame through the availableSizes field name. */
function eqMatch(x){var q=String(query||'').trim().toLowerCase();if(!q)return true;
  var t=[x.id,x.name,x.brand,x.type,x.brandName,x.brandId,x.familyName,x.familyId,x.modelYear].filter(function(v){return v!=null&&v!==''}).join(' ').toLowerCase();return t.indexOf(q)>=0}
filtered=function(){return db[page].filter(function(x){return eqMatch(x)&&(!filterCat||x.categoryId===filterCat)&&(!filterYear||String(x.modelYear)===filterYear)&&(page!=='frames'||frameHeadMatch(x))&&(['pedals','saddles'].indexOf(page)<0||(frameVisSel||{})[x.appVisibility==='visible'?'visible':'hidden']!==false)})};
frameBase=function(){if(page!=='frames')return db[page].filter(eqMatch);return db.frames.filter(function(x){return eqMatch(x)&&(!filterCat||x.categoryId===filterCat)&&(!filterYear||String(x.modelYear)===filterYear)})};
;/* (2026-12-15 review Candace 6) XXS is offered and comes before XS everywhere: size buttons, geometry table, panel, Workspace */
var SIZE_ORDER=['XXS','XS','S','M','ML','L','XL'];
if(SIZE_OPTIONS.indexOf('XXS')<0)SIZE_OPTIONS.unshift('XXS');
function eqSizeSort(list){return (list||[]).slice().sort(function(a,b){var i=SIZE_ORDER.indexOf(a),j=SIZE_ORDER.indexOf(b);return (i<0?99:i)-(j<0?99:j)})}
function eqSortFrame(f){if(Array.isArray(f.availableSizes))f.availableSizes=eqSizeSort(f.availableSizes);if(Array.isArray(f.bikeGeometry)){var o=eqSizeSort(f.bikeGeometry.map(function(g){return g.size}));f.bikeGeometry.sort(function(a,b){return o.indexOf(a.size)-o.indexOf(b.size)})}}
try{db.frames.forEach(eqSortFrame)}catch(e){}
(function(){var _s=save;save=function(){try{db.frames.forEach(eqSortFrame)}catch(e){}return _s.apply(this,arguments)}})();
;/* geometry entered in the Add / Edit frame form: saved together with the frame (sizes that are no longer offered are dropped) */
var __eqPendingGeo=null;(function(){var _sv=save;save=function(){if(__eqPendingGeo&&page==='frames'){var p=__eqPendingGeo,f=p.id?db.frames.find(function(x){return x.id===p.id}):db.frames[db.frames.length-1];if(f){var keep=f.availableSizes||[];f.bikeGeometry=p.geo.filter(function(g){return keep.indexOf(g.size)>=0})}geoDraft=null;geoDirty=false}return _sv.apply(this,arguments)}})();
;/* Frames list: Size chart and Algorithm columns get header filters like App visibility (same button and checkbox menu),
   "Not assigned" first, with counts; they join the result line and Clear */
var frameChartSel={},frameAlgoSel={};
function eqFrameVal(k,x){if(k==='chart')return sizeChartAssignments[x.id]||'';var l=studio.assignments.filter(function(a){return a.frameId===x.id&&a.type==='config'});var d=l.find(function(a){return a.isDefault})||l[0];return d?d.algorithmId:''}
function eqSelOn(k){var o=k==='chart'?frameChartSel:frameAlgoSel;return Object.keys(o).some(function(v){return o[v]===false})}
(function(){
  var _m=frameHeadMatch;frameHeadMatch=function(x){if(!_m(x))return false;return frameChartSel[eqFrameVal('chart',x)]!==false&&frameAlgoSel[eqFrameVal('algo',x)]!==false};
  var _f=frameFiltersOn;frameFiltersOn=function(){return _f()||(page==='frames'&&(eqSelOn('chart')||eqSelOn('algo')))};
  var _c=frameClearFilters;frameClearFilters=function(){frameChartSel={};frameAlgoSel={};return _c.apply(this,arguments)};
  var _o=openFramePop;openFramePop=function(k,btn){if(k!=='chart'&&k!=='algo')return _o(k,btn);closeFramePop();
    var base=frameBase(),sel=k==='chart'?frameChartSel:frameAlgoSel,ids={};base.forEach(function(x){ids[eqFrameVal(k,x)]=true});
    var list=k==='chart'?sizeCharts.filter(function(c){return c.status==='published'||ids[c.id]}).map(function(c){return [c.id,c.name]})
      :studio.algorithms.filter(function(a){return a.type==='config'&&(a.versions.some(function(v){return v.status==='published'})||ids[a.id])}).map(function(a){return [a.id,a.name]});
    var items=[['',localized('Not assigned','尚未指派')]].concat(list).map(function(it){return [it[0],it[1],base.filter(function(x){return eqFrameVal(k,x)===it[0]}).length]});
    var el=document.createElement('div');el.className='audit-cat-pop frame-pop';el.setAttribute('role','menu');
    el.innerHTML=items.map(function(it){return '<label><input type="checkbox" data-frame-opt="'+esc(it[0])+'" '+(sel[it[0]]!==false?'checked':'')+'>'+esc(it[1])+'<span class="audit-pop-count">'+it[2]+'</span></label>'}).join('');
    document.body.appendChild(el);var r=btn.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,below=innerHeight-r.bottom>h+16;
    el.style.left=Math.max(8,Math.min(r.left-8,innerWidth-w-8))+'px';el.style.top=(below?r.bottom+8:r.top-h-8)+'px';
    el.querySelectorAll('[data-frame-opt]').forEach(function(box){box.onchange=function(){sel[box.dataset.frameOpt]=box.checked;refreshRecords();frameResultLine();var head=document.querySelector('[data-frame-menu="'+k+'"]');if(head)head.classList.toggle('on',eqSelOn(k))}});
    btn.setAttribute('aria-expanded','true');framePop={k:k,el:el};
    addEventListener('scroll',closeFramePop,true);document.addEventListener('pointerdown',framePopOutside,true);document.addEventListener('keydown',framePopKey,true)};
})();
;/* (2026-12-15, PM) Frames, Pedals, Saddles and Categories can be deleted from their preview panel after one confirm dialog
   (the site's delete dialog). A deleted frame also loses its geometry and its size chart / algorithm assignments.
   A category with frames asks which other category they move to. */
function frameRelist(id){if(!filtered().some(function(x){return x.id===id}))frameClearFilters();else render()}
function eqDeleteItem(kind,id,done){var it=(db[kind]||[]).find(function(x){return x.id===id});if(!it||document.querySelector('#eq-del-confirm'))return;
  /* names typed in two languages ("Gravel 礫石車") use their English half in the English UI */
  var en=function(n){return localized(String(n).replace(/\\s+[\\u3400-\\u9fff][\\u3400-\\u9fff\\s／/·・]*$/,''),n)};
  var cat=kind==='categories',name=kind==='frames'?it.name:cat?en(it.name):((it.brand||'')+' '+(it.type||'')).trim();
  var kids=cat?db.frames.filter(function(f){return f.categoryId===id}):[],others=cat?db.categories.filter(function(c){return c.id!==id}):[],n=kids.length,fr=localized(n===1?'frame':'frames','款車架');
  var note=kind==='frames'?localized('This frame and its geometry, size chart and algorithm assignments will be removed. This cannot be undone.','這個車架和它的幾何資料、尺寸表與演算法指派都會被移除，無法復原。'):kind==='pedals'?localized('This pedal will be removed. This cannot be undone.','這個踏板會被移除，無法復原。'):kind==='saddles'?localized('This saddle will be removed. This cannot be undone.','這個坐墊會被移除，無法復原。')
    :!n?localized('This category will be removed. This cannot be undone.','這個分類會被移除，無法復原。')
    :others.length?localized('This category has '+n+' '+fr+'. Choose a category to move them to. They keep their size chart and algorithm assignments. This cannot be undone.','這個分類有 '+n+' 款車架，請選擇要移到哪個分類，車架的尺寸表與演算法指派不變。刪除後無法復原。')
    :localized('This category has '+n+' '+fr+' and there is no other category to move them to. Add a category first.','這個分類有 '+n+' 款車架，但沒有其他分類可以移入，請先新增一個分類。');
  /* (2026-12-15) a category with frames asks where they go: a required select of the other categories */
  var move=cat&&n&&others.length?'<label class="field wide eq-del-move"><span class="field-label">'+esc(localized('Move '+n+' '+fr+' to','把 '+n+' 款車架移到'))+'<span class="required-mark" aria-hidden="true">*</span></span><select name="moveTo" required><option value="">'+esc(localized('Select a category','請選擇分類'))+'</option>'+others.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(en(c.name))+'</option>'}).join('')+'</select><small class="field-error" role="alert"></small></label>':'';
  var blocked=cat&&n&&!others.length;
  /* the same markup as the site's studioDialog (API "Delete Body Dimension v1.2?"), drawn above the side panel so the panel stays */
  var back=document.activeElement,wrap=document.createElement('div');wrap.id='eq-del-confirm';
  wrap.innerHTML='<div class="modal-backdrop eq-del-dlg"><section class="algo-dialog card" role="dialog" aria-modal="true" aria-labelledby="eq-del-title"><div class="card-head"><h2 id="eq-del-title">'+esc(localized('Delete '+name+'?','刪除 '+name+'？'))+'</h2><button type="button" class="icon-btn" data-del-cancel aria-label="'+localized('Close','關閉')+'">'+icon('close')+'</button></div><form class="card-body" data-del-form novalidate><div class="form-grid"><p class="ct-confirm">'+esc(note)+'</p>'+move+'</div><div class="action-row" style="justify-content:flex-end;margin-top:24px"><button type="button" class="btn" data-del-cancel>'+localized('Cancel','取消')+'</button><button class="btn primary ct-danger" type="submit"'+(blocked?' disabled':'')+'>'+localized('Delete','刪除')+'</button></div></form></section></div>';
  document.body.appendChild(wrap);var close=function(){wrap.remove();if(back&&back.isConnected)back.focus({preventScroll:true})};
  wrap.querySelectorAll('[data-del-cancel]').forEach(function(b){b.onclick=close});wrap.querySelector('.modal-backdrop').addEventListener('mousedown',function(e){if(e.target.classList.contains('modal-backdrop'))close()});
  wrap.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.ui-select-menu')){e.preventDefault();e.stopPropagation();close()}});
  var sel=wrap.querySelector('[name=moveTo]'),selCtl=function(){return sel.parentNode.querySelector('button.ui-select')||sel},err=wrap.querySelector('.eq-del-move .field-error');if(sel)sel.addEventListener('change',function(){if(sel.value){sel.closest('.field').classList.remove('eq-invalid');selCtl().classList.remove('invalid');err.classList.remove('on');err.textContent=''}});
  wrap.querySelector('[data-del-form]').onsubmit=function(e){e.preventDefault();if(blocked)return;
    if(sel&&!sel.value){/* the site's required-field error: red border on the control, red line under it */sel.closest('.field').classList.add('eq-invalid');selCtl().classList.add('invalid');err.classList.add('on');err.textContent=localized('Choose where to move the frames.','請選擇車架要移到哪個分類。');selCtl().focus();return}
    var to=sel?sel.value:'',toName=to?en((db.categories.find(function(c){return c.id===to})||{}).name||to):'';wrap.remove();
    if(cat&&to)kids.forEach(function(f){f.categoryId=to});
    db[kind]=db[kind].filter(function(x){return x.id!==id});
    if(kind==='frames'){if(sizeChartAssignments[id]!==undefined){delete sizeChartAssignments[id];saveSizeChartAssignments()}var m=studio.assignments.length;studio.assignments=studio.assignments.filter(function(a){return a.frameId!==id});if(studio.assignments.length!==m)saveStudio()}
    save();closeDrawer();render();if(done)done();
    toast(to?localized(name+' deleted · '+n+' '+fr+' moved to '+toName,'已刪除 '+name+'，'+n+' 款車架已移到 '+toName):localized(name+' deleted','已刪除 '+name))};
  (sel?selCtl():wrap.querySelector(blocked?'[data-del-cancel].btn':'.ct-danger')).focus()}
;/* (2026-12-16, review Ease of use 3) a question before a change that touches many frames: same dialog as Delete, with a blue button */
function eqAsk(title,note,label,ok){if(document.querySelector('#eq-ask'))return;var back=document.activeElement,wrap=document.createElement('div');wrap.id='eq-ask';
  wrap.innerHTML='<div class="modal-backdrop eq-del-dlg"><section class="algo-dialog card" role="dialog" aria-modal="true" aria-labelledby="eq-ask-title"><div class="card-head"><h2 id="eq-ask-title">'+esc(title)+'</h2><button type="button" class="icon-btn" data-ask-cancel aria-label="'+localized('Close','關閉')+'">'+icon('close')+'</button></div><form class="card-body"><div class="form-grid"><p class="ct-confirm">'+esc(note)+'</p></div><div class="action-row" style="justify-content:flex-end;margin-top:24px"><button type="button" class="btn" data-ask-cancel>'+localized('Cancel','取消')+'</button><button class="btn primary" type="submit">'+esc(label)+'</button></div></form></section></div>';
  document.body.appendChild(wrap);var close=function(){wrap.remove();if(back&&back.isConnected)back.focus({preventScroll:true})};
  wrap.querySelectorAll('[data-ask-cancel]').forEach(function(b){b.onclick=close});wrap.querySelector('.modal-backdrop').addEventListener('mousedown',function(e){if(e.target.classList.contains('modal-backdrop'))close()});
  wrap.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}});
  wrap.querySelector('form').onsubmit=function(e){e.preventDefault();close();ok()};
  setTimeout(function(){var b=wrap.querySelector('[type=submit]');if(b)b.focus()})}
;/* toasts: the site's shared one (toast.js); it can end with the next step as a link (review Candace 1) */
function eqToast(msg,label,go){window.DcfToast.show($('#toast'),msg,label?{label:label,go:go}:null)}
/* (2026-12-16 review Candace 2) read-only facts in a preview panel: label left, value right */
function eqInfo(rows){return '<dl class="eq-info">'+rows.filter(Boolean).map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('')+'</dl>'}
(function(){var draw=drawFramePanel;drawFramePanel=function(){var v=draw.apply(this,arguments),f=db.frames.find(function(x){return x.id===detailId}),info=document.querySelector('#frame-panel-body .frame-summary > div:last-child');if(!f||!info)return v;
  info.querySelectorAll(':scope>h2,:scope>.sub').forEach(function(e){e.remove()});
  info.insertAdjacentHTML('afterbegin',eqInfo([[localized('Frame name','車架名稱'),f.name],[localized('Available sizes','可用尺寸'),f.availableSizes.join(' / ')],[localized('Model year','車款年份'),f.modelYear],[localized('Category','所屬分類'),catName(f.categoryId)+' · '+(f.isEbike?'E-bike':localized('Bicycle','一般車'))],[localized('Brand','品牌'),f.brandName],[localized('Series','系列'),f.familyName]]));return v}})();
toast=function(t){
  var done=auditDone?'. '+auditTakeDone():'';if(appLanguage!=='en')done=done.replace('. ','。');/* what this save solved in Audit Center */
  if(eqHook&&eqHook.added&&page==='frames'&&t===localized('Record added','已新增資料'))return eqHook.added(db.frames[db.frames.length-1].id,done);
  t+=done;
  if(eqHook&&eqHook.saved&&page==='frames'&&t===localized('Changes saved','已儲存變更')+done&&eqHook.saved(t))return;
  eqToast(t)};
/* (2026-12-21 review Ease of use 8) the App visibility filter also has Ready / Not ready: geometry, size chart and algorithm all
   there, the same check as the panel's "Ready for the App" (window.__eqReady, set on our side) */
var frameReadySel={};function eqReadyOn(){return Object.keys(frameReadySel).some(function(v){return frameReadySel[v]===false})}
(function(){var rd=function(x){var n=window.__eqReady?window.__eqReady(x.id):null;return n===null||n===0};
  var _m=frameHeadMatch;frameHeadMatch=function(x){if(!_m(x))return false;return frameReadySel[rd(x)?'ready':'notready']!==false};
  var _f=frameFiltersOn;frameFiltersOn=function(){return _f()||(page==='frames'&&eqReadyOn())};
  var _c=frameClearFilters;frameClearFilters=function(){frameReadySel={};return _c.apply(this,arguments)};
  var _o=openFramePop;openFramePop=function(k,btn){var r=_o(k,btn);if(k!=='vis'||page!=='frames'||!framePop||!framePop.el)return r;var base=frameBase(),el=framePop.el;
    el.insertAdjacentHTML('beforeend','<div class="frame-pop-sep" role="separator"></div>'+[['ready',localized('Ready','可以上架')],['notready',localized('Not ready','還不能上架')]].map(function(it){return '<label><input type="checkbox" data-ready-opt="'+it[0]+'" '+(frameReadySel[it[0]]!==false?'checked':'')+'>'+esc(it[1])+'<span class="audit-pop-count">'+base.filter(function(x){return (rd(x)?'ready':'notready')===it[0]}).length+'</span></label>'}).join(''));
    var b=btn.getBoundingClientRect(),h=el.offsetHeight;if(b.bottom+8+h>innerHeight-16&&b.top-h-8>0)el.style.top=(b.top-h-8)+'px';
    el.querySelectorAll('[data-ready-opt]').forEach(function(box){box.onchange=function(){frameReadySel[box.dataset.readyOpt]=box.checked;refreshRecords();frameResultLine();var head=document.querySelector('[data-frame-menu="vis"]');if(head)head.classList.toggle('on',frameHeadOn('vis')||eqReadyOn())}});
    return r}})();
/* (2026-12-18, review Candace 1) a first visit has no email set up, so the reminder in the bell can be seen */
if(!localStorage.getItem('fitting-audit-settings-v1'))auditSettings.emails='';
auditStart();
(function(){var r=render;render=function(){var v=r.apply(this,arguments);if(eqHook&&eqHook.alerts)eqHook.alerts();return v}})();
const focusAt=(f,size,name)=>(f.bikeGeometry||[]).find(g=>g.size===size)?.fields.find(v=>(auditKey(v.name)||v.name)===(auditKey(name)||name));
return {
  auditLeave(){auditLeave()},
  auditNext(id){const x=auditNextIssue();return x&&x.id!==id?x.id:''},
  /* Audit Center version B (audit-focus.js): every empty value behind a critical issue, in the order of "Fix now" */
  focusList(){const sevs=auditSevs;auditSevs={critical:true};const list=auditGroups(true).flatMap(g=>g.items).filter(x=>x.status==='open');auditSevs=sevs;const out=[],seen=new Set();
    for(const x of list){const o=auditObject(x),f=o.frame,one=auditSingle(x);if(!f||!(x.missing||one))continue;
      for(const m of geoMissing(f)){const k=f.id+'|'+m.size+'|'+(auditKey(m.name)||m.name);if(m.size!==o.size||seen.has(k)||one&&auditKey(m.name)!==auditKey(one[1]))continue;seen.add(k);
        const same=v=>(auditKey(v.name)||v.name)===(auditKey(m.name)||m.name),has=(f.bikeGeometry||[]).flatMap(g=>g.fields).find(v=>same(v)&&v.unit);
        out.push({id:f.id,name:f.name,year:f.modelYear,img:f.imageURL||'',size:m.size,field:m.name,unit:has?has.unit:(GEO_FIELDS.find(g=>same({name:g[0]}))||[])[1]||''})}}
    return out},
  focusOthers(q){const f=db.frames.find(x=>x.id===q.id);return f?f.availableSizes.map(size=>({size,value:focusAt(f,size,q.field)?.value??''})):[]},
  focusSave(q,value){const f=db.frames.find(x=>x.id===q.id);if(!f)return false;f.bikeGeometry=f.bikeGeometry||[];let g=f.bikeGeometry.find(x=>x.size===q.size);if(!g){g={size:q.size,fields:[]};f.bikeGeometry.push(g)}
    let v=focusAt(f,q.size,q.field);if(!v){v={name:q.field,value:'',unit:q.unit};
      /* in the same place as in the frame's other sizes */
      const like=f.bikeGeometry.find(x=>x!==g&&focusAt(f,x.size,q.field)),before=like?like.fields.slice(0,like.fields.indexOf(focusAt(f,like.size,q.field))).map(x=>x.name):[],i=g.fields.findLastIndex(x=>before.includes(x.name));g.fields.splice(like?i+1:g.fields.length,0,v)}
    v.value=String(value);const ok=save();auditTakeDone();return ok!==false},
  focusUndo(list){let n=0;for(const q of list){const f=db.frames.find(x=>x.id===q.id),v=f&&focusAt(f,q.size,q.field);if(v&&v.value===q.value){v.value='';n++}}if(n){save();auditTakeDone();render()}},
  auditOnly(s){auditSevs={critical:false,warning:false,info:false};auditSevs[s]=true;auditCats={'Geometry':true,'Catalog Sync':true}},
  toastLink(t,l,go){eqToast(t,l,go)},
  ask(t,n,l,ok){eqAsk(t,n,l,ok)},
  setVis(m){Object.keys(m).forEach(function(id){var f=db.frames.find(function(x){return x.id===id});if(f)f.appVisibility=m[id]});save();quietRefresh()},
  go(p){navigate(p)},
  show(p){if(p!==page||detailId)navigate(p);else render()},
  openFrame(id){if(typeof openFrame==='function')openFrame(id)},
  /* Audit issue -> the frame it is about, and for geometry the size and the field named in its message (reachMm) */
  issue(id){const x=auditIssues.find(y=>y.id===id);if(!x)return null;const o=auditObject(x);
    /* (2026-12-18, review Ease of use 12) Catalog Sync: on the website but not in Frame List = Add frame with its name and year;
       a size the website has = Edit frame at Available sizes; a new picture = Edit frame at Image */
    if(x.category==='Catalog Sync'&&!o.frame&&!o.kind){const p=x.object.split(' · ');return {add:{name:p[0],year:/^\\d{4}$/.test(p[1]||'')?p[1]:''}}}
    /* (2026-12-18, review Ease of use 13) a pedal or saddle issue opens that pedal or saddle */
    if(!o.frame)return (o.kind==='pedals'||o.kind==='saddles')&&o.acc?{item:{kind:o.kind,id:o.acc.id}}:null;
    if(x.category==='Catalog Sync'){const z=x.message.match(/官網有 (\\S+) 尺寸/);return {frame:o.frame.id,size:'',field:'',edit:true,addSize:z?z[1]:'',image:/圖片/.test(x.message)}}const m=x.category==='Geometry'&&o.size&&x.message.match(/\\b[a-z]+(?:[A-Z][a-z]+)+\\b/);
    /* several values missing in this size: the first empty one */
    if(x.missing){const v=geoMissing(o.frame).find(v=>v.size===o.size);return {frame:o.frame.id,size:o.size,field:v?v.name:'',critical:true}}
    return {frame:o.frame.id,size:o.size,field:m?m[0].replace(/Mm$|Deg$/,''):'',critical:x.severity==='critical'}},
  seenIssue(id){const x=auditIssues.find(y=>y.id===id);if(x&&x.isNew){x.isNew=false;saveAudit()}},
  noMatch(kind,attr){return eqNoMatch(kind,attr)},
  /* (2026-12-21 review Ease of use 6) a copy of the frame for the next model year: name, category, brand, series, sizes and
     geometry come along. It starts Hidden, without size chart or algorithm, so nothing reaches the App until it is checked */
  /* (2026-12-22 review Equipment 1) the list and its count show the copy right away; a search or filter that would hide it is cleared */
  dupFrame(id){const f=db.frames.find(x=>x.id===id);if(!f)return null;const y=Number(f.modelYear)+1;
    const same=db.frames.find(x=>x.name===f.name&&Number(x.modelYear)===y);if(same){openFrame(same.id);return {id:same.id,name:same.name,year:y,exists:true}}
    const n=Math.max(0,...db.frames.map(x=>parseInt(String(x.id).slice(3),10)||0))+1,c=JSON.parse(JSON.stringify(f));
    c.id='FR-'+String(n).padStart(3,'0');c.modelYear=y;c.appVisibility='hidden';db.frames.push(c);save();frameRelist(c.id);openFrame(c.id);return {id:c.id,name:c.name,year:y}},
  /* its panel is already open (the next issue is on the same frame): open it again, so there is an Edit to press */
  editFrame(id){if(framePanel&&detailId===id)closeDrawer();openFrame(id);const b=document.querySelector('#frame-panel-body .frame-panel-edit');if(b)b.click()},
  items(p){return JSON.parse(JSON.stringify(db[p]||[]))},
  toast(t){toast(t)},
  colFilterOn(k){return eqSelOn(k)},
  sliders(){return FRAME_SLIDERS},
  closePanel(){closeDrawer()},
  openItem(id){openItem(id)},
  deleteItem(kind,id,done){eqDeleteItem(kind,id,done)},
  preview(url,loading){previewImage(url,loading)},
  frameGeo(id){const f=db.frames.find(x=>x.id===id);return f?JSON.parse(JSON.stringify(f.bikeGeometry||[])):[]},
  geoMissing(id){const f=db.frames.find(x=>x.id===id);return f?geoMissing(f).length:0},
  setPendingGeo(p){__eqPendingGeo=p},
  /* Bike Geometry: does the draft (all sizes) differ from what is saved? */
  geoChanged(){if(!geoDraft||!detailId||!document.querySelector('#geometry-rows'))return false;try{captureGeo()}catch(e){}const f=db.frames.find(x=>x.id===detailId);if(!f)return false;
    const norm=list=>(list||[]).filter(g=>g.fields&&g.fields.length).map(g=>({size:g.size,fields:g.fields.map(v=>[String(v.name).trim(),String(v.value),String(v.unit).trim()])})).sort((a,b)=>a.size<b.size?-1:a.size>b.size?1:0);
    return JSON.stringify(norm(geoDraft))!==JSON.stringify(norm(f.bikeGeometry))},
  setLang(l){if(languageMeta[l]&&appLanguage!==l){appLanguage=l;render()}},
  page:()=>page,
  shared(){return {studio,sizeChartAssignments,sizeCharts,setMatrixAssignment,saveStudio,saveSizeChartAssignments}},
  reloadShared(){try{const s=JSON.parse(localStorage.getItem('algorithm-studio-v2'));if(s&&s.algorithms&&s.algorithms.length)studio=s}catch(e){}
    try{const a=JSON.parse(localStorage.getItem('size-chart-assignments-v1'));if(a)sizeChartAssignments=a}catch(e){}
    try{const c=JSON.parse(localStorage.getItem('size-recommendation-charts-v2'));if(Array.isArray(c)&&c.length)sizeCharts.splice(0,sizeCharts.length,...c)}catch(e){}},
  setHook(h){eqHook=h},
  rerender(){render()},
  readyFilterOn(){return eqReadyOn()},
  emailOn(){return !!String(auditSettings.emails||'').trim()},
  auditSettings(){editAuditSettings()},
  issueState(id){var x=auditIssues.find(function(y){return y.id===id});if(!x)return null;return {open:x.status==='open',name:auditLabel(x),when:x.closedAt?fmtDateTime(x.closedAt):''}},
  resolved(ts){return auditIssues.filter(function(x){return x.status==='closed'&&x.closedAt&&Date.parse(x.closedAt)>ts}).sort(function(a,b){return Date.parse(b.closedAt)-Date.parse(a.closedAt)}).map(function(x){var o=auditObject(x),r=o.frame||o.acc;return {id:x.id,name:auditLabel(x),cat:x.category,at:x.closedAt,href:r?'#'+o.kind+'/'+encodeURIComponent(r.id):''}})},
  audit(){const open=auditIssues.filter(x=>x.status==='open');return {critical:open.filter(x=>x.severity==='critical').length,warning:open.filter(x=>x.severity==='warning').length,lastScan:fmtDateTime(auditSettings.lastScan)}}
};`;
      // eslint-disable-next-line no-new-func
      api=new Function('document','window','localStorage','addEventListener','removeEventListener','self','globalThis',code)(doc,win,store,winAdd,window.removeEventListener.bind(window),win,win);
      try{eqHookInit&&eqHookInit()}catch(e){console.warn(e)}
      return api});
    return ready}

  let wasOnDcf=false,iss=null,issGo=()=>{},cardFrom='';/* iss: the Audit issue the frame panel was opened from */
  /* Our side: on a DCF route keep our header, hide our page body and show the DCF page under it */
  function sync(){
    const r=routeOf(),on=isDcf(r);
    document.body.classList.toggle('dcf-on',on);host.hidden=!on;
    if(!on){wasOnDcf=false;return}
    load().then(a=>{if(!isDcf(routeOf()))return;if(!wasOnDcf){a.reloadShared();wasOnDcf=true}a.setLang(lang(localStorage.getItem('fitting-ui-language')||'en'));
      const sub=location.hash.slice(1);
      /* after every hashchange listener: the DCF code's own one closes an open panel on any hash change */
      if(sub.startsWith('frames/')){cardFrom='link';if(a.page()!=='frames')a.show('frames');const id=decodeURIComponent(sub.slice(7));a.openFrame(id);setTimeout(()=>{if(routeOf()==='frames'&&!root.querySelector('#overlay .drawer'))a.openFrame(id)})}
      /* (2026-12-18, review Ease of use 11) links that open one pedal or saddle (#saddles/SD-001), or one Audit issue (#audit/AUD-011):
         an issue that is fixed by now says so, with when, instead of a link that seems broken */
      else if(/^(pedals|saddles)\/./.test(sub)){const k=r,id=decodeURIComponent(sub.slice(k.length+1));if(a.page()!==k)a.show(k);setTimeout(()=>{root.querySelector(`#records [data-row="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center'});a.openItem(id)},60)}
      else if(/^audit\/./.test(sub)){const id=decodeURIComponent(sub.slice(6)),st=a.issueState(id);history.replaceState(null,'','#audit');if(a.page()!=='audit')a.show('audit');
        setTimeout(()=>{if(st&&st.open){const row=root.querySelector(`tr[data-audit-row="${CSS.escape(id)}"] td`);if(row)row.click()}else if(st)a.toastLink(eqText(`${st.name} was already fixed on ${st.when}.`,`${st.name} 已在 ${st.when} 修好。`))},120)}
      else if(r==='frames'&&iss){if(iss.open)return;iss.open=true;/* after every hashchange listener has run: the DCF code's own one redraws the page and would close the form */
        setTimeout(()=>{if(!iss||routeOf()!=='frames')return;if(a.page()!=='frames')a.show('frames');iss.field||iss.edit?a.editFrame(iss.frame):a.openFrame(iss.frame);issGo()})}
      else{a.show(r);/* a reload, or the browser's back and forward, on an open frame card */
        const c=r==='frames'&&history.state&&history.state.frameCard;if(c)setTimeout(()=>{if(routeOf()==='frames'&&!root.querySelector('#overlay .drawer'))a.openFrame(c)})}})
  }
  const baseRender=render;
  /* design system header: DCF mark + wordmark with the product line under it (same as the DCF console) */
  const brandHtml='<span class="brand-mark"></span><span class="brand-text"><span class="brand-word"></span><span class="brand-sub">Fitting Console</span></span>';
  render=function(){baseRender.apply(this,arguments);const b=document.querySelector('#app .global-brand');if(b){b.innerHTML=brandHtml;b.setAttribute('role','img');b.setAttribute('aria-label','Dynamic Cycling Fit · Fitting Console')}sync()};
  addEventListener('hashchange',()=>{const r=routeOf();if(isDcf(r)&&typeof page!=='undefined'&&page!==r){page=r;render();return}sync()});/* render, not baseRender: a #frames/ID link also needs the bell and the profile menu */
  /* coming back from Equipment: re-read the equipment data the DCF pages may have changed */
  let wasDcf=false;
  addEventListener('hashchange',()=>{const on=isDcf(routeOf());if(wasDcf&&!on){try{const d=JSON.parse(localStorage.getItem('fitting-workspace-preview-v1'));if(d&&Array.isArray(d.frames))db=d}catch{}
    try{const s=JSON.parse(localStorage.getItem('algorithm-studio-v2'));if(s&&s.algorithms&&s.algorithms.length)studio=s}catch{}
    try{const a=JSON.parse(localStorage.getItem('size-chart-assignments-v1'));if(a)sizeChartAssignments=a}catch{}
    try{const c=JSON.parse(localStorage.getItem('size-recommendation-charts-v2'));if(Array.isArray(c)&&c.length)sizeCharts.splice(0,sizeCharts.length,...c)}catch{}
    render()}wasDcf=on});
  wasDcf=isDcf(routeOf());
  if(isDcf(routeOf())&&typeof page!=='undefined'&&page!==routeOf()){page=routeOf()}
  /* (2026-12-08) Header: a notification bell next to the profile (the old audit banner is gone), and the language picker
     moves into the profile menu. The numbers are the same as the DCF Audit Center. */
  const T=(en,tw,cn=tw)=>{const l=localStorage.getItem('fitting-ui-language')||'en';return l==='en'?en:l==='zh-CN'?cn:tw};
  const bellSvg='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  function headerMenus(){const actions=document.querySelector('#app .global-actions');if(!actions)return;
    /* profile menu with the language choices */
    const lp=actions.querySelector('.language-picker'),av=actions.querySelector(':scope>.avatar');
    let prof=actions.querySelector('.profile-menu');
    const ic=d=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const chev=ic('<path d="m9 6 6 6-6 6"/>'),back=ic('<path d="m15 6-6 6 6 6"/>');
    if(!prof){prof=document.createElement('details');prof.className='profile-menu header-menu';prof.innerHTML=`<summary class="avatar" aria-label="${T('Profile','個人設定','个人设置')}">BF</summary><div class="header-popover profile-popover"><div class="pm-view pm-main"><div class="pm-item pm-account"><span class="avatar pm-avatar" aria-hidden="true">BF</span><span><strong>Admin</strong><small>${T('Admin workspace','管理者工作區','管理者工作区')}</small></span></div><button type="button" class="pm-item" data-pm-lang>${ic('<path d="M4 5h8M8 3v2m2 0c-1 4-3.5 7-6 8.5M6 9c1 2 2.6 3.6 4.5 4.5"/><path d="m12 21 4.5-10L21 21m-7.5-3h6"/>')}<span>${T('Language','語言','语言')}</span><small class="pm-value"></small>${chev}</button><button type="button" class="pm-item" data-pm-scan>${ic('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>')}<span>${T('Scan & email settings','掃描與 Email 設定','扫描与 Email 设置')}</span></button><button type="button" class="pm-item" data-module-target="contract" hidden>${ic('<path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"/>')}<span>API</span></button></div><div class="pm-view pm-langs" hidden><button type="button" class="pm-item pm-back" data-pm-back>${back}<span>${T('Language','語言','语言')}</span></button><div class="profile-langs"></div></div></div>`;actions.append(prof)}
    if(av)av.remove();
    if(lp){prof.querySelector('.profile-langs').replaceChildren(...lp.querySelectorAll('[data-language]'));lp.remove()}
    const cur=localStorage.getItem('fitting-ui-language')||'en',curBtn=prof.querySelector(`.profile-langs [data-language="${cur}"]`);prof.querySelector('.pm-value').textContent=curBtn?curBtn.textContent.trim():'';
    prof.querySelectorAll('.profile-langs [data-language]').forEach(b=>b.classList.add('pm-item'));
    const show=v=>{prof.querySelector('.pm-main').hidden=v!=='main';prof.querySelector('.pm-langs').hidden=v!=='langs';(v==='langs'?prof.querySelector('.profile-langs .active')||prof.querySelector('.profile-langs button'):prof.querySelector('[data-pm-lang]'))?.focus()};
    prof.querySelector('[data-pm-lang]').onclick=()=>show('langs');prof.querySelector('[data-pm-back]').onclick=()=>show('main');
    prof.querySelector('[data-pm-scan]').onclick=()=>{prof.open=false;emailSetup()};
    /* (2026-12-29) the API row is hidden for now, not removed: take "hidden" off the button above to bring it back */
    prof.querySelector('[data-module-target="contract"]').onclick=()=>{prof.open=false;navigate('contract')};
    prof.ontoggle=()=>{if(!prof.open){prof.querySelector('.pm-main').hidden=false;prof.querySelector('.pm-langs').hidden=true}};
    /* notification bell */
    let bell=actions.querySelector('.notif-menu');if(!bell){bell=document.createElement('details');bell.className='notif-menu header-menu';actions.insertBefore(bell,prof)}
    const a=api?api.audit():null,crit=a?a.critical:0,warn=a?a.warning:0,n=crit||warn;
    const label=n?T(`Notifications: ${crit} critical, ${warn} warnings`,`通知：${crit} 個重大問題、${warn} 個警告`,`通知：${crit} 个重大问题、${warn} 个警告`):T('Notifications','通知','通知');
    /* (2026-12-18, review Candace 1) no email set up yet: the first row of the bell menu says so until it is */
    const off=emailOff(),emailRow=off?`<div class="notif-email"><strong>${T('Email notifications are off','Email 通知未開啟','Email 通知未开启')}</strong><button type="button" class="btn small" data-email-setup>${T('Set up email','設定 Email','设置 Email')}</button></div>`:'';
    /* (2026-12-18, review Ease of use 11) what was fixed since the bell was last opened, so nobody fixes it twice. Seen once, gone */
    const seen=Number(localStorage.getItem(BELL_SEEN)||0)||(localStorage.setItem(BELL_SEEN,String(Date.now())),Date.now()),fixed=api&&api.resolved?api.resolved(seen).slice(0,5):[];
    const fixedHtml=fixed.length?`<div class="header-popover-label">${T('Resolved since your last visit','上次來之後修好的','上次来之后修好的')}</div>${fixed.map(x=>`<button type="button" class="notif-row notif-fixed" data-fixed-href="${esc(x.href)}"><span class="notif-fixed-mark">${icon('check',16)}</span><span><strong>${esc(x.name)}</strong><small>${esc(x.cat)} · ${ago(x.at)}</small></span></button>`).join('')}`:'';
    const open=bell.open;bell.innerHTML=`<summary class="notif-btn" aria-label="${label}">${bellSvg}${n?`<span class="notif-badge ${crit?'critical':'warning'}">${n>99?'99+':n}</span>`:''}</summary><div class="header-popover notif-popover">${emailRow}<div class="header-popover-label">Audit Center</div>${a?`<div class="notif-row"><span class="notif-dot critical"></span><strong>${T(`${crit} critical`,`${crit} 個重大問題`,`${crit} 个重大问题`)}</strong></div><div class="notif-row"><span class="notif-dot warning"></span><span>${T(`${warn} warnings`,`${warn} 個警告`,`${warn} 个警告`)}</span></div><p class="notif-meta">${T('Latest full scan','最近完整掃描','最近完整扫描')}: ${esc(a.lastScan)}</p>`:`<p class="notif-meta">${T('Loading…','載入中…','加载中…')}</p>`}${fixedHtml}<button type="button" class="btn small notif-go">${T('View Audit Center','查看 Audit Center','查看 Audit Center')} →</button></div>`;bell.open=open;
    bell.querySelectorAll('[data-fixed-href]').forEach(b=>b.onclick=()=>{bell.open=false;if(b.dataset.fixedHref)location.hash=b.dataset.fixedHref});
    bell.querySelector('.notif-go').onclick=()=>{bell.open=false;document.querySelector('[data-module-target="audit"]')?.click()};
    bell.querySelector('[data-email-setup]')?.addEventListener('click',()=>{bell.open=false;emailSetup()});
    bell.ontoggle=()=>{if(!bell.open&&fixed.length){localStorage.setItem(BELL_SEEN,String(Date.now()));headerMenus()}emailNudge(actions,bell)};emailNudge(actions,bell)}
  /* (2026-12-18, review Candace 1) on arrival, a small box under the bell. × closes it for this visit, "Don't remind me" for good;
     the row in the bell menu stays either way. Both go once an email address is saved. */
  const BELL_SEEN='fitting-bell-seen';
  const ago=t=>{const m=Math.round((Date.now()-Date.parse(t))/60000);return m<1?T('just now','剛剛','刚刚'):m<60?T(`${m} min ago`,`${m} 分鐘前`,`${m} 分钟前`):m<1440?T(`${Math.round(m/60)} h ago`,`${Math.round(m/60)} 小時前`,`${Math.round(m/60)} 小时前`):T(`${Math.round(m/1440)} d ago`,`${Math.round(m/1440)} 天前`,`${Math.round(m/1440)} 天前`)};
  const NUDGE_OFF='fitting-email-nudge-off',NUDGE_CLOSED='fitting-email-nudge-closed';
  const emailOff=()=>!!(api&&api.emailOn&&!api.emailOn());
  const emailSetup=()=>{document.querySelector('.email-nudge')?.remove();load().then(a=>{if(routeOf()!=='audit')document.querySelector('[data-module-target="audit"]')?.click();
    let n=0;const go=()=>{if(routeOf()!=='audit'||host.hidden||!root.querySelector('.audit-page')){if(n++<60)setTimeout(go,50);return}a.auditSettings()};setTimeout(go,50)})};
  /* (2026-12-21 review Ease of use 1) the box goes back into the bell (same row there) once the user starts working: scrolling,
     or opening a panel or a dialog, so it never covers a panel's Edit. Closed like the × does, for this visit */
  const nudgeAway=()=>{const box=document.querySelector('.email-nudge');if(!box)return;sessionStorage.setItem(NUDGE_CLOSED,'1');box.remove()};
  addEventListener('scroll',nudgeAway,true);root.addEventListener('scroll',nudgeAway,true);
  new MutationObserver(()=>{if(document.querySelector('.email-nudge')&&(root.querySelector('.drawer,.modal-backdrop')||document.querySelector('.modal-backdrop')))nudgeAway()}).observe(root,{childList:true,subtree:true});
  /* (2026-12-21 review Equipment 1) opening a frame panel scrolls the page so the panel has room. When that leaves the page tabs
     half under the header, a strip of the blue underline shows below the logo: finish the scroll so the tabs are fully hidden,
     or fully shown when most of them still is. Only right after a panel opens, never while the user scrolls */
  let tabFixUntil=0,tabFixT=0;
  new MutationObserver(()=>{const d=root.querySelector('.drawer');if(d&&!d.__tabFix){d.__tabFix=1;tabFixUntil=Date.now()+2000}}).observe(root,{childList:true,subtree:true});
  addEventListener('scroll',()=>{if(Date.now()>tabFixUntil)return;clearTimeout(tabFixT);tabFixT=setTimeout(()=>{
    const bar=root.querySelector('.page-tab')?.parentElement,head=document.querySelector('#app .global-header');if(!bar||!head)return;
    const b=bar.getBoundingClientRect(),h=head.getBoundingClientRect().bottom;if(!(b.top<h&&b.bottom>h))return;
    tabFixUntil=0;const shown=b.bottom-h,hidden=h-b.top;scrollBy({top:shown<=hidden?shown:-hidden})},150)},{passive:true});
  function emailNudge(actions,bell){let box=document.querySelector('.email-nudge');
    const on=emailOff()&&!bell.open&&!localStorage.getItem(NUDGE_OFF)&&!sessionStorage.getItem(NUDGE_CLOSED)&&!document.querySelector('.modal-backdrop');
    if(!on){box&&box.remove();return}
    if(!box){box=document.createElement('div');box.className='header-popover email-nudge';box.setAttribute('role','dialog');box.setAttribute('aria-label',T('Email notifications are off','Email 通知未開啟','Email 通知未开启'));
      box.innerHTML=`<div class="email-nudge-head"><strong>${T('Email notifications are off','Email 通知未開啟','Email 通知未开启')}</strong><button type="button" class="icon-btn" data-nudge-close aria-label="${T('Close','關閉','关闭')}">${icon('close',16)}</button></div><div class="email-nudge-actions"><button type="button" class="btn small primary" data-email-setup>${T('Set up email','設定 Email','设置 Email')}</button><button type="button" class="btn small" data-nudge-off>${T("Don't remind me",'不要再提醒','不要再提醒')}</button></div>`;
      box.querySelector('[data-nudge-close]').onclick=()=>{sessionStorage.setItem(NUDGE_CLOSED,'1');box.remove()};
      box.querySelector('[data-nudge-off]').onclick=()=>{localStorage.setItem(NUDGE_OFF,'1');box.remove()};
      box.querySelector('[data-email-setup]').onclick=emailSetup}
    if(box.parentNode!==actions)actions.append(box);
    box.style.right=Math.max(0,actions.getBoundingClientRect().right-bell.getBoundingClientRect().right)+'px'}
  /* (2026-12-16 meeting 8) critical issues show on every page as a red count on the Audit Center tab. Only for critical; none = neither shows. */
  function critAlert(){const frame=document.querySelector('#app .app-frame'),head=frame&&frame.querySelector('.global-header');if(!head)return;
    let n=0;if(api)n=api.audit().critical;else try{n=(JSON.parse(localStorage.getItem('fitting-audit-lab-v1'))||[]).filter(x=>x.status==='open'&&x.severity==='critical'&&x.category!=='Algorithm'&&x.category!=='API Output').length}catch{}
    const tab=head.querySelector('[data-module-target="audit"]');let c=tab&&tab.querySelector('.nav-crit');
    if(tab&&!n)c&&c.remove();else if(tab){if(!c){c=document.createElement('span');c.className='page-tab-count nav-crit';tab.append(c)}c.textContent=n;c.setAttribute('aria-label',T(`${n} critical`,`${n} 個重大問題`,`${n} 个重大问题`));c.dataset.rfTip=T(`${n} critical ${n===1?'issue':'issues'} may affect fitting results.`,`${n} 個重大問題可能影響 Fitting 結果。`,`${n} 个重大问题可能影响 Fitting 结果。`)}
    /* (2026-12-21 review Candace 2) no red notice above the page title: the count on the tab says it, and hovering it explains */
    document.querySelector('.site-alert')?.remove();
    if(api&&window.auditFocus)window.auditFocus.sync(api)}/* version B, only with ?audit=b */
  const menuRender=render;render=function(){menuRender.apply(this,arguments);headerMenus();critAlert()};
  root.addEventListener('submit',e=>{if(e.target.id==='audit-settings-form')setTimeout(headerMenus)});
  /* leaving Audit Center: rows shown as Resolved are no longer kept in the list */
  let wasAudit=routeOf()==='audit';addEventListener('hashchange',()=>{const on=routeOf()==='audit';if(wasAudit&&!on&&api)api.auditLeave();wasAudit=on;critAlert()});
  document.addEventListener('click',e=>{document.querySelectorAll('#app details.header-menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('#app details.header-menu[open]').forEach(d=>{d.open=false;d.querySelector('summary')?.focus()})});
  document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.header-menu')&&d.open)document.querySelectorAll('#app details.header-menu[open]').forEach(o=>{if(o!==d)o.open=false})},true);
  /* Equipment pages: same header layout as Rules Library / API — page title "Bike Catalog" (was Equipment, 2026-12-16 meeting 2) + its description first, tabs below.
     The per-tab title (Frame List, Pedal List…) is dropped; the description stays. */
  const eqHead=()=>{const content=root.querySelector('.content'),tabs=content&&content.querySelector(':scope>nav.page-tabs'),head=content&&content.querySelector(':scope>.page-head');if(!tabs||!head)return;
    if(tabs.compareDocumentPosition(head)&Node.DOCUMENT_POSITION_FOLLOWING)tabs.before(head);
    head.classList.add('eq-head');const h=head.querySelector('h1');const v=(localStorage.getItem('fitting-ui-language')||'en')==='en'?'Bike Catalog':'車款目錄';if(h&&h.textContent!==v)h.textContent=v};
  new MutationObserver(eqHead).observe(root,{childList:true,subtree:true});
  /* the Equipment pages' own copy of assignments / algorithms / charts (Rules Library edits the same objects) */
  const D0={studio:{assignments:[],algorithms:[]},sizeChartAssignments:{},sizeCharts:[],setMatrixAssignment(){},saveStudio(){},saveSizeChartAssignments(){}};
  const D=()=>api&&api.shared?api.shared():D0;
  /* Frame list: the Type pill repeats the Bicycle / E-bike group, so it gives way to two columns —
     the assigned Size chart and Frame Configuration algorithm(s). Header labels line up with the first row's cells. */
  const eqText=(en,zh)=>(localStorage.getItem('fitting-ui-language')||'en')==='en'?en:zh;
  const eqEsc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const eqChart=id=>{try{const cid=D().sizeChartAssignments[id];const c=cid&&D().sizeCharts.find(x=>x.id===cid);return c?c.name:''}catch{return ''}};
  const eqAlgos=id=>{try{return D().studio.assignments.filter(x=>x.frameId===id&&x.type==='config').map(x=>D().studio.algorithms.find(a=>a.id===x.algorithmId)?.name).filter(Boolean)}catch{return []}};
  /* each cell is a select: changing it updates the assignment right here (Algorithm: the chosen one becomes the frame's default) */
  const eqOpt=(v,label,cur)=>`<option value="${eqEsc(v)}"${String(v)===String(cur||'')?' selected':''}>${eqEsc(label)}</option>`;
  const eqChartOpts=(id,f)=>{const up=f&&!gaOwn('chart',id)?gaUp('chart',f):null,cur=up?'__inherit':D().sizeChartAssignments[id]||'',pub=D().sizeCharts.filter(c=>c.status==='published'),extra=cur&&!pub.some(c=>c.id===cur)?D().sizeCharts.filter(c=>c.id===cur):[];const up2=f&&gaUp('chart',f);return {cur,html:eqOpt('',eqText('Not assigned','尚未指派'),cur)+gaInheritOpt('chart',up2)+[...pub,...extra].map(c=>eqOpt(c.id,c.name,cur)).join('')+(up2?'</optgroup>':'')}};
  const eqAlgoOpts=(id,f)=>{const list=D().studio.assignments.filter(x=>x.frameId===id&&x.type==='config'),up=f&&!gaOwn('algo',id)?gaUp('algo',f):null,cur=up?'__inherit':(list.find(x=>x.isDefault)||list[0])?.algorithmId||'',avail=D().studio.algorithms.filter(a=>a.type==='config'&&a.versions.some(v=>v.status==='published'));const up2=f&&gaUp('algo',f);return {cur,html:eqOpt('',eqText('Not assigned','尚未指派'),cur)+gaInheritOpt('algo',up2)+avail.map(a=>eqOpt(a.id,a.name,cur)).join('')+(up2?'</optgroup>':'')}};
  /* Parent rows (Year > Brand > Bicycle/E-bike > Category) also take a Size chart and Algorithm.
     A parent value applies to every frame below it; the nearest parent wins; a frame's own choice wins over any parent.
     The effective value is written onto each frame, so the fitting logic keeps reading the per-frame assignment. */
  const GA_KEY='frame-group-assign-v1',gaBlank=()=>({chart:{},algo:{},own:{chart:[],algo:[]}});
  let GA;const gaLoad=()=>{try{GA=Object.assign(gaBlank(),JSON.parse(localStorage.getItem(GA_KEY)||'{}'))}catch{GA=gaBlank()}};gaLoad();
  addEventListener('group-assign-changed',gaLoad);/* rules-versions.js moved the parent rows to a newly published chart */
  const gaSave=()=>localStorage.setItem(GA_KEY,JSON.stringify(GA));
  const gaFrames=()=>{try{return api&&api.items?api.items('frames'):[]}catch{return []}};
  const gaPath=f=>[String(f.modelYear),f.brandName,f.isEbike?'E-bike':'Bicycle',f.categoryId];
  const gaKey=(f,d)=>gaPath(f).slice(0,d).join('/');
  const gaUp=(k,f,below=5)=>{for(let d=below-1;d>=1;d--){const key=gaKey(f,d),v=GA[k][key];if(v)return {v,key}}return null};
  const gaOwn=(k,id)=>GA.own[k].includes(id);
  const gaName=(k,v)=>k==='chart'?(D().sizeCharts.find(c=>c.id===v)||{}).name||v:(D().studio.algorithms.find(a=>a.id===v)||{}).name||v;
  const eqSetChart=(id,v)=>{if((D().sizeChartAssignments[id]||'')!==v)D().sizeChartAssignments[id]=v};
  const eqSetAlgo=(id,v)=>{const list=D().studio.assignments.filter(x=>x.frameId===id&&x.type==='config');
    /* the chosen algorithm becomes the frame's default; others assigned earlier stay assigned */
    if(v&&!list.some(x=>x.algorithmId===v))D().setMatrixAssignment(id,v,true);
    if(!v)for(const x of [...list])D().setMatrixAssignment(id,x.algorithmId,false);
    else for(const x of D().studio.assignments)if(x.frameId===id&&x.type==='config')x.isDefault=x.algorithmId===v};
  const gaInheriting=(k,frames)=>new Set(frames.filter(f=>!gaOwn(k,f.id)&&gaUp(k,f)).map(f=>f.id));
  const gaApply=(k,frames,was)=>{for(const f of frames){if(gaOwn(k,f.id))continue;const up=gaUp(k,f),v=up?up.v:(was&&was.has(f.id)?'':null);if(v===null)continue;k==='chart'?eqSetChart(f.id,v):eqSetAlgo(f.id,v)}
    k==='chart'?D().saveSizeChartAssignments():D().saveStudio()};
  /* (2026-12-16, review Ease of use 3) a parent row changes many frames at once: say how many first, then offer Undo.
     Frames with their own choice, or under a lower group that has one, are not touched. */
  const gaVal=(k,id)=>{if(k==='chart')return D().sizeChartAssignments[id]||'';const l=D().studio.assignments.filter(x=>x.frameId===id&&x.type==='config');return (l.find(x=>x.isDefault)||l[0]||{}).algorithmId||''};
  const gaWhere=key=>key.split('/').map(p=>{const f=gaFrames().find(x=>x.categoryId===p),c=f&&api.items('categories').find(x=>x.id===p);return c?eqText(c.name.replace(/\s+[\u3400-\u9fff].*$/,''),c.name):p}).join(' / ');
  const gaChange=(k,key,v,done)=>{const fr=gaFrames(),was=gaInheriting(k,fr),old=GA[k][key]||'',put=x=>{if(x)GA[k][key]=x;else delete GA[k][key]};if(v===old)return;
    const under=fr.filter(f=>[1,2,3,4].some(d=>gaKey(f,d)===key)),lv=key.split('/').length;
    put(v);const next=new Map();for(const f of under){if(gaOwn(k,f.id))continue;const up=gaUp(k,f);if(up?up.key.split('/').length<=lv:was.has(f.id))next.set(f.id,up?up.v:'')}put(old);
    const hit=[...next].filter(([id,x])=>gaVal(k,id)!==x),to=[...next.values()][0]||v,nm=to&&gaName(k,to),where=gaWhere(key),fs=n=>n+(n===1?' frame':' frames'),
      n=to?next.size:hit.length,other=to?hit.filter(([id])=>gaVal(k,id)).length:0,kept=under.length-next.size,en=k==='chart'?'chart':'algorithm',zh=k==='chart'?'尺寸表':'Algorithm';
    const run=()=>{const before=hit.map(([id,x])=>({id,x,v:gaVal(k,id),list:k==='algo'?D().studio.assignments.filter(a=>a.frameId===id&&a.type==='config').map(a=>({...a})):null}));
      put(v);gaSave();gaApply(k,fr,was);done();
      const undo=()=>{put(old);gaSave();for(const b of before){if(gaOwn(k,b.id)||gaVal(k,b.id)!==b.x)continue;
          if(k==='chart')eqSetChart(b.id,b.v);else D().studio.assignments=[...D().studio.assignments.filter(a=>!(a.frameId===b.id&&a.type==='config')),...b.list]}
        k==='chart'?D().saveSizeChartAssignments():D().saveStudio();done();api.toastLink(eqText('Change undone.','已復原。'))};
      api.toastLink(to?eqText(`${nm} assigned to ${n?fs(n)+' in ':''}${where}.`,`已將 ${nm} 指派給 ${where}${n?` 的 ${n} 台車架`:''}。`):eqText(`${k==='chart'?'Size chart':'Algorithm'} removed from ${n?fs(n)+' in ':''}${where}.`,`已移除 ${where}${n?` ${n} 台車架`:''}的${zh}。`),eqText('Undo','復原'),undo)};
    if(!hit.length){run();return}
    const note=[to?(other?eqText(`${fs(other)} currently use${other===1?'s':''} another ${en}.`,`其中 ${other} 台目前使用其他${zh}。`):eqText(`None of them uses another ${en}.`,`這些車架目前都沒有使用其他${zh}。`)):eqText(`${n===1?'It':'They'} will show as Not assigned.`,'這些車架會變成尚未指派。'),
      kept?eqText(`${fs(kept)} with ${kept===1?'its':'their'} own ${en} will not change.`,`另外 ${kept} 台有自己的${zh}，不會變更。`):''].filter(Boolean).join(eqText(' ',''));
    api.ask(to?eqText(`Assign ${nm} to ${fs(n)} in ${where}?`,`將 ${nm} 指派給 ${where} 的 ${n} 台車架？`):eqText(`Remove the ${k==='chart'?'size chart':'algorithm'} from ${fs(n)} in ${where}?`,`移除 ${where} ${n} 台車架的${zh}？`),note,to?eqText('Assign','指派'):eqText('Remove','移除'),run)};
  const gaInheritOpt=(k,up)=>up?`<optgroup label="${eqEsc(eqText('Inherited from parent','沿用上層'))}">${eqOpt('__inherit',gaName(k,up.v),'__inherit')}</optgroup><optgroup label="${eqEsc(eqText('Set for this frame','此車架自訂'))}">`:'';
  const gaGroupOpts=(k,f,depth)=>{const key=gaKey(f,depth),cur=GA[k][key]||'',up=gaUp(k,f,depth),
      first=up?`<optgroup label="${eqEsc(eqText('Inherited from parent','沿用上層'))}">${eqOpt('',gaName(k,up.v),cur)}</optgroup><optgroup label="${eqEsc(eqText('Set for this group','此層自訂'))}">`:eqOpt('',eqText('Not assigned','尚未指派'),cur),
      list=k==='chart'?D().sizeCharts.filter(c=>c.status==='published').map(c=>eqOpt(c.id,c.name,cur)).join(''):D().studio.algorithms.filter(a=>a.type==='config'&&a.versions.some(v=>v.status==='published')).map(a=>eqOpt(a.id,a.name,cur)).join('');
    return {key,unset:!up&&!cur,html:first+list+(up?'</optgroup>':'')}};
  /* search bar and column header stay pinned under the site header while the list scrolls */
  const eqStick=()=>{const fc=routeOf()==='frames'&&root.querySelector('#records')?.closest('.card');if(fc&&!fc.classList.contains('eq-stick'))fc.classList.add('eq-stick');/* the Frames list pins its search bar and header the same way */
    const card=fc,tb=card&&card.querySelector(':scope>.toolbar');if(!tb)return;const gh=document.querySelector('.global-header'),h=gh&&getComputedStyle(gh).position==='sticky'?Math.round(gh.getBoundingClientRect().height):0,t=Math.round(tb.getBoundingClientRect().height);
    if(card.style.getPropertyValue('--eq-top')!==h+'px')card.style.setProperty('--eq-top',h+'px');if(card.style.getPropertyValue('--eq-tb')!==t+'px')card.style.setProperty('--eq-tb',t+'px');tb.classList.toggle('eq-stuck',card.getBoundingClientRect().top<h+16)};
  new MutationObserver(eqStick).observe(root,{childList:true,subtree:true});
  /* (2026-12-21 demo check) Edit frame: the geometry table's size names stay in view under the search bar while the panel scrolls,
     so a value it jumps to (Go to next) shows which size it is. The table scrolls sideways, so sticky can't do it. */
  const geoHead=()=>{const db=root.querySelector('#edit-form')?.closest('.drawer-body');if(!db)return;
    const run=db.__geoHead||(db.__geoHead=()=>{const wrap=db.querySelector('#edit-form .eq-geo-table-wrap'),head=wrap&&wrap.querySelector('thead');if(!head)return;
      const find=db.querySelector('.eq-geo-find'),top=find&&!find.hidden?find.getBoundingClientRect().bottom:db.getBoundingClientRect().top,w=wrap.getBoundingClientRect(),
        d=Math.round(Math.max(0,Math.min(top-w.top,w.height-head.getBoundingClientRect().height))),v=d?`translateY(${d}px)`:'';
      head.querySelectorAll('th').forEach(th=>{if(th.style.transform!==v)th.style.transform=v})});
    if(!db.__geoHeadOn){db.__geoHeadOn=1;db.addEventListener('scroll',run,{passive:true})}run()};
  new MutationObserver(geoHead).observe(root,{childList:true,subtree:true});addEventListener('resize',eqStick);addEventListener('scroll',eqStick,{passive:true});
  root.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-eq-audit-clear]'))root.querySelector('[data-audit-clear]')?.click()});
  /* (2026-12-16, review Candace 1) after a frame is added or gets a size chart, the toast leads to the next step */
  const frameOf=id=>gaFrames().find(f=>f.id===id);
  /* (2026-12-28, client review 2) size chart, algorithm and App visibility are changed in the frame's card, so these open the card */
  const toCard=(id,sel)=>{if(routeOf()!=='frames')location.hash='#frames';let n=0;(function step(){const here=routeOf()==='frames'&&api.page()==='frames',el=here&&cardId()===id&&root.querySelector('.eq-ready '+sel);
    if(!el){if(here&&cardId()!==id&&n%10===0)api.openFrame(id);if(++n<60)setTimeout(step,50);return}
    el.scrollIntoView({block:'nearest'});el.tagName==='INPUT'?el.focus():el.click()})()};
  const cardId=()=>(root.querySelector('.frame-panel:not(.item-panel) .drawer-head .badge-label')?.textContent||'').trim();
  const toChart=id=>toCard(id,'.eq-chart .ui-select');
  window.DcfAssignChart=toChart;/* Workspace: the chosen frame has no size chart (contract.js) */
  /* Workspace starts empty with this frame chosen: results of another frame are not kept */
  const toWorkspace=id=>{W.input.frameId=id;W.suggest=W.bodyRun=W.snapshot=null;navigate('workspace')};
  const frameAdded=(id,done='')=>{const f=frameOf(id);if(!f)return;
    /* a new frame follows the size chart and algorithm already chosen for its year, brand, type or category */
    gaApply('chart',[f]);gaApply('algo',[f]);eqCols();
    const t=eqText(`${f.name} added${done}.`,`已新增 ${f.name}${done}。`);
    /* (2026-12-18, review Ease of use 2) the next step follows what is missing: geometry first, then the size chart */
    api.geoMissing&&api.geoMissing(id)?api.toastLink(t,eqText('Add geometry','新增 Geometry'),()=>needGo.geo(id)):eqChart(id)?api.toastLink(t):api.toastLink(t,eqText('Assign a size chart','指派尺寸表'),()=>toChart(id))};
  const chartToast=id=>{const f=frameOf(id),c=eqChart(id);if(!f)return;
    c?api.toastLink(eqText(`${c} assigned to ${f.name}.`,`已將 ${c} 指派給 ${f.name}。`),eqText('Test in Workspace','到 Workspace 測試'),()=>toWorkspace(id)):api.toastLink(eqText(`Size chart removed from ${f.name}.`,`已移除 ${f.name} 的尺寸表。`))};
  eqHookInit=()=>api.setHook({alerts:()=>{headerMenus();critAlert()},saved:t=>issSaved(t),added:frameAdded});if(api)eqHookInit();
  const gaGroupHtml=(f,depth)=>{const key=gaKey(f,depth),cell=k=>{const cur=GA[k][key]||'',up=gaUp(k,f,depth),
      first=up?`<optgroup label="${eqEsc(eqText('Inherited from parent','沿用上層'))}">${eqOpt('',gaName(k,up.v),cur)}</optgroup><optgroup label="${eqEsc(eqText('Set for this group','此層自訂'))}">`:eqOpt('',eqText('Not assigned','尚未指派'),cur),
      list=k==='chart'?D().sizeCharts.filter(c=>c.status==='published').map(c=>eqOpt(c.id,c.name,cur)).join(''):D().studio.algorithms.filter(a=>a.type==='config'&&a.versions.some(v=>v.status==='published')).map(a=>eqOpt(a.id,a.name,cur)).join('');
      return `<span class="eq-col eq-${k==='chart'?'chart':'algo'}"><select class="${!up&&!cur?'eq-unset':''}" data-ga-${k}="${eqEsc(key)}" aria-label="${eqEsc(eqText(k==='chart'?'Size chart for every frame in this group':'Algorithm for every frame in this group',k==='chart'?'套用到此層全部車架的尺寸表':'套用到此層全部車架的 Algorithm'))}">${first}${list}${up?'</optgroup>':''}</select></span>`};
    return `<span class="eq-gcols">${cell('chart')}${cell('algo')}</span>`};
  const eqCols=()=>{if(routeOf()!=='frames')return;const tree=root.querySelector('#records .frame-catalog-tree');if(!tree)return;
    const fr=gaFrames(),byId=Object.fromEntries(fr.map(f=>[f.id,f]));
    tree.querySelectorAll('.frame-tree-leaf').forEach(leaf=>{const id=leaf.dataset.row;let ch,al;try{ch=eqChartOpts(id,byId[id]);al=eqAlgoOpts(id,byId[id])}catch{return}const key=ch.html+'|'+al.html;
      if(leaf.dataset.eq===key&&leaf.querySelector(':scope>.eq-cols'))return;leaf.dataset.eq=key;leaf.querySelector(':scope>.eq-cols')?.remove();
      const pill=leaf.querySelector(':scope>.pill');const html=`<span class="eq-cols"><span class="eq-col eq-chart"><select class="${ch.cur===''?'eq-unset':''}" data-eq-chart="${eqEsc(id)}" aria-label="${eqEsc(eqText('Size chart','尺寸表'))}">${ch.html}</select></span><span class="eq-col eq-algo"><select class="${al.cur===''?'eq-unset':''}" data-eq-algo="${eqEsc(id)}" aria-label="${eqEsc(eqText('Algorithm','Algorithm'))}">${al.html}</select></span></span>`;
      if(pill)pill.insertAdjacentHTML('afterend',html);else leaf.insertAdjacentHTML('beforeend',html)});
    tree.querySelectorAll('.frame-tree-group>summary').forEach(sm=>{const g=sm.parentElement,lv=+(/level-(\d)/.exec(g.className)||[])[1],leaf=g.querySelector('.frame-tree-leaf'),f=leaf&&byId[leaf.dataset.row];if(!f||isNaN(lv))return;
      let html;try{html=gaGroupHtml(f,lv+1)}catch{return}if(sm.dataset.eq===html&&sm.querySelector(':scope>.eq-gcols'))return;sm.dataset.eq=html;sm.querySelector(':scope>.eq-gcols')?.remove();sm.insertAdjacentHTML('beforeend',html)});
    const head=root.querySelector('#records>.frame-thead');if(!head)return;
    if(!head.querySelector('.eq-th'))head.insertAdjacentHTML('beforeend',`<span class="eq-th" data-eq-col="name"></span><span class="eq-th" data-eq-col="chart"></span><span class="eq-th" data-eq-col="algo"></span>`);
    const set=(n,v)=>{if(n.textContent!==v)n.textContent=v};set(head.querySelector('[data-eq-col=name]'),eqText('Frame','車架'));
    /* Size chart / Algorithm headers are filter buttons (same as App visibility) */
    for(const [k,t] of [['chart',eqText('Size chart','尺寸表')],['algo','Algorithm']]){const th=head.querySelector(`[data-eq-col=${k}]`);let b=th.querySelector('[data-frame-menu]');
      if(!b){th.innerHTML=`<button type="button" class="audit-hf" data-frame-menu="${k}" aria-haspopup="true" aria-expanded="false"><span class="eq-hf-t"></span> ${api&&api.sliders?api.sliders():''}</button>`;b=th.querySelector('[data-frame-menu]')}
      set(b.querySelector('.eq-hf-t'),t);b.setAttribute('aria-label',eqText('Filter by '+t,'篩選'+t));const on=!!(api&&api.colFilterOn&&api.colFilterOn(k));if(b.classList.contains('on')!==on)b.classList.toggle('on',on)}
    requestAnimationFrame(()=>{const first=[...tree.querySelectorAll('.frame-tree-leaf')].find(l=>l.offsetParent),hr=head.getBoundingClientRect();
      /* even spacing: Frame name → Size chart → Algorithm start the same distance apart, leaving 240px for the last select + 24px */
      /* Size chart and Algorithm are always the same width: 240px, or 160px when the list is narrow (side panel open) */
      if(!root.querySelector('#records')||!head.isConnected)return;/* left Frames before this frame ran */
      {const rec=root.querySelector('#records'),cw=rec.clientWidth<1000?'160px':'240px';if(rec.style.getPropertyValue('--eq-w')!==cw)rec.style.setProperty('--eq-w',cw);
        /* (2026-12-15, review Candace 2) 1280 with the panel open: every column stays. Checkbox, photo and name keep their place,
           Size chart and Algorithm slide sideways under them (eqSide). Phone width only: the photo hides. */
        const W=rec.clientWidth,tight=W<560;if(rec.classList.contains('eq-tight')!==tight)rec.classList.toggle('eq-tight',tight);eqSide(rec,W<760,W)}
      /* (2026-12-14) group rows: the number of visible frames is kept as data-n, so the narrow list can show "● 2"
         with "2 visible" in the hover tooltip instead of hiding it */
      tree.querySelectorAll('.frame-tree-group>summary>.vis-state').forEach(v=>{const t=v.textContent.trim(),n=(t.match(/\d+/)||[''])[0];if(v.dataset.n!==n)v.dataset.n=n;const tip=root.querySelector('#records.eq-tight')?t:'';if((v.dataset.rfTip||'')!==tip){if(tip)v.dataset.rfTip=tip;else delete v.dataset.rfTip}});
      /* names and the grey line stay on one line; the full text shows in the site's dark tooltip when cut off
         (review-fixes.js). No title attribute: it would add the browser's own tooltip on top (design-system/rules.md) */
      tree.querySelectorAll('.frame-tree-leaf .frame-tree-copy>[title]').forEach(el=>el.removeAttribute('title'));
      const box=first&&first.querySelector('.eq-cols'),copy=first&&first.querySelector('.frame-tree-copy');
      if(box&&copy){const n=Math.round(box.getBoundingClientRect().left-copy.getBoundingClientRect().left),F=box.getBoundingClientRect().width,pv=Math.max(16,Math.round((F-264-n)/2)),rec=root.querySelector('#records');
        if(rec.style.getPropertyValue('--eq-p')!==pv+'px'){rec.style.setProperty('--eq-p',pv+'px');rec.style.setProperty('--eq-n',n+'px')}}
      const lc=first&&first.querySelector('.eq-chart select'),la=first&&first.querySelector('.eq-algo select');
      if(lc&&la)tree.querySelectorAll('.frame-tree-group>summary>.eq-gcols').forEach(gc=>{const sr=gc.parentElement.getBoundingClientRect(),sl=sr.left-eqSx,sh=sr.height;
        [[gc.querySelector('.eq-chart'),lc],[gc.querySelector('.eq-algo'),la]].forEach(([c,ref])=>{if(!c)return;const r=ref.getBoundingClientRect(),x=Math.round(r.left-sl)+'px',w=Math.round(r.width)+'px',y=Math.round((sh-r.height)/2)+'px';/* whole pixels: a half-pixel top blurs the text */if(c.style.left!==x)c.style.left=x;if(c.style.width!==w)c.style.width=w;if(c.style.top!==y)c.style.top=y})});
      for(const k of ['name','chart','algo']){const th=head.querySelector(`[data-eq-col=${k}]`),cell=first&&first.querySelector(k==='name'?(root.querySelector('#records:is(.eq-tight,.eq-side)')?'.frame-tree-copy':'.thumb'):'.eq-'+k);th.hidden=!cell;if(cell){const v=Math.round(cell.getBoundingClientRect().left-hr.left+(k==='name'?0:eqSx))+'px';if(th.style.left!==v){th.style.left=v;th.style.setProperty('--eq-l',v)}}}})};
  /* the sliding part of the Frames list: scrollbar under the list, edge shadow, trackpad / shift+wheel */
  let eqSx=0;
  const eqSide=(rec,on,W)=>{let bar=rec.querySelector(':scope>.eq-hbar');if(rec.classList.contains('eq-side')!==on)rec.classList.toggle('eq-side',on);
    if(!on){if(bar)bar.remove();if(eqSx){eqSx=0;rec.style.setProperty('--eq-sx','0px')}return}
    const ph=W<560,nw=ph?120:Math.max(120,Math.min(180,W-472)),leaf=rec.querySelector('.frame-tree-leaf'),x=(leaf?parseFloat(getComputedStyle(leaf).paddingLeft)||24:24)+(ph?80:216)+nw;if(rec.style.getPropertyValue('--eq-x')!==x+'px'){rec.style.setProperty('--eq-x',x+'px');rec.style.setProperty('--eq-nw',nw+'px')}
    if(!bar){bar=document.createElement('div');bar.className='eq-hbar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<div></div>';rec.append(bar);if(eqSx)bar.scrollLeft=eqSx;bar.addEventListener('scroll',()=>eqSlide(rec,bar))}
    const iw='392px';if(bar.firstElementChild.style.width!==iw)bar.firstElementChild.style.width=iw;eqSlide(rec,bar)};
  const eqSlide=(rec,bar)=>{const v=Math.round(bar.scrollLeft);eqSx=v;if(rec.style.getPropertyValue('--eq-sx')!==v+'px')rec.style.setProperty('--eq-sx',v+'px');rec.classList.toggle('eq-slid',v>0)};
  root.addEventListener('wheel',e=>{const bar=e.target.closest&&e.target.closest('#records')?.querySelector(':scope>.eq-hbar');if(!bar)return;
    const dx=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.shiftKey?e.deltaY:0;if(!dx)return;e.preventDefault();bar.scrollLeft+=dx},{passive:false});
  /* a select reached with Tab slides into view */
  root.addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest('.eq-side .eq-col, .eq-side>.frame-thead .eq-th'),bar=c&&c.closest('#records').querySelector(':scope>.eq-hbar');if(!bar)return;
    const b=c.getBoundingClientRect(),w=bar.getBoundingClientRect();if(b.right>w.right-8)bar.scrollLeft+=b.right-w.right+24;else if(b.left<w.left+8)bar.scrollLeft-=w.left-b.left+24});
  new MutationObserver(eqCols).observe(root,{childList:true,subtree:true});
  /* (2026-12-18, review Ease of use 4) frame panel: one list at the top says what the frame still needs before the App can use it —
     Geometry, Size chart, Algorithm, App visibility — each with its state; a row that is not done goes to the place that fixes it.
     (2026-12-22 review Equipment 3) App visibility is a choice, not a to-do: Hidden is not counted, so the panel and the list agree.
     The green Ready shows when the other three are done. (It replaces the two yellow tags under the sizes.) */
  const frameNeeds=id=>{const f=frameOf(id);if(!f)return null;const g=api&&api.geoMissing?api.geoMissing(id):0,c=eqChart(id),a=eqAlgos(id)[0]||'';
    return [{k:'geo',label:eqText('Geometry','Geometry'),done:!g,state:g?eqText(`${g} ${g===1?'value':'values'} missing`,`還缺 ${g} 格`):eqText('Done','完成')},
      {k:'chart',label:eqText('Size chart','尺寸表'),done:!!c,state:c||eqText('Missing','未指派')},
      {k:'algo',label:'Algorithm',done:!!a,state:a||eqText('Missing','未指派')},
      {k:'vis',label:eqText('App visibility','App 顯示'),done:f.appVisibility==='visible',state:f.appVisibility==='visible'?eqText('Visible','顯示中'):eqText('Hidden','隱藏')}]};
  const needGo={geo:id=>{/* the panel is open: its Edit button sits in the header by now */const e=root.querySelector('.frame-panel:not(.item-panel) .eq-head-acts>.btn');e?e.click():api.editFrame(id);let n=0;const go=()=>{const b=root.querySelector('.drawer-foot .eq-geo-left [data-gm]');if(!b){if(n++<40)setTimeout(go,50);return}b.click()};setTimeout(go,80)},
    chart:id=>toChart(id),algo:id=>toCard(id,'.eq-algo .ui-select'),vis:id=>toCard(id,'[data-card-vis]')};
  const missTags=()=>{const p=root.querySelector('.frame-panel:not(.item-panel)'),body=p&&p.querySelector('#frame-panel-body'),id=p&&p.querySelector('.drawer-head .badge-label')?.textContent.trim();if(!body||!id||!gaFrames().some(f=>f.id===id))return;
    p.querySelector('.frame-summary .eq-miss')?.remove();
    const list=frameNeeds(id);if(!list)return;const left=list.filter(x=>x.k!=='vis'&&!x.done).length,fr=frameOf(id),opt={chart:eqChartOpts(id,fr),algo:eqAlgoOpts(id,fr)},key=id+JSON.stringify([list,opt]);let box=body.querySelector(':scope>.eq-ready');const place=b=>{const sum=body.querySelector(':scope>.frame-summary');sum?(b.previousElementSibling!==sum&&sum.after(b)):(b.parentNode!==body&&body.prepend(b))};if(box&&box.dataset.k===key){place(box);return}
    if(!box){box=document.createElement('section');box.className='eq-ready'}place(box);const af=root.activeElement,had=af&&box.contains(af)?(af.matches('[data-card-vis]')?'[data-card-vis]':af.closest('.eq-chart')?'.eq-chart .ui-select':af.closest('.eq-algo')?'.eq-algo .ui-select':''):'';box.dataset.k=key;
    const ok='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
    box.innerHTML=`<div class="eq-ready-head"><strong>${eqText('Ready for the App','可以在 App 使用')}</strong>${left?`<span class="pill amber">${eqText(`${left} to do`,`還有 ${left} 項`)}</span>`:`<span class="pill green">${eqText('Ready','可以上架')}</span>`}</div><ul>${list.map(x=>{const mark=`<span class="eq-ready-mark">${x.done?ok:''}</span><span>${eqEsc(x.label)}</span>`,li=t=>`<li class="${x.done?'done':x.k==='vis'?'off':'todo'}">${t}</li>`;
      if(x.k==='chart'||x.k==='algo')return li(`<div class="eq-ready-row">${mark}<span class="eq-cols"><span class="eq-col eq-${x.k}"><select class="${opt[x.k].cur===''?'eq-unset':''}" data-eq-${x.k}="${eqEsc(id)}" aria-label="${eqEsc(x.label)}">${opt[x.k].html}</select></span></span></div>`);
      if(x.k==='vis')return li(`<label class="eq-ready-row">${mark}<span class="eq-ready-state">${eqEsc(x.state)}</span><input type="checkbox" class="vis-box" data-card-vis="${eqEsc(id)}"${x.done?' checked':''} aria-label="${eqEsc(eqText(`Show ${fr.name} in the App`,`在 App 顯示 ${fr.name}`))}"></label>`);
      return li(x.done?`<span class="eq-ready-row">${mark}<span class="eq-ready-state">${eqEsc(x.state)}</span></span>`:`<button type="button" class="eq-ready-row" data-need="${x.k}">${mark}<span class="eq-ready-state">${eqEsc(x.state)}</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg></button>`)}).join('')}</ul>`;
    if(had)box.querySelector(had)?.focus({preventScroll:true});
    box.querySelectorAll('[data-need]').forEach(b=>b.onclick=()=>needGo[b.dataset.need](id))};
  /* (2026-12-18, review Ease of use 7) Workspace step 3 names what the frame lacks and links here: the same places as the panel's list */
  window.DcfOpenFrame=id=>{location.hash='#frames/'+encodeURIComponent(id)};
  window.DcfFrameNeed=(id,k)=>{if(routeOf()!=='frames')location.hash='#frames';load().then(a=>setTimeout(()=>{if(k==='geo'){a.openFrame(id);setTimeout(()=>needGo.geo(id),300)}else if(needGo[k])needGo[k](id)},300))};
  new MutationObserver(missTags).observe(root,{childList:true,subtree:true});
  /* (2026-12-21 review Ease of use 8) each frame in the list says whether it can go to the App: "Ready", or how many of geometry,
     size chart and algorithm are still to do. Same check as the panel's "Ready for the App" (App visibility not counted) */
  window.__eqReady=id=>{const l=frameNeeds(id);return l?l.filter(x=>x.k!=='vis'&&!x.done).length:null};
  const readyTags=()=>{if(routeOf()!=='frames'||!api)return;
    const head=root.querySelector('[data-frame-menu="vis"]');if(head&&api.readyFilterOn()&&!head.classList.contains('on'))head.classList.add('on');
    root.querySelectorAll('#records .frame-tree-leaf').forEach(leaf=>{const vis=leaf.querySelector('.frame-tree-copy .vis-state');if(!vis)return;const n=window.__eqReady(leaf.dataset.row);if(n===null)return;
      const txt=n?eqText(`${n} to do`,`還有 ${n} 項`):eqText('Ready','可以上架'),k=(n?'todo':'ok')+txt;let t=leaf.querySelector('.eq-ready-mini');if(t&&t.dataset.k===k)return;
      if(!t){t=document.createElement('span');t.className='eq-ready-mini';vis.after(t)}t.dataset.k=k;t.innerHTML=` · <b class="${n?'todo':'ok'}">${eqEsc(txt)}</b>`;
      /* the sizes give way first when the row is narrow, the ID stays whole */
      const id=eqEsc(leaf.dataset.row),rest=t.nextSibling;if(rest&&rest.nodeType===3){const z=rest.textContent.split(leaf.dataset.row+' · ')[1]||'';rest.remove();t.insertAdjacentHTML('afterend',`<span class="eq-leaf-id"> · ${id}</span><span class="eq-leaf-sizes"> · ${eqEsc(z)}</span>`);t.parentElement.classList.add('eq-leaf-meta')}})};
  new MutationObserver(readyTags).observe(root,{childList:true,subtree:true});
  /* (2026-12-18, review Ease of use 5) showing a frame in the App while it still lacks geometry, a size chart or an algorithm asks first:
     App users could pick it and get no result. Cancel leaves it Hidden. */
  const needList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+eqText(' and ','和')+a[a.length-1];
  root.addEventListener('change',e=>{const b=e.target;if(!b.matches||!b.matches('[data-toggle-visibility]')||!b.checked||routeOf()!=='frames'||b.dataset.eqAsked)return;
    const id=b.dataset.toggleVisibility;if(!askShow(id,()=>{
      const x=root.querySelector(`[data-toggle-visibility="${CSS.escape(id)}"]`);if(!x)return;x.checked=true;x.dataset.eqAsked='1';x.dispatchEvent(new Event('change',{bubbles:true}));delete x.dataset.eqAsked}))return;
    e.stopImmediatePropagation();b.checked=false},true);
  const askShow=(id,go)=>{const f=frameOf(id),need=frameNeeds(id);if(!f||!need)return false;
    const miss=need.filter(x=>x.k!=='vis'&&!x.done).map(x=>({geo:eqText('geometry','Geometry'),chart:eqText('a size chart','尺寸表'),algo:eqText('an algorithm','Algorithm')})[x.k]);if(!miss.length)return false;
    api.ask(eqText(`Show ${f.name} in the App?`,`要在 App 顯示 ${f.name} 嗎？`),eqText(`${f.name} is missing ${needList(miss)}. App users can choose it but won't get a result.`,`${f.name} 還缺${needList(miss)}。App 使用者可以選到這台車，但算不出結果。`),eqText('Show in App','在 App 顯示'),go);return true};
  /* the card's own App visibility box: the list may be filtered, so it does not go through the list's box */
  root.addEventListener('change',e=>{const b=e.target;if(!b.matches||!b.matches('[data-card-vis]'))return;const id=b.dataset.cardVis,on=b.checked,f=frameOf(id);if(!f)return;
    const go=()=>{api.setVis({[id]:on?'visible':'hidden'});missTags();api.toastLink(on?eqText(`${f.name} is now visible in the App`,`${f.name} 已在 App 顯示`):eqText(`${f.name} is now hidden in the App`,`${f.name} 已從 App 隱藏`))};
    if(on&&askShow(id,go)){b.checked=false;return}go()});
  /* (2026-12-18, review Ease of use 6) a year, brand or type checkbox changes many frames at once: say how many first, and offer Undo */
  root.addEventListener('change',e=>{const b=e.target;if(!b.matches||!b.matches('[data-batch-ids]')||routeOf()!=='frames'||b.dataset.eqAsked)return;
    const on=b.checked,next=on?'visible':'hidden',fs=b.dataset.batchIds.split(',').map(frameOf).filter(Boolean),ch=fs.filter(f=>f.appVisibility!==next);if(!ch.length)return;
    e.stopImmediatePropagation();b.checked=!on;const n=ch.length,w=n===1?eqText('frame','台車架'):eqText('frames','台車架'),
      inc=on?ch.filter(f=>(frameNeeds(f.id)||[]).some(x=>x.k!=='vis'&&!x.done)).length:0,before={};ch.forEach(f=>before[f.id]=f.appVisibility);
    const note=on?(inc?eqText(`${inc} of them ${inc===1?'is':'are'} missing geometry, a size chart or an algorithm. App users can choose them but won't get a result.`,`其中 ${inc} 台還缺 Geometry、尺寸表或 Algorithm，App 使用者選到也算不出結果。`):eqText(`App users will be able to choose ${n===1?'it':'them'}.`,`App 使用者就能選到${n===1?'這台車':'這些車'}。`)):eqText(`App users won't be able to choose ${n===1?'it':'them'}.`,`App 使用者就選不到${n===1?'這台車':'這些車'}。`);
    api.ask(on?eqText(`Show ${n} ${w} in the App?`,`要在 App 顯示 ${n} ${w}嗎？`):eqText(`Hide ${n} ${w} from the App?`,`要從 App 隱藏 ${n} ${w}嗎？`),note,on?eqText('Show in App','在 App 顯示'):eqText('Hide from App','從 App 隱藏'),()=>{
      const x=root.querySelector(`[data-batch-ids="${CSS.escape(b.dataset.batchIds)}"]`)||b;x.checked=on;x.dataset.eqAsked='1';x.dispatchEvent(new Event('change',{bubbles:true}));delete x.dataset.eqAsked;
      api.toastLink(on?eqText(`${n} ${w} in ${b.dataset.batchLabel} are now visible in the App.`,`${b.dataset.batchLabel} 的 ${n} 台車架已在 App 顯示。`):eqText(`${n} ${w} in ${b.dataset.batchLabel} are now hidden in the App.`,`${b.dataset.batchLabel} 的 ${n} 台車架已從 App 隱藏。`),eqText('Undo','復原'),()=>{api.setVis(before);api.toastLink(eqText('Change undone.','已復原。'))})})},true);
  addEventListener('resize',()=>eqCols());
  /* the list also changes width without a window resize (the side panel opening / closing): re-measure the columns then */
  let eqRO=null,eqROel=null;new MutationObserver(()=>{const rec=root.querySelector('#records');if(rec===eqROel)return;eqRO&&eqRO.disconnect();eqROel=rec;if(!rec)return;
    let w=0;eqRO=new ResizeObserver(en=>{const nw=Math.round(en[0].contentRect.width);if(nw!==w){w=nw;eqCols()}});eqRO.observe(rec)}).observe(root,{childList:true,subtree:true});
  /* the selects sit inside a clickable frame row: keep their clicks from opening the frame */
  root.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('.eq-cols'))e.stopPropagation();if(e.target.closest('.eq-gcols')){e.stopPropagation();if(e.target.closest('select'))e.preventDefault()}});
  root.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('.eq-gcols')&&(e.key===' '||e.key==='Enter'))e.stopPropagation()},true);
  root.addEventListener('change',e=>{const el=e.target;if(!el.matches)return;
    const leafK=el.matches('[data-eq-chart]')?'chart':el.matches('[data-eq-algo]')?'algo':null;
    if(leafK){const id=leafK==='chart'?el.dataset.eqChart:el.dataset.eqAlgo,own=GA.own[leafK].filter(x=>x!==id);
      /* "Inherited" hands the frame back to its parent; any other choice is the frame's own and wins over the parent */
      if(el.value==='__inherit'){GA.own[leafK]=own;gaSave();gaApply(leafK,gaFrames().filter(f=>f.id===id))}
      else{GA.own[leafK]=[...own,id];gaSave();leafK==='chart'?(eqSetChart(id,el.value),D().saveSizeChartAssignments()):(eqSetAlgo(id,el.value),D().saveStudio())}
      eqCols();if(leafK==='chart')chartToast(id)}
    const gk=el.matches('[data-ga-chart]')?'chart':el.matches('[data-ga-algo]')?'algo':null;
    if(gk){const key=gk==='chart'?el.dataset.gaChart:el.dataset.gaAlgo,v=el.value;
      /* the row keeps showing the saved value until the change is confirmed (an event that does not bubble only refreshes the button) */
      el.value=GA[gk][key]||'';el.dispatchEvent(new Event('change'));
      gaChange(gk,key,v,()=>eqCols())}});
  /* Pedals / Saddles: same row layout as Frames — visibility checkbox, then the name (no photo: the back end has no pictures for them, PM 2026-12-14) (brand + model)
     with "● Visible · ID (· year)" underneath. The ID / Brand / Type / Year columns fold into that block. */
  const eqItems=()=>{const r=routeOf();if(r!=='pedals'&&r!=='saddles')return;const table=root.querySelector('#records table');if(!table)return;
    table.classList.add('eq-flat','eq-nothumb');const list=(api&&api.items)?api.items(r):[];
    const hr=table.tHead&&table.tHead.rows[0];if(hr&&!hr.dataset.eq){hr.dataset.eq='1';[...hr.cells].slice(1).forEach(c=>c.remove());hr.insertAdjacentHTML('beforeend',`<th class="eq-name-th"></th>`)}
    const nameTh=hr&&hr.querySelector('.eq-name-th');if(nameTh){const v=r==='pedals'?eqText('Pedal','踏板'):eqText('Saddle','坐墊');if(nameTh.textContent!==v)nameTh.textContent=v}
    [...(table.tBodies[0]?.rows||[])].forEach(row=>{if(row.dataset.eq||!row.dataset.row)return;row.dataset.eq='1';const id=row.dataset.row,cells=[...row.cells],item=list.find(x=>x.id===id)||{};
      const state=row.querySelector('.vis-state'),brand=cells[2]?.textContent.trim()||item.brand||'',type=cells[3]?.textContent.trim()||item.type||'',year=r==='saddles'?(cells[4]?.textContent.trim()||item.modelYear||''):'';
      cells.slice(1).forEach(c=>c.remove());
      row.insertAdjacentHTML('beforeend',`<td class="eq-copy-cell"><div class="frame-tree-copy"><strong class="product-title">${eqEsc(brand)} ${eqEsc(type)}</strong><span>${state?state.outerHTML:''} · ${eqEsc(id)}${year?' · '+eqEsc(year):''}</span></div></td>`)})};
  new MutationObserver(eqItems).observe(root,{childList:true,subtree:true});
  /* Pedals / Saddles: the row being edited is marked on the whole row (like a frame row), not on the checkbox cell */
  /* the open item is marked in the list: table rows (Pedals / Saddles) and category cards */
  const itemSel=()=>{const t=root.querySelector('#records table.eq-flat');if(!t)return;const b=root.querySelector('.drawer-head .badge-label'),id=b?b.textContent.trim():'';
    [...t.querySelectorAll('tbody tr[data-row]')].forEach(tr=>{const on=!!id&&tr.dataset.row===id;if(tr.classList.contains('eq-sel')!==on)tr.classList.toggle('eq-sel',on)})};
  new MutationObserver(itemSel).observe(root,{childList:true,subtree:true});
  /* row click / Enter on a pedal or saddle opens the preview instead of the edit panel (the checkbox keeps its own job) */
  const itemRow=e=>{const r=routeOf();if(!['pedals','saddles','categories'].includes(r)||!api||!api.openItem||!e.target.closest)return null;if(e.target.closest('input,label,button,a,select,.vis-row'))return null;return e.target.closest('#records table.eq-flat tbody tr[data-row]')};
  root.addEventListener('click',e=>{const tr=itemRow(e);if(!tr)return;e.preventDefault();e.stopImmediatePropagation();api.openItem(tr.dataset.row)},true);
  root.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const tr=itemRow(e);if(!tr)return;e.preventDefault();e.stopImmediatePropagation();api.openItem(tr.dataset.row)},true);
  /* Equipment toolbars: Year before Category. App visibility is filtered from the list header only, like Size chart and
     Algorithm (2026-12-15, review Equipment 2: the toolbar's "All visibility" select did the same job twice) */
  /* (2026-12-21 demo check) categories have no brand: their search box says what it searches. Set on the DCF word-list's own copy of the
     placeholder too, so its next pass keeps it */
  const catSearch=()=>{if(routeOf()!=='categories')return;const i=root.querySelector('.toolbar .search input, .toolbar input[type=search]');if(!i)return;
    const t=eqText('Search category name or ID…','搜尋分類名稱或 ID…');if(i.__source_placeholder!==t){i.__source_placeholder=t;i.setAttribute('placeholder',t)}};
  new MutationObserver(catSearch).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['placeholder']});
  const eqToolbar=()=>{if(routeOf()!=='frames')return;const tb=root.querySelector('.toolbar');if(!tb)return;
    const year=tb.querySelector('#year-filter')?.closest('.ui-select-wrap'),cat=tb.querySelector('#cat-filter')?.closest('.ui-select-wrap');
    if(year&&cat&&(year.compareDocumentPosition(cat)&Node.DOCUMENT_POSITION_PRECEDING))cat.before(year)};
  new MutationObserver(eqToolbar).observe(root,{childList:true,subtree:true});
  /* (2026-12-15) Equipment has no Export: the manager's toolbar still draws the button, so it is taken out on every page */
  const noExport=()=>root.querySelectorAll('[data-action="export"]').forEach(b=>b.remove());
  new MutationObserver(noExport).observe(root,{childList:true,subtree:true});
  /* Bike Geometry: user-facing wording only (the demo / pending-confirmation notes for the team are hidden in dcf-shadow.css) */
  const geoText=()=>{const rows=root.querySelector('#geometry-rows');if(!rows)return;
    const p=rows.querySelector('.empty>p'),t=eqText('Add fields such as Stack and Reach for this size.','為這個尺寸新增 Stack、Reach 等欄位。');if(p&&p.textContent!==t)p.textContent=t;
    /* button labels: "Add field" / "Save" (the card is already titled Bike Geometry) */
    const lab=(b,t)=>{if(!b)return;const n=[...b.childNodes].filter(x=>x.nodeType===3&&x.textContent.trim());if(n.length===1&&n[0].textContent!==t)n[0].textContent=t};
    lab(root.querySelector('#add-geometry'),eqText('Add field','新增欄位'));lab(root.querySelector('#geometry-form .geometry-actions button[type=submit]'),eqText('Save','儲存'));
    geoSaveState();
    rows.querySelectorAll('[data-geo-unit]').forEach(i=>{const v=eqText('e.g. mm','例如 mm');if(i.placeholder!==v)i.placeholder=v})};
  /* Save is enabled only when the geometry differs from what is saved; "Unsaved changes" shows only then */
  let geoBusy=false;
  function geoSaveState(){const btn=root.querySelector('#geometry-form .geometry-actions button[type=submit]'),st=root.querySelector('#geometry-status');if(!btn||!api||!api.geoChanged||geoBusy)return;
    geoBusy=true;let ch=false;try{ch=api.geoChanged()}catch(e){}geoBusy=false;
    if(btn.disabled!==!ch)btn.disabled=!ch;
    if(st){const t=eqText('Unsaved changes','有尚未儲存的變更');if(ch&&st.textContent!==t)st.textContent=t;if(st.classList.contains('eq-hide')!==!ch)st.classList.toggle('eq-hide',!ch)}}
  ['input','change'].forEach(t=>root.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('#geometry-form'))setTimeout(geoSaveState)}));
  root.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#geometry-form,.geo-sizes'))setTimeout(geoSaveState)});
  new MutationObserver(geoText).observe(root,{childList:true,subtree:true});
  /* Frame form: the "E-bike" checkbox becomes a "Bike type" select (Bike / E-bike) above Available sizes.
     The checkbox stays in the form (hidden) so saving works as before; the select just sets it. */
  const bikeType=()=>{const cb=root.querySelector('form [name=isEbike][type=checkbox]');if(!cb)return;const lab=cb.closest('label'),sizes=cb.form&&cb.form.querySelector('.size-field');
    if(!sizes||cb.form.querySelector('.eq-biketype'))return;lab.classList.add('eq-hide-ebike');
    const seg=(v,t)=>`<button type="button" data-eq-ebike="${v}" class="${(v==='ebike')===cb.checked?'active':''}" aria-pressed="${(v==='ebike')===cb.checked}">${t}</button>`;
    sizes.insertAdjacentHTML('beforebegin',`<div class="field eq-biketype"><span class="field-label">${eqText('Bike type','車種')}<span class="required-mark" aria-hidden="true">*</span></span><div class="seg39" role="group" aria-label="${eqText('Bike type','車種')}">${seg('bike',eqText('Bicycle','一般車'))}${seg('ebike','E-bike')}</div></div>`)};
  new MutationObserver(bikeType).observe(root,{childList:true,subtree:true});
  /* (2026-12-18, review Ease of use 1) Brand and Series are chosen from the ones already in the catalog, which fills in their ID;
     "New brand" / "New series" shows a name field and makes the ID from it. A typed name that already exists (Giant = GIANT)
     uses the existing one, so the list never gets a second copy. */
  const bsId=v=>String(v||'').trim().toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'');
  const bsNorm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const brandSeries=()=>{const f=root.querySelector('form#edit-form');if(!f||routeOf()!=='frames'||f.querySelector('.eq-bs'))return;
    const el=n=>f.querySelector(`[name=${n}]`),bid=el('brandId'),bname=el('brandName'),sid=el('familyId'),sname=el('familyName');if(!bid||!bname||!sid||!sname)return;
    const frames=gaFrames(),brands=[],series=b=>{const m=new Map();frames.filter(x=>x.brandId===b).forEach(x=>{if(x.familyId&&!m.has(x.familyId))m.set(x.familyId,x.familyName||x.familyId)});const l=[...m].sort((a,b)=>a[1].localeCompare(b[1]));/* two series with one name (demo Trinity / TRINITY-PRO) show their ID */return l.map(([v,t])=>[v,l.filter(x=>x[1]===t).length>1?`${t} · ${v}`:t,t])};
    {const m=new Map();frames.forEach(x=>{if(x.brandId&&!m.has(x.brandId))m.set(x.brandId,x.brandName||x.brandId)});brands.push(...[...m].sort((a,b)=>a[1].localeCompare(b[1])))}
    [bid,sid].forEach(i=>{i.closest('label').classList.add('eq-hide-ebike');i.required=false});
    const nameLab=i=>i.closest('label'),mk=(k,label)=>{const l=document.createElement('label');l.className='field eq-bs';l.innerHTML=`<span class="field-label">${label}<span class="required-mark" aria-hidden="true">*</span></span><select data-eq-bs="${k}" aria-label="${label}" required></select>`;return l};
    const bl=mk('brand',eqText('Brand','品牌')),sl=mk('series',eqText('Series','系列')),bs=bl.querySelector('select'),ss=sl.querySelector('select');
    nameLab(bname).before(bl);nameLab(sname).before(sl);
    nameLab(bname).querySelector('.field-label').firstChild.textContent=eqText('New brand name','新品牌名稱');
    nameLab(sname).querySelector('.field-label').firstChild.textContent=eqText('New series name','新系列名稱');
    const NEW='__new',opts=(list,ph,nw,cur)=>`<option value="">${eqEsc(ph)}</option>`+list.map(([v,t])=>eqOpt(v,t,cur)).join('')+eqOpt(NEW,nw,cur);
    const showName=(sel,inp)=>{const on=sel.value===NEW;nameLab(inp).classList.toggle('eq-hide-ebike',!on);inp.required=on};
    const drawSeries=cur=>{const b=bs.value===NEW?'':bs.value,list=b?series(b):[];ss.innerHTML=opts(list,eqText('Choose a series','選擇系列'),eqText('New series','新增系列'),cur!=null?cur:(bs.value===NEW?NEW:''));
      ss.disabled=!bs.value;ss.dispatchEvent(new Event('change',{bubbles:true}))};
    const curB=bid.value?(brands.some(b=>b[0]===bid.value)?bid.value:NEW):'',curS=sid.value?(series(bid.value).some(x=>x[0]===sid.value)?sid.value:NEW):'';
    bs.innerHTML=opts(brands,eqText('Choose a brand','選擇品牌'),eqText('New brand','新增品牌'),curB);
    const setB=()=>{if(bs.value===NEW){if(!bname.value||brands.some(b=>b[1]===bname.value)){bname.value='';bid.value=''}}else if(bs.value){bid.value=bs.value;bname.value=(brands.find(b=>b[0]===bs.value)||[])[1]||''}else{bid.value='';bname.value=''}showName(bs,bname)};
    const setS=()=>{if(ss.value===NEW){if(!sname.value||series(bid.value).some(x=>x[2]===sname.value)){sname.value='';sid.value=''}}else if(ss.value){sid.value=ss.value;sname.value=(series(bid.value).find(x=>x[0]===ss.value)||[])[2]||''}else{sid.value='';sname.value=''}showName(ss,sname)};
    bs.addEventListener('change',()=>{setB();drawSeries()});
    ss.addEventListener('change',setS);
    /* a typed new name: the ID follows it; a name that is already in the list picks that one instead */
    bname.addEventListener('input',()=>{bid.value=bsId(bname.value)});
    sname.addEventListener('input',()=>{sid.value=bsId(sname.value)});
    bname.addEventListener('change',()=>{const hit=brands.find(b=>bsNorm(b[1])===bsNorm(bname.value)||b[0]===bsId(bname.value));if(hit){bs.value=hit[0];bs.dispatchEvent(new Event('change',{bubbles:true}))}});
    sname.addEventListener('change',()=>{const hit=series(bid.value).find(x=>bsNorm(x[2])===bsNorm(sname.value)||x[0]===bsId(sname.value));if(hit){ss.value=hit[0];ss.dispatchEvent(new Event('change',{bubbles:true}))}});
    showName(bs,bname);drawSeries(curS);showName(ss,sname);};
  new MutationObserver(brandSeries).observe(root,{childList:true,subtree:true});
  /* Available sizes is a multi-select: plain checkboxes (site checkbox), so it no longer looks like the one-at-a-time size tabs of Bike Geometry */
  const sizeBoxes=()=>{root.querySelectorAll('form#edit-form .size-opt input[name=availableSizes]:not(.vis-box)').forEach(i=>i.classList.add('vis-box'))};
  new MutationObserver(sizeBoxes).observe(root,{childList:true,subtree:true});
  /* Required fields in every Equipment panel (Frames, Pedals, Saddles, Categories), the site-wide pattern:
     Save is always clickable; the browser's own popups are off; on Save every missing field turns red with its reason
     under it, one toast says so, and the first one scrolls into view. A category name must be unique (case and spaces ignored).
     An Edit panel saved with nothing changed just closes, without a toast. */
  const reqForm=()=>{root.querySelectorAll('form#edit-form').forEach(f=>{if(!f.noValidate)f.noValidate=true})};
  new MutationObserver(reqForm).observe(root,{childList:true,subtree:true});
  const reqCtl=el=>{const w=el.closest('.ui-select-wrap');return w?w.querySelector('button.ui-select')||el:el};
  const reqMark=(el,msg)=>{const fld=el.closest('.field')||el.closest('.size-field')||el.parentElement;reqCtl(el).classList.add('invalid');fld.classList.add('eq-invalid');
    let m=fld.querySelector(':scope>.eq-req-error');if(!m){m=document.createElement('small');m.className='field-error on eq-req-error';m.setAttribute('role','alert');fld.appendChild(m)}m.textContent=msg;return fld};
  const reqClear=fld=>{fld.classList.remove('eq-invalid');fld.querySelectorAll('.invalid').forEach(x=>x.classList.remove('invalid'));fld.querySelector(':scope>.eq-req-error')?.remove()};
  ['input','change'].forEach(t=>root.addEventListener(t,e=>{const fld=e.target.closest&&e.target.closest('.eq-invalid');if(fld)reqClear(fld)},true));
  const nameKeys=v=>{const n=x=>String(x||'').trim().replace(/\s+/g,' ').toLowerCase(),full=n(v),en=n(String(v||'').split(/[　-鿿]/)[0]);return [full,en].filter(Boolean)};
  root.addEventListener('submit',e=>{const f=e.target;if(!f.matches||!f.matches('form#edit-form'))return;
    f.querySelectorAll('.eq-invalid').forEach(reqClear);const bad=[];let missing=false;
    f.querySelectorAll('[required]').forEach(el=>{if(el.type==='hidden'||el.disabled)return;const v=String(el.value).trim();
      if(el.validity&&el.validity.badInput)bad.push(reqMark(el,eqText('Numbers only.','只能輸入數字。')));
      else if(!v){bad.push(reqMark(el,eqText('This field is required.','此欄位為必填。')));missing=true}
      else if(el.validity&&!el.validity.valid)bad.push(reqMark(el,el.min&&el.max?eqText('Enter a number from '+el.min+' to '+el.max+'.','請輸入 '+el.min+' 到 '+el.max+' 之間的數字。'):eqText('Enter a valid value.','請輸入有效的值。')))});
    const sz=f.querySelector('.size-field');if(sz&&!f.querySelector('[name=availableSizes]:checked')){const er=sz.querySelector('#size-error');if(er)er.textContent='';bad.push(reqMark(sz.querySelector('input')||sz,eqText('Select at least one size.','請至少選一個尺寸。')));missing=true}
    if(routeOf()==='categories'&&api&&api.items){const n=f.querySelector('[name=name]'),keys=n?nameKeys(n.value):[],idEl=root.querySelector('.drawer-head .badge-label'),id=idEl?idEl.textContent.trim():'';
      if(keys.length&&api.items('categories').some(c=>c.id!==id&&nameKeys(c.name).some(k=>keys.includes(k))))bad.push(reqMark(n,eqText('This name is already used.','這個名稱已經使用過了。')))}
    /* (2026-12-15) Frames, Pedals and Saddles can't be saved as a copy of an existing item either:
       frame = brand + name + model year, pedal / saddle = brand + model (any year) */
    {const r=routeOf(),KEYS={frames:['brandName','name','modelYear'],pedals:['brand','type'],saddles:['brand','type']}[r];
      if(KEYS&&api&&api.items){const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' '),val=k=>norm(f.querySelector(`[name=${k}]`)?.value),idEl=root.querySelector('.drawer-head .badge-label'),id=idEl?idEl.textContent.trim():'';
        const mine=KEYS.map(val);if(mine.every(Boolean)&&api.items(r).some(x=>x.id!==id&&KEYS.every((k,i)=>norm(x[k])===mine[i]))){const t=f.querySelector(r==='frames'?'[name=name]':'[name=type]');
          if(t)bad.push(reqMark(t,r==='frames'?eqText('This frame already exists for this brand and model year.','這個品牌和年份已經有同名車架。'):r==='pedals'?eqText('This pedal already exists.','這個踏板已經存在。'):eqText('This saddle already exists.','這個坐墊已經存在。')))}}}
    if(bad.length){e.preventDefault();e.stopImmediatePropagation();
      if(api&&api.toast)api.toast(missing?eqText('Please complete all required fields.','請完成所有必填欄位。'):eqText('Please fix the highlighted field.','請修正標示的欄位。'));
      bad[0].scrollIntoView({block:'center',behavior:'smooth'});const c=bad[0].querySelector('input:not([type=hidden]),button.ui-select,select,textarea');if(c)c.focus({preventScroll:true});return}
    if(ed&&ed.form===f&&ed.snap!==undefined&&!ed.add){if(fg&&fg.form===f)fgCapture();if(edSnap(f)===ed.snap){e.preventDefault();e.stopImmediatePropagation();if(api&&api.closePanel)api.closePanel()}}},true);
  /* Frame form (Add / Edit): Image comes first, in the same order as the frame panel shows it */
  const imgFirst=()=>{root.querySelectorAll('form>.form-section:has(#image-tile)').forEach(sec=>{const f=sec.parentElement;if(f.firstElementChild!==sec){f.prepend(sec);sec.classList.add('eq-img-first')}})};
  new MutationObserver(imgFirst).observe(root,{childList:true,subtree:true});
  /* (frame image is optional again, like everywhere else on the site) */
  /* Bike Geometry lives in the Add / Edit frame form (below Available sizes): size tabs follow the sizes ticked above,
     everything is saved with the form's Save. The frame panel only shows the saved geometry. */
  const GEO_STD=[['Seat Tube Angle','°'],['Seat Tube Length','mm'],['Seatpost Length','mm'],['Seatpost Min Insertion','mm'],['Seatpost Max Insertion','mm'],['Saddle Stack Height','mm'],['Saddle Max Forward','mm'],['Saddle Max Backward','mm'],['Seatpost Offset','mm'],['Stack','mm'],['Reach','mm'],['Head Tube Angle','°'],['Crank Length','mm'],['Headset Cap Height','mm'],['Min Spacer Height','mm'],['Max Spacer Height','mm'],['Stem Height','mm'],['Stem Angle','°'],['Stem Length','mm'],['Handlebar Reach','mm'],['Brake Lever Reach','mm']];
  /* (2026-12-15, review Equipment 9) the standard fields always keep this order; added fields follow in the order they were added */
  const geoSort=rows=>{const at=r=>{const i=GEO_STD.findIndex(([n])=>n.toLowerCase()===String(r.name).trim().toLowerCase());return i<0?GEO_STD.length:i};return rows.map((r,i)=>[at(r),i,r]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])};
  const GEO_X='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  /* (2026-12-14, review Candace 3) Bike Geometry is one table: a row per field (name + unit), a column per size ticked above.
     Values are kept per field and size, so unticking a size and ticking it again keeps what was typed. */
  let fg=null;
  const fgSizes=()=>[...fg.form.querySelectorAll('[name=availableSizes]:checked')].map(i=>i.value);
  const fgVal=(r,z)=>String(r.v[z]??'').trim();
  const fgCount=z=>fg.rows.filter(r=>fgVal(r,z)!=='').length;
  const fgData=z=>fg.rows.filter(r=>r.name.trim()&&fgVal(r,z)!=='').map(r=>({name:r.name.trim(),value:fgVal(r,z),unit:r.unit.trim()}));
  const fgCapture=()=>{const tb=fg&&fg.form.querySelector('.eq-geo-table tbody');if(!tb)return;tb.querySelectorAll('tr[data-i]').forEach(tr=>{const r=fg.rows[+tr.dataset.i];if(!r)return;
    r.name=tr.querySelector('[data-fg-name]').value;r.unit=tr.querySelector('[data-fg-unit]').value;tr.querySelectorAll('[data-fg-cell]').forEach(i=>{r.v[i.dataset.fgCell]=i.value})})};
  const fgDraw=()=>{const sec=fg.form.querySelector('.eq-geo-section');if(!sec)return;const sizes=fgSizes();
    const dropped=fg.saved.filter(z=>!sizes.includes(z)&&fgCount(z));
    const table=!sizes.length?`<p class="eq-geo-hint">${eqText('Select available sizes to enter geometry.','先勾選可用尺寸，才能填 Geometry。')}</p>`:`<div class="eq-geo-table-wrap"><table class="eq-geo-table"><thead><tr><th class="eq-geo-name">${eqText('Field','欄位')}</th><th class="eq-geo-unit">${eqText('Unit','單位')}</th>${sizes.map(z=>`<th class="eq-geo-size">${eqEsc(z)} <button type="button" class="eq-geo-count" data-gm="${eqEsc(z)}"></button></th>`).join('')}<th class="eq-geo-x"></th></tr></thead><tbody>`+
      fg.rows.map((r,i)=>`<tr data-i="${i}"><td class="eq-geo-name"><input data-fg-name value="${eqEsc(r.name)}" placeholder="${eqText('Field name','欄位名稱')}" aria-label="${eqText('Field name','欄位名稱')} ${i+1}"></td><td class="eq-geo-unit"><input data-fg-unit value="${eqEsc(r.unit)}" placeholder="mm" aria-label="${eqText('Unit','單位')} ${i+1}"></td>${sizes.map(z=>`<td class="eq-geo-size"><input data-fg-cell="${eqEsc(z)}" type="number" step="any" value="${eqEsc(r.v[z]??'')}" placeholder="N/A" aria-label="${eqEsc((r.name||eqText('Field','欄位'))+' · '+z)}"></td>`).join('')}<td class="eq-geo-x"><button class="icon-btn" type="button" data-fg-remove="${i}" aria-label="${eqText('Remove field','移除欄位')} ${i+1}">${GEO_X}</button></td></tr>`).join('')+'</tbody></table></div>';
    sec.querySelector('.eq-geo-body').innerHTML=table+(sizes.length?`<button class="btn eq-geo-add" type="button" data-fg-add><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>${eqText('Add field','新增欄位')}</button>`:'')+
      (dropped.length?`<p class="sub eq-geo-note">${eqText('Geometry for '+dropped.join(', ')+' will be removed when you save.','儲存後會移除 '+dropped.join('、')+' 的 Geometry。')}</p>`:'')+`<small class="field-error eq-geo-error" role="alert"></small>`;
    sec.querySelector('.eq-geo-find').hidden=!sizes.length;geoMark();fgCheck();geoLeft()};
  /* (2026-12-16, review Ease of use 3) values are checked when the cell is left. Outside the field's range = red, cannot be saved.
     Smaller than the size before it = yellow, only for fields that grow with the size, can be saved. Ranges still to be confirmed by DCF. */
  const GEO_LIM={'seat tube angle':[60,90],'head tube angle':[55,90],'stem angle':[-45,45],'seat tube length':[200,800],'stack':[300,900],'reach':[200,700],'seatpost length':[50,600],'seatpost min insertion':[0,300],'seatpost max insertion':[0,600],
    'saddle stack height':[0,150],'saddle max forward':[0,150],'saddle max backward':[0,150],'seatpost offset':[0,100],'crank length':[100,220],'headset cap height':[0,100],'min spacer height':[0,100],'max spacer height':[0,150],'stem height':[0,150],'stem length':[0,200],'handlebar reach':[0,200],'brake lever reach':[0,200]};
  const GEO_GROW=['stack','reach','seat tube length','crank length','stem length'];
  const geoLim=r=>{const n=r.name.trim().toLowerCase(),u=r.unit.trim().toLowerCase(),std=GEO_STD.find(x=>x[0].toLowerCase()===n);return std&&(!u||u===std[1])?[...GEO_LIM[n],std[1]]:u==='°'||u==='deg'?[-90,90,'°']:u==='mm'?[0,2000,'mm']:u==='cm'?[0,200,'cm']:null};
  function fgCheck(typing){const tb=fg&&fg.form.querySelector('.eq-geo-table tbody');if(!tb)return null;const sizes=fgSizes();let first=null;
    tb.querySelectorAll('tr[data-i]').forEach(tr=>{const r=fg.rows[+tr.dataset.i];if(!r)return;const lim=geoLim(r),grow=GEO_GROW.includes(r.name.trim().toLowerCase()),bad=[],low=[];let prev=null;
      for(const z of sizes){const c=[...tr.querySelectorAll('[data-fg-cell]')].find(i=>i.dataset.fgCell===z),t=fgVal(r,z),v=Number(t);if(!c)continue;const busy=c===typing;
        const red=t!==''&&!!lim&&(v<lim[0]||v>lim[1])&&(!busy||c.classList.contains('invalid')),amb=!red&&t!==''&&grow&&!!prev&&v<prev.v&&(c.classList.contains('eq-warn')||!(busy||prev.c===typing));
        c.classList.toggle('invalid',red);c.classList.toggle('eq-warn',amb);red?c.setAttribute('aria-invalid','true'):c.removeAttribute('aria-invalid');
        if(red){bad.push(z);first=first||c}if(amb)low.push(eqText(`${z} is smaller than ${prev.z}.`,`${z} 比 ${prev.z} 小。`));if(t!==''&&!red)prev={z,v,c}}
      const html=(bad.length?`<span class="field-error on">${eqEsc(eqText(`${bad.join(', ')}: enter a value from ${lim[0]} to ${lim[1]}${lim[2]==='°'?'':' '}${lim[2]}.`,`${bad.join('、')}：請輸入 ${lim[0]} 到 ${lim[1]}${lim[2]==='°'?'':' '}${lim[2]}。`))}</span>`:'')+(low.length?`<span class="eq-geo-low">${eqEsc(low.join(eqText(' ','')))}</span>`:'');
      let m=tr.nextElementSibling;if(m&&!m.matches('.eq-geo-msg'))m=null;if(!html){m&&m.remove();return}
      if(!m){m=document.createElement('tr');m.className='eq-geo-msg';tr.after(m)}if(m.dataset.k!==html+sizes.length){m.dataset.k=html+sizes.length;m.innerHTML=`<td colspan="${sizes.length+3}"><div role="status">${html}</div></td>`}});
    issMark();return first}
  root.addEventListener('change',e=>{if(fg&&e.target.matches&&e.target.matches('.eq-geo-table input')&&fg.form.contains(e.target))setTimeout(()=>{if(!fg||!fg.form.isConnected)return;fgCapture();fgCheck()},150)});
  /* bring one cell to the middle of the panel and put the cursor in it */
  const geoTo=c=>{const sc=c.closest('.drawer-body'),wrap=c.closest('.eq-geo-table-wrap'),name=c.closest('tr').querySelector('.eq-geo-name');
    const left=wrap.getBoundingClientRect().left+name.offsetWidth,right=wrap.getBoundingClientRect().right,r=c.getBoundingClientRect();wrap.scrollLeft+=r.left-(left+right)/2+r.width/2;
    const s=sc.getBoundingClientRect(),top=s.top+fg.form.querySelector('.eq-geo-find').offsetHeight;/* the search bar sticks to the top there */sc.scrollTop+=c.getBoundingClientRect().top-(top+s.bottom)/2+r.height/2;
    c.focus({preventScroll:true});c.select()};
  /* (2026-12-16, review Ease of use 2) how many geometry values are still empty: the count sits in the panel's footer, always in
     view, and "Go to next" goes to the next empty cell (size by size, top to bottom, from the cell used last). A size that is not
     complete has a yellow count in the table head, which goes to the first empty cell of that size. Saving is never blocked.
     A row just added counts once it has a name or a value. */
  const geoEmpty=()=>{const sizes=fgSizes(),rows=fg.rows.map((r,i)=>({r,i})).filter(({r})=>r.name.trim()||sizes.some(z=>fgVal(r,z)!==''));
    return {n:rows.length,list:sizes.flatMap(z=>rows.filter(({r})=>fgVal(r,z)==='').map(({i})=>({z,i})))}};
  const geoCell=({z,i})=>{const tr=fg.form.querySelector(`.eq-geo-table tr[data-i="${i}"]`);return tr&&[...tr.querySelectorAll('[data-fg-cell]')].find(c=>c.dataset.fgCell===z)};
  function geoLeft(){if(!fg)return;const {n,list}=geoEmpty();
    fg.form.querySelectorAll('.eq-geo-count').forEach(b=>{const z=b.dataset.gm,m=list.filter(x=>x.z===z).length;b.textContent=`${n-m}/${n}`;b.disabled=!m;
      m?b.setAttribute('aria-label',eqText(`${z}: ${m} missing. Go to the first one`,`${z}：還缺 ${m} 格，跳到第一格`)):b.removeAttribute('aria-label')});
    const foot=fg.form.closest('.drawer')?.querySelector('.drawer-foot');if(!foot)return;let box=foot.querySelector('.eq-geo-left');
    if(!list.length){box&&box.remove();return}
    if(!box){box=document.createElement('div');box.className='eq-geo-left';box.innerHTML=`<span></span><button type="button" class="btn link" data-gm>${eqText('Go to next','跳到下一格')}</button>`;foot.insertBefore(box,foot.querySelector('[type=submit]'))}
    box.firstChild.textContent=eqText(`${list.length} ${list.length===1?'value':'values'} missing`,`還缺 ${list.length} 格`)}
  root.addEventListener('focusin',e=>{if(fg&&e.target.matches&&e.target.matches('[data-fg-cell]')&&fg.form.contains(e.target))fg.at={z:e.target.dataset.fgCell,i:+e.target.closest('tr').dataset.i}});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gm]');if(!b||!fg)return;e.preventDefault();fgCapture();const {list}=geoEmpty(),z=b.dataset.gm;if(!list.length)return;
    const order=fgSizes(),at=fg.at&&[order.indexOf(fg.at.z),fg.at.i];
    const to=z?list.find(x=>x.z===z):at&&list.find(x=>{const k=order.indexOf(x.z);return k>at[0]||k===at[0]&&x.i>at[1]})||list[0],c=to&&geoCell(to);if(c){geoTo(c);fg.at=to}});
  /* (2026-12-15, review Candace 7) find a geometry field: English, Chinese or the program name (saddleMaxForward).
     Nothing is hidden while typing: the first match scrolls into view with a light blue row, "1 of 2", Enter = next, Esc = clear. */
  const GEO_ZH={'seat tube angle':'座管角度 立管角度','seat tube length':'座管長度 立管長度','seatpost length':'座桿長度','seatpost min insertion':'座桿最小插入深度','seatpost max insertion':'座桿最大插入深度','saddle stack height':'座墊高度 座墊堆疊高度','saddle max forward':'座墊最大前移','saddle max backward':'座墊最大後移','seatpost offset':'座桿偏移 座桿後移量','stack':'車架堆高 堆高','reach':'車架前伸 前伸量','head tube angle':'頭管角度','crank length':'曲柄長度','headset cap height':'頭碗蓋高度','min spacer height':'墊圈最小高度','max spacer height':'墊圈最大高度','stem height':'龍頭高度','stem angle':'龍頭角度','stem length':'龍頭長度','handlebar reach':'把手前伸','brake lever reach':'煞車握把前伸 煞把前伸'};
  let gf={q:'',at:0};
  const gfKey=s=>String(s||'').toLowerCase().replace(/坐/g,'座').replace(/杆/g,'桿').replace(/[^a-z0-9\u4e00-\u9fff]/g,'');
  const geoFindHtml=()=>{const b=(k,d,en,zh)=>`<button class="icon-btn" type="button" data-gf="${k}" aria-label="${eqText(en,zh)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`;
    return `<div class="eq-geo-find"><div class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 20-5-5M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0"/></svg><input type="text" data-gf-q autocomplete="off" placeholder="${eqText('Search fields','搜尋欄位')}" aria-label="${eqText('Search fields','搜尋欄位')}"><div class="eq-gf-side" hidden><span class="eq-gf-n" role="status"></span>${b('prev','m6 15 6-6 6 6','Previous match','上一個')}${b('next','m6 9 6 6 6-6','Next match','下一個')}${b('clear','M6 6l12 12M18 6 6 18','Clear search','清除搜尋')}</div></div></div>`};
  const geoHits=()=>{const q=gfKey(gf.q);if(!q||!fg)return [];return [...fg.form.querySelectorAll('.eq-geo-table tbody tr[data-i]')].filter(tr=>{const n=tr.querySelector('[data-fg-name]').value;return gfKey(n).includes(q)||(GEO_ZH[n.trim().toLowerCase()]||'').split(' ').some(z=>gfKey(z).includes(q))})};
  const geoMark=go=>{if(!fg)return;const box=fg.form.querySelector('.eq-geo-find');if(!box)return;const hits=geoHits(),on=!!gfKey(gf.q);if(gf.at>=hits.length)gf.at=0;const hit=hits[gf.at];
    fg.form.querySelectorAll('.eq-geo-table tr.eq-geo-hit').forEach(t=>{if(t!==hit)t.classList.remove('eq-geo-hit')});if(hit)hit.classList.add('eq-geo-hit');
    box.querySelector('.eq-gf-side').hidden=!gf.q;const n=box.querySelector('.eq-gf-n'),t=!on?'':hits.length?eqText(`${gf.at+1} of ${hits.length}`,`${gf.at+1} / ${hits.length}`):eqText('No match','沒有符合');if(n.textContent!==t)n.textContent=t;
    box.querySelectorAll('[data-gf=prev],[data-gf=next]').forEach(b=>{b.disabled=hits.length<2});
    if(go&&hit){const sc=hit.closest('.drawer-body'),bar=box.getBoundingClientRect(),r=hit.getBoundingClientRect(),s=sc.getBoundingClientRect(),top=Math.max(s.top,bar.bottom);sc.scrollTo({top:sc.scrollTop+r.top-(top+s.bottom)/2+r.height/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
  const geoStep=d=>{const n=geoHits().length;if(n)gf.at=(gf.at+d+n)%n;geoMark(true)};
  const geoFindClear=()=>{const i=fg&&fg.form.querySelector('[data-gf-q]');gf={q:'',at:0};if(i){i.value='';i.focus({preventScroll:true})}geoMark()};
  root.addEventListener('input',e=>{if(!e.target.matches||!e.target.matches('[data-gf-q]'))return;gf={q:e.target.value,at:0};geoMark(true)});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gf]');if(!b)return;e.preventDefault();if(b.dataset.gf==='clear')geoFindClear();else geoStep(b.dataset.gf==='next'?1:-1)});
  /* on window, before the panel's own Esc / Save: in this box Enter never saves the form, and Esc first clears the search */
  window.addEventListener('keydown',e=>{const t=e.composedPath()[0];if(!t||!t.matches||!t.matches('[data-gf-q]')||e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();geoStep(e.shiftKey?-1:1)}
    else if(e.key==='Escape'&&gf.q){e.preventDefault();e.stopImmediatePropagation();geoFindClear()}},true);
  const fgInit=()=>{if(fg&&!fg.form.isConnected)fg=null;const form=root.querySelector('form#edit-form');if(!form||!form.querySelector('.size-field')||form.querySelector('.eq-geo-section'))return;
    /* the ID in the title means Edit (Add has none); without it the saved geometry would be read as empty and lost on Save */
    const id=(root.querySelector('.drawer-head .badge-label')||{}).textContent||null;
    fg={form,id:id?id.trim():null,rows:[],saved:[]};
    if(fg.id&&api&&api.frameGeo)for(const g of api.frameGeo(fg.id))if(g.fields&&g.fields.length){fg.saved.push(g.size);
      for(const f of g.fields){const k=String(f.name).trim().toLowerCase();let r=fg.rows.find(x=>x.name.trim().toLowerCase()===k);if(!r){r={name:f.name,unit:f.unit||'',v:{}};fg.rows.push(r)}if(!r.unit&&f.unit)r.unit=f.unit;r.v[g.size]=String(f.value)}}
    fg.rows=geoSort(fg.rows);if(!fg.rows.length)fg.rows=GEO_STD.map(([name,unit])=>({name,unit,v:{}}));
    const grid=form.querySelector('.form-grid');grid.insertAdjacentHTML('afterend',`<div class="form-section eq-geo-section"><h3>Bike Geometry</h3>${geoFindHtml()}<div class="eq-geo-body"></div></div>`);gf={q:'',at:0};fgDraw()};
  new MutationObserver(fgInit).observe(root,{childList:true,subtree:true});
  /* (2026-12-16, review Ease of use 1) a frame issue in Audit Center opens the Equipment page itself (so the navigation and the
     browser's Back are right). A geometry issue goes straight to Edit: its cell is marked (red = critical, amber = warning),
     scrolled to the middle and focused. After saving, the toast links back to Audit Center. */
  const issCell=()=>{if(!iss||!iss.field||!fg||fg.id!==iss.frame)return null;const tr=[...fg.form.querySelectorAll('.eq-geo-table tbody tr[data-i]')].find(t=>gfKey(t.querySelector('[data-fg-name]').value)===gfKey(iss.field));return tr&&[...tr.querySelectorAll('[data-fg-cell]')].find(i=>i.dataset.fgCell===iss.size)||null};
  function issMark(){if(!iss||iss.done)return;const c=issCell();if(c)c.classList.add(iss.critical?'invalid':'eq-warn')}
  issGo=()=>{if(iss.edit){/* Catalog Sync: the place in the form that needs the website's change */let n=0;(function step(){const f=iss&&root.querySelector('form#edit-form');if(!f){if(iss&&++n<40)setTimeout(step,50);return}
      const t=iss.addSize?f.querySelector(`[name=availableSizes][value="${CSS.escape(iss.addSize)}"]`):iss.image?f.querySelector('#image-tile'):null;if(!t)return;
      setTimeout(()=>{t.scrollIntoView({block:'center'});t.focus({preventScroll:true});const box=t.closest('.size-opt')||t;box.classList.add('eq-audit-spot');t.addEventListener('change',()=>box.classList.remove('eq-audit-spot'),{once:true})},120)})();return}
    if(!iss.field)return;let n=0;(function step(){if(!iss||!fg||fg.id!==iss.frame||!fg.form.isConnected){if(iss&&++n<40)setTimeout(step,50);return}
    /* a field the frame does not have yet (Wheelbase) gets its own empty row */
    if(!issCell()&&fgSizes().includes(iss.size)){fgCapture();const name=iss.field.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase());if(!fg.rows.some(r=>gfKey(r.name)===gfKey(name)))fg.rows.push({name,unit:/angle/i.test(name)?'°':'mm',v:{}});fgDraw()}
    const c=issCell();if(!c)return;issMark();geoTo(c)})()};
  const issSaved=t=>{if(!iss)return false;const next=api.auditNext(iss.id);iss=null;/* (2026-12-28, client review 1) while critical issues are left, the link goes straight to the next one */
    next?api.toastLink(t,eqText('Fix next issue','修正下一個'),()=>issOpen(next)):api.toastLink(t,eqText('Back to Audit Center','回到稽核中心'),()=>{location.hash='#audit'});return true};
  root.addEventListener('click',e=>{if(window.auditFocus&&e.target.closest?.('.audit-status [data-audit-action^="open:"]')&&window.auditFocus.start()){e.preventDefault();e.stopImmediatePropagation()}},true);
  root.addEventListener('click',e=>{const t=e.target;if(!t.closest||!api||api.page()!=='audit')return;const b=t.closest('[data-audit-action^="open:"]'),tr=!b&&!t.closest('button,a,input,label')&&t.closest('tr[data-audit-row]');if(!b&&!tr)return;
    if(issOpen(b?b.dataset.auditAction.slice(5):tr.dataset.auditRow)){e.preventDefault();e.stopImmediatePropagation()}},true);
  function issOpen(id){const x=api.issue(id);if(!x)return false;x.id=id;api.seenIssue(id);
    if(x.add){location.hash='#frames';let n=0;(function step(){const btn=routeOf()==='frames'&&api.page()==='frames'&&root.querySelector('button[data-action="add"]');if(!btn){if(++n<60)setTimeout(step,50);return}
      btn.click();setTimeout(()=>{const f=root.querySelector('form#edit-form');if(!f)return;const set=(k,v)=>{const el=f.querySelector(`[name=${k}]`);if(el&&v){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}};set('name',x.add.name);set('modelYear',x.add.year)},120)})();return true}
    if(x.item){location.hash='#'+x.item.kind;let n=0;(function step(){const r=api.page()===x.item.kind&&root.querySelector(`#records [data-row="${CSS.escape(x.item.id)}"]`);if(!r){if(++n<60)setTimeout(step,50);return}
      r.scrollIntoView({block:'center'});api.openItem(x.item.id)})();return true}
    iss=x;if(routeOf()!=='frames'){cardFrom='audit';location.hash='#frames';return true}
    /* already in Bike Catalog, from the toast of the last save */
    if(api.page()!=='frames')api.show('frames');iss.field||iss.edit?api.editFrame(iss.frame):api.openFrame(iss.frame);iss=x;iss.open=true;issGo();return true}
  /* the mark goes away once the value is changed; another frame, a new frame or another page ends the visit from Audit */
  root.addEventListener('input',e=>{if(iss&&e.target.matches&&e.target.matches('[data-fg-cell]')&&e.target===issCell()){iss.done=true;e.target.classList.remove('invalid','eq-warn')}});
  addEventListener('hashchange',()=>{if(iss&&routeOf()!=='frames')iss=null});
  new MutationObserver(()=>{const d=iss&&iss.open&&root.querySelector('#overlay .drawer');if(d&&(d.querySelector('.drawer-head .badge-label')?.textContent||'').trim()!==iss.frame)iss=null}).observe(root,{childList:true,subtree:true});
  /* Edit panels (frames, pedals, saddles, categories): remember the record as opened (fields, sizes, image, geometry);
     Save stays clickable, and saving with nothing changed just closes the panel (see the required-field check above). */
  let ed=null;
  const edSnap=form=>{const fd=new FormData(form),o={};for(const k of [...new Set(fd.keys())].sort())o[k]=k==='availableSizes'?fd.getAll(k).sort():String(fd.get(k)).trim();
    if(fg&&fg.form===form){o.geo=fgSizes().map(z=>[z,fgData(z).map(v=>[v.name,v.value,v.unit])]).filter(g=>g[1].length)}return JSON.stringify(o)};
  const edState=()=>{const form=root.querySelector('form#edit-form');if(!form){ed=null;return}const isEdit=!!root.querySelector('.drawer-head .badge-label');
    if(!ed||ed.form!==form){ed={form,snap:undefined,t:Date.now(),add:!isEdit};setTimeout(edState,450);return}
    /* the record "as opened" is read once the panel has settled (the page translates some field values right after drawing) */
    if(ed.snap===undefined&&Date.now()-ed.t>=400){if(fg&&fg.form===form)fgCapture();ed.snap=edSnap(form);
      const v=k=>String((form.querySelector(`[name=${k}]`)||{}).value||'').trim();ed.name=v('name')||[v('brand'),v('type')].filter(Boolean).join(' ')}};
  new MutationObserver(edState).observe(root,{childList:true,subtree:true});
  ['input','change','click'].forEach(t=>root.addEventListener(t,()=>setTimeout(edState)));
  /* (2026-12-15 review Candace 5) an Add / Edit panel with changes asks before it is left: closing it (X, Cancel, back arrow,
     the backdrop, Esc), opening another frame, another tab or another page. Leave goes on without saving, Save saves first
     and then goes on (a required field left empty keeps the form open), X keeps editing. No changes: nothing is asked. */
  let lvPass=false;
  const lvDirty=()=>{const form=root.querySelector('form#edit-form');if(!form||!ed||ed.form!==form||ed.snap===undefined)return false;try{if(fg&&fg.form===form)fgCapture()}catch(e){}return edSnap(form)!==ed.snap};
  const lvBusy=()=>root.querySelector('#eq-leave-confirm,#eq-del-confirm,#discard-confirm,.ui-select-menu');
  const LV_OUT='[data-module-target],[data-nav],[data-open-frame],[data-row],[data-open-item],[data-back-frames],.notif-go,[data-language],a[href]';
  const lvAsk=redo=>{const form=ed.form,page=api&&api.page?api.page():'',noun={frames:['frame','車架'],pedals:['pedal','踏板'],saddles:['saddle','坐墊'],categories:['category','分類']}[page]||['record','資料'];
    const title=ed.add?eqText(`Save this new ${noun[0]}?`,`要儲存這個新${noun[1]}嗎？`):eqText(`Save changes to ${ed.name||noun[0]}?`,`要儲存 ${ed.name||noun[1]} 的變更嗎？`);
    const back=root.activeElement,wrap=document.createElement('div');wrap.id='eq-leave-confirm';
    wrap.innerHTML=`<div class="modal-backdrop eq-del-dlg"><section class="algo-dialog card" role="dialog" aria-modal="true" aria-labelledby="eq-leave-title"><div class="card-head"><h2 id="eq-leave-title">${eqEsc(title)}</h2><button type="button" class="icon-btn" data-lv-stay aria-label="${eqEsc(eqText('Keep editing','繼續編輯'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="card-body"><p class="ct-confirm">${eqEsc(eqText('Your changes will be lost if you leave without saving.','不儲存就離開，變更會遺失。'))}</p><div class="action-row" style="justify-content:flex-end;margin-top:24px"><button type="button" class="btn" data-lv-leave>${eqEsc(eqText('Leave','離開'))}</button><button type="button" class="btn primary" data-lv-save>${eqEsc(eqText('Save','儲存'))}</button></div></div></section></div>`;
    root.querySelector('.dcf-body').appendChild(wrap);
    const close=()=>{wrap.remove()},stay=()=>{close();if(back&&back.isConnected)back.focus({preventScroll:true})};
    const go=()=>{lvPass=true;try{redo()}finally{lvPass=false}};
    wrap.querySelector('[data-lv-stay]').onclick=stay;
    wrap.querySelector('.modal-backdrop').addEventListener('mousedown',e=>{if(e.target.classList.contains('modal-backdrop'))stay()});
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();stay()}});
    wrap.querySelector('[data-lv-leave]').onclick=()=>{close();go()};
    wrap.querySelector('[data-lv-save]').onclick=()=>{close();const btn=root.querySelector('.drawer-foot [type=submit][form=edit-form]');if(!btn){go();return}btn.click();
      /* saved when the form is gone; otherwise the form shows what is missing and stays open */
      setTimeout(()=>{if(!form.isConnected)go()},80)};
    wrap.querySelector('[data-lv-save]').focus()};
  window.addEventListener('click',e=>{if(lvPass||!e.isTrusted||lvBusy()||!lvDirty())return;const path=e.composedPath(),drawer=root.querySelector('#overlay .drawer');
    let el=null;
    if(drawer&&path.includes(drawer))el=path.find(n=>n.nodeType===1&&n.matches('#close-drawer,#cancel-drawer,.drawer-back'))||null;
    else if(path[0]&&path[0].nodeType===1&&path[0].matches('#overlay .modal-backdrop'))el=path[0];
    else el=path.find(n=>n.nodeType===1&&n.matches&&n.matches(LV_OUT))||null;
    if(!el)return;e.preventDefault();e.stopImmediatePropagation();
    lvAsk(()=>{if(!el.isConnected)return;if(el.matches('.modal-backdrop'))el.dispatchEvent(new MouseEvent('click',{bubbles:true}));else el.click()})},true);
  window.addEventListener('keydown',e=>{if(e.key!=='Escape'||lvPass||lvBusy()||!lvDirty())return;e.preventDefault();e.stopImmediatePropagation();
    lvAsk(()=>{const x=root.querySelector('#overlay #close-drawer');if(x)x.click()})},true);
  /* (2026-12-28, client review 2) one card per bike: a frame (view, Edit, Add) opens as a page of its own, without the list beside it.
     The panel is the same one, laid out by dcf-shadow.css (.frame-card). Its back arrow, Esc and the browser's back return to
     where it was opened: Audit Center, or the list at the same scroll position. The open card is kept in history.state. */
  let card=null,cardOff=0,cardPop=false;
  const cardDrawer=()=>routeOf()==='frames'?root.querySelector('#overlay .drawer'):null;
  const cardClose=()=>{const x=root.querySelector('#overlay #close-drawer');if(x)x.click()};
  const cardState=()=>({frameCard:card.id,from:card.from,pushed:card.pushed});
  const cardShow=on=>{root.querySelector('.dcf-body')?.classList.toggle('frame-card',on);document.body.classList.toggle('frame-card-on',on)};
  const cardHead=d=>{const head=d.querySelector('.drawer-head');if(!head||head.dataset.card)return;head.dataset.card='1';
    let b=head.querySelector('.drawer-back');const out=!b||!!iss;/* Edit opened from the card goes back to the card */
    if(!b){head.insertAdjacentHTML('afterbegin','<button type="button" class="icon-btn drawer-back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>');b=head.querySelector('.drawer-back')}
    if(out){b.setAttribute('aria-label',card.from==='audit'?eqText('Back to Audit Center','回到稽核中心'):eqText('Back to Bike Catalog','回到車款目錄'));b.onclick=cardClose}
    b.dataset.rfTip=b.getAttribute('aria-label')
    /* the list is not beside it any more, so the title says which bike, with its year, in Edit too */
    const f=frameOf(card.id),h=head.querySelector('h2');if(f&&h){const nm=`${f.name} · ${f.modelYear}`;h.textContent=d.querySelector('#edit-form')?eqText(`Edit ${nm}`,`編輯 ${nm}`):nm;h.removeAttribute('title')}};
  const cardSync=()=>{const d=cardDrawer();
    if(d){clearTimeout(cardOff);cardOff=0;const id=(d.querySelector('.drawer-head .badge-label')?.textContent||'').trim();
      if(!card){const st=history.state;card={id,from:cardFrom==='audit'?'audit':'list',pushed:false,y:scrollY};
        if(st&&st.frameCard&&st.frameCard===id){card.from=st.from;card.pushed=st.pushed}
        else if(cardFrom)history.replaceState(cardState(),'','#frames');
        else{card.pushed=true;history.pushState(cardState(),'','#frames')}
        cardFrom='';cardShow(true)}
      else if(card.id!==id){card.id=id;history.replaceState(cardState(),'','#frames')}
      cardHead(d);return}
    /* Edit → card closes one panel and opens the next a moment later */
    if(card&&!cardOff)cardOff=setTimeout(()=>{cardOff=0;if(cardDrawer())return;const c=card;card=null;cardShow(false);if(routeOf()!=='frames')return;
      if(c.from==='audit'){history.replaceState(null,'','#frames');location.hash='#audit';return}
      scrollTo(0,c.y);if(c.pushed&&history.state&&history.state.frameCard!==undefined){cardPop=true;history.back()}else history.replaceState(null,'','#frames')},30)};
  new MutationObserver(cardSync).observe(root,{childList:true,subtree:true});addEventListener('hashchange',()=>setTimeout(cardSync));
  addEventListener('popstate',()=>{if(cardPop){cardPop=false;return}if(routeOf()!=='frames')return;const st=history.state,id=st&&st.frameCard;
    if(card&&!(st&&st.frameCard!==undefined)){if(lvDirty()){history.pushState(cardState(),'','#frames');if(!lvBusy())lvAsk(cardClose)}else{card.pushed=false;cardClose()}}
    else if(!card&&id&&api&&api.page()==='frames')api.openFrame(id)});
  /* Bike Catalog in the header: from an open card to the list */
  document.addEventListener('click',e=>{if(!card||!e.target.closest||!e.target.closest('.module-nav [data-module-target="frames"]')||(lvDirty()&&!lvPass))return;card.from='list';card.pushed=false;history.replaceState(null,'','#frames');setTimeout(()=>{if(card&&cardDrawer())cardClose()})},true);
  root.addEventListener('click',e=>{if(!fg||!e.target.closest)return;const t=e.target.closest('[data-fg-add],[data-fg-remove]');if(!t||!fg.form.contains(t))return;fgCapture();
    if(t.dataset.fgAdd!==undefined)fg.rows.push({name:'',unit:'',v:{}});else fg.rows.splice(Number(t.dataset.fgRemove),1);
    fgDraw();if(t.dataset.fgAdd!==undefined){const n=fg.form.querySelectorAll('[data-fg-name]');n[n.length-1]?.focus()}});
  root.addEventListener('input',e=>{if(!fg||!e.target.closest||!e.target.closest('.eq-geo-table'))return;fgCapture();
    geoLeft();
    const er=fg.form.querySelector('.eq-geo-error');if(er)er.textContent='';fg.form.querySelectorAll('.eq-geo-table [data-fg-name].invalid').forEach(x=>x.classList.remove('invalid'));fgCheck(e.target)});
  root.addEventListener('change',e=>{if(fg&&e.target.matches&&e.target.matches('[name=availableSizes]')&&fg.form.contains(e.target)){fgCapture();fgDraw()}});
  root.addEventListener('submit',e=>{if(!fg||e.target!==fg.form)return;fgCapture();const sizes=fgSizes();let bad=null;
    const used=fg.rows.map((r,i)=>({r,i})).filter(({r})=>r.name.trim()||sizes.some(z=>fgVal(r,z)!==''));const names=used.map(({r})=>r.name.trim().toLowerCase()).filter(Boolean);
    const noName=used.find(({r})=>!r.name.trim()),dup=used.find(({r},k)=>r.name.trim()&&names.indexOf(r.name.trim().toLowerCase())!==names.lastIndexOf(r.name.trim().toLowerCase())),nan=used.find(({r})=>sizes.some(z=>fgVal(r,z)!==''&&!Number.isFinite(Number(fgVal(r,z)))));
    if(noName)bad=[noName.i,'[data-fg-name]',eqText('Every value needs a field name.','有數值的欄位都需要名稱。')];
    else if(dup)bad=[dup.i,'[data-fg-name]',eqText('Field names cannot repeat.','欄位名稱不能重複。')];
    else if(nan)bad=[nan.i,'[data-fg-cell]',eqText('Enter a valid number.','請輸入有效數值。')];
    if(bad){e.preventDefault();e.stopImmediatePropagation();fgDraw();const tr=fg.form.querySelector(`.eq-geo-table tr[data-i="${bad[0]}"]`),inp=tr&&tr.querySelector(bad[1]);inp?.classList.add('invalid');const er=fg.form.querySelector('.eq-geo-error');er.textContent=bad[2];(inp||er).scrollIntoView({block:'center',behavior:'smooth'});inp?.focus({preventScroll:true});return}
    const wrong=fgCheck();if(wrong){e.preventDefault();e.stopImmediatePropagation();wrong.scrollIntoView({block:'center',inline:'center',behavior:'smooth'});wrong.focus({preventScroll:true});api.toastLink(eqText('Please fix the geometry values marked in red.','請修正標示紅色的 Geometry 數值。'));return}
    const geo=sizes.map(z=>({size:z,fields:fgData(z)})).filter(g=>g.fields.length);
    /* a field that is still empty in every size stays in the table, so it keeps counting as missing */
    if(geo.length)for(const r of fg.rows)if(r.name.trim()&&!sizes.some(z=>fgVal(r,z)!==''))geo[0].fields.push({name:r.name.trim(),value:'',unit:r.unit.trim()});
    if(api&&api.setPendingGeo){api.setPendingGeo({id:fg.id,geo});setTimeout(()=>api.setPendingGeo(null))}},true);
  /* frame panel: the same table, read-only (empty cells say N/A); the size tabs are hidden */
  const geoView=()=>{const card=root.querySelector('.card:has(#geometry-form)');if(!card||!api||!api.frameGeo)return;const idEl=root.querySelector('.drawer-head .badge-label')||root.querySelector('.badge-label');const id=idEl&&idEl.textContent.trim();
    const sizes=[...card.querySelectorAll('.geo-size')].map(b=>b.dataset.geoSize).filter(Boolean),geo=api.frameGeo(id),rows=[];
    for(const g of geo)for(const f of g.fields||[]){const k=String(f.name).trim().toLowerCase();let r=rows.find(x=>x.k===k);if(!r){r={k,name:f.name,unit:f.unit||'',v:{}};rows.push(r)}if(!r.unit&&f.unit)r.unit=f.unit;r.v[g.size]=f.value}
    rows.splice(0,rows.length,...geoSort(rows));
    const left=rows.length&&api.geoMissing?api.geoMissing(id):0,title=card.querySelector('.geo-title');let tag=title&&title.querySelector('.eq-geo-miss');
    /* (2026-12-16 review Ease of use 1) how many values are missing, next to the title */
    if(title&&(tag?tag.dataset.n:'0')!==String(left)){if(!left)tag.remove();else{if(!tag){title.insertAdjacentHTML('beforeend','<span class="pill amber eq-geo-miss"></span>');tag=title.lastElementChild}tag.dataset.n=left;tag.textContent=eqText(`${left} ${left===1?'value':'values'} missing`,`還缺 ${left} 格`)}}
    const key=id+'|'+sizes.join(',')+'|'+JSON.stringify(rows);let v=card.querySelector('.eq-geo-view');if(v&&v.dataset.key===key)return;
    const html=rows.length&&sizes.length?`<div class="eq-geo-table-wrap"><table class="eq-geo-table eq-geo-read" style="--eq-n:${sizes.length}"><thead><tr><th class="eq-geo-name">${eqText('Field','欄位')}</th>${sizes.map(z=>`<th class="eq-geo-size">${eqEsc(z)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row" class="eq-geo-name">${eqEsc(r.name)}${r.unit?` <span class="eq-geo-u">${eqEsc(r.unit)}</span>`:''}</th>${sizes.map(z=>r.v[z]!==undefined&&String(r.v[z]).trim()!==''?`<td class="eq-geo-size">${eqEsc(r.v[z])}</td>`:`<td class="eq-geo-size eq-geo-unset">N/A</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p class="sub eq-geo-empty">${eqText('No geometry yet.','還沒有 Geometry。')} <button type="button" class="go-link" data-geo-add>${eqText('Add geometry','新增 Geometry')}${icon('arrow',16)}</button></p>`;
    if(!v){card.querySelector('#geometry-form').insertAdjacentHTML('beforebegin','<div class="eq-geo-view"></div>');v=card.querySelector('.eq-geo-view')}v.dataset.key=key;v.innerHTML=html;v.querySelector('[data-geo-add]')?.addEventListener('click',()=>needGo.geo(id));card.classList.add('eq-geo-card');geoFit()};
  new MutationObserver(geoView).observe(root,{childList:true,subtree:true});
  /* (2026-12-15, review Candace 4) the panel's Geometry header stays in view while the panel scrolls. With up to six sizes the
     table needs no sideways scroll, so the box is no scroll container and position:sticky works; with more sizes the box scrolls
     sideways and the header is moved down by hand */
  const geoFit=()=>{const w=root.querySelector('.eq-geo-view .eq-geo-table-wrap'),t=w&&w.querySelector('table'),b=w&&w.closest('.drawer-body');if(!t||!b)return;
    const over=t.offsetWidth>w.clientWidth+1;w.classList.toggle('eq-geo-fit',!over);const h=t.tHead;
    /* sticky counts from inside the panel's padding */t.style.setProperty('--eq-geo-top',over?'0px':'-'+getComputedStyle(b).paddingTop);
    const d=over?Math.max(0,Math.min(b.getBoundingClientRect().top-w.getBoundingClientRect().top,w.clientHeight-h.offsetHeight*2)):0;h.style.transform=d?`translateY(${Math.round(d)}px)`:''};
  root.addEventListener('scroll',e=>{if(e.target.classList?.contains('drawer-body'))geoFit()},true);addEventListener('resize',geoFit);
  /* crosshair: the row's and the column's size cells turn grey, the cell itself light blue with a brand border */
  const geoClear=()=>root.querySelectorAll('.eq-x-row,.eq-x-col,.eq-x').forEach(c=>c.classList.remove('eq-x-row','eq-x-col','eq-x'));
  root.addEventListener('mouseover',e=>{const td=e.target.closest?.('.eq-geo-read tbody td.eq-geo-size');if(!td){if(root.querySelector('.eq-x'))geoClear();return}if(td.classList.contains('eq-x'))return;geoClear();
    const i=td.cellIndex;[...td.parentElement.cells].slice(1).forEach(c=>c.classList.add('eq-x-row'));for(const r of td.closest('table').rows)r.cells[i]?.classList.add('eq-x-col');td.classList.add('eq-x')});
  root.addEventListener('mouseleave',geoClear,true);
  /* (review Equipment 8) a field name cut off in its input shows its full text in the dark tooltip */
  root.addEventListener('mouseover',e=>{const i=e.target.closest?.('input[data-fg-name]');if(!i)return;if(i.scrollWidth>i.clientWidth+1)i.dataset.rfTip=i.value;else delete i.dataset.rfTip});
  /* (2026-12-14, review Candace 8) Categories is a list like Pedals / Saddles: 64px rows, a 40px icon of the category type
     (or its uploaded photo), the name, and "CAT-001 · 8 frames". The manager's card grid stays in the DOM (hidden) and is
     the source of the rows, so search keeps working; clicking a row opens the preview panel. */
  /* road = a road bike: drop bars, straight top tube (2026-12-15, review Equipment 7) */
  const CAT_ICON={road:'<circle cx="5.5" cy="16.5" r="4"/><circle cx="18.5" cy="16.5" r="4"/><path d="M5.5 16.5 9 9.5h6.8L11.5 16.5z"/><path d="M11.5 16.5 8.3 7.2M6.9 7.2h2.9"/><path d="M18.5 16.5 15.4 7.2h2.2a1.8 1.8 0 0 1 0 3.6h-.6"/>',
    gravel:'<path d="M3 19h18"/><path d="M5.5 16.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5"/><path d="M12 16.5c0-1.9 1.6-3.5 3.5-3.5S19 14.6 19 16.5"/><circle cx="8" cy="9" r="1.2"/><circle cx="14" cy="7" r="1.2"/><circle cx="18" cy="10" r="1"/>',
    tt:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2.5"/><path d="M10 2.5h4M12 2.5V6"/>',
    mountain:'<path d="m2.5 20 7-12 4.5 7 2.5-3.5 5 8.5z"/><path d="m8 10.5 1.5 1.5 1.5-1.5"/>',
    other:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="m6 16 4-7h6l2 7M10 9l3 7h-3M9 6.5h3"/>'};
  const catType=name=>{const n=String(name).toLowerCase();return /mountain|mtb|山/.test(n)?'mountain':/gravel|礫/.test(n)?'gravel':/\btt\b|tri|計時|三鐵/.test(n)?'tt':/road|公路/.test(n)?'road':'other'};
  const catSvg=(name,px)=>`<svg class="eq-cat-icon" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAT_ICON[catType(name)]}</svg>`;
  const catList=()=>{if(routeOf()!=='categories')return;const grid=root.querySelector('#records .grid-categories');if(!grid)return;
    const cards=[...grid.querySelectorAll('article.card[data-row]')],cats=(api&&api.items)?api.items('categories'):[],frames=(api&&api.items)?api.items('frames'):[];
    const rows=cards.map(c=>{const id=c.dataset.row,it=cats.find(x=>x.id===id)||{},img=c.querySelector('.category-cover img');return{id,name:it.name||c.querySelector('h2,h3')?.textContent.trim()||id,n:frames.filter(f=>f.categoryId===id).length,img:img?img.getAttribute('src'):''}});
    const sig=eqText('en','zh')+'|'+rows.map(r=>[r.id,r.name,r.n,r.img].join('~')).join('|');let t=root.querySelector('#records table.eq-cat-list');if(t&&t.dataset.sig===sig)return;
    const box=root.querySelector('#records')?.parentElement;if(box&&!box.classList.contains('card'))box.classList.add('card');const tb=box&&box.querySelector(':scope>.toolbar');if(tb&&tb.hasAttribute('style'))tb.removeAttribute('style');/* same white card around toolbar + list as Pedals */
    if(!t){t=document.createElement('table');t.className='eq-flat eq-cat-list';grid.after(t)}t.dataset.sig=sig;
    t.innerHTML=`<thead><tr><th class="eq-name-th">${eqText('Category','分類')}</th></tr></thead><tbody>${rows.map(r=>`<tr class="is-link" data-row="${eqEsc(r.id)}" tabindex="0" aria-label="${eqEsc(eqText('Preview ','預覽 ')+r.name)}"><td class="eq-thumb-cell"><div class="thumb eq-cat-thumb">${r.img?`<img src="${eqEsc(r.img)}" alt="" loading="lazy">`:catSvg(r.name,32)}</div></td><td class="eq-copy-cell"><div class="frame-tree-copy"><strong class="product-title">${eqEsc(r.name)}</strong><span>${eqEsc(r.id)} · ${r.n} ${r.n===1?eqText('frame','款車架'):eqText('frames','款車架')}</span></div></td></tr>`).join('')}</tbody>`};
  new MutationObserver(catList).observe(root,{childList:true,subtree:true});
  /* the category preview panel links to its frames: Frames opens with the Category filter set */
  const catGo=()=>{if(routeOf()!=='categories')return;const p=root.querySelector('.item-panel');if(!p||p.querySelector('[data-cat-frames]'))return;const id=p.querySelector('.drawer-head .badge-label')?.textContent.trim(),info=p.querySelector('.frame-summary>div:last-child');if(!id||!info)return;
    const n=((api&&api.items)?api.items('frames'):[]).filter(f=>f.categoryId===id).length;if(!n)return;
    info.insertAdjacentHTML('beforeend',`<button type="button" class="btn frame-panel-edit" data-cat-frames="${eqEsc(id)}">${eqText(`View ${n} ${n===1?'frame':'frames'}`,`查看 ${n} 款車架`)}</button>`)};
  /* the preview panel shows the same icon as the list */
  const catPic=()=>{if(routeOf()!=='categories')return;const p=root.querySelector('.item-panel'),old=p&&p.querySelector('.frame-image>svg:not(.eq-cat-icon)');if(!old)return;
    old.parentElement.classList.add('eq-cat-pic');old.outerHTML=catSvg(p.querySelector('.frame-summary h2')?.textContent||'',64)};
  new MutationObserver(catPic).observe(root,{childList:true,subtree:true});
  new MutationObserver(catGo).observe(root,{childList:true,subtree:true});
  /* (2026-12-15) no Chinese in the English UI: a two-language name the DCF word list doesn't know ("Gravel Bike 礫石車")
     shows its English half, in text and in option labels (data stays as typed) */
  const BI=/^(\s*[^\u3400-\u9fff]*[A-Za-z][^\u3400-\u9fff]*?)\s+[\u3400-\u9fff][\u3400-\u9fff\s／/·・]*$/;
  const biPass=()=>{if((localStorage.getItem('fitting-ui-language')||'en')!=='en')return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
    while(n=tw.nextNode()){const v=n.nodeValue;if(v&&/[\u3400-\u9fff]/.test(v)&&BI.test(v)&&!n.parentElement?.closest('script,style,code,textarea,.audit-msg'))n.nodeValue=v.replace(BI,'$1')}
    /* screen-reader labels and tooltips that quote such a name mid-sentence ("Show every frame in Gravel Bike 礫石車 in the App") */
    root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(el=>{for(const a of ['aria-label','title','placeholder']){const v=el.getAttribute(a);if(v&&/[A-Za-z]/.test(v)&&/[\u3400-\u9fff]/.test(v)){const t=v.replace(/\s+[\u3400-\u9fff][\u3400-\u9fff／/·・]*/g,'');if(t!==v&&!/[\u3400-\u9fff]/.test(t))el.setAttribute(a,t)}}})};
  let biQ=false;new MutationObserver(()=>{if(biQ)return;biQ=true;setTimeout(()=>{biQ=false;biPass()},0)}).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']});
  /* (2026-12-15, review Equipment 6) the preview panel's header works like the Algorithms header: Edit, then ⋯ with the red Delete
     (it asks once before deleting), then close. ⋯ has no box, like X, and there is no divider (2026-12-16 review Candace 1). The page's own Edit button is moved there, so it keeps its handler. */
  const delBtn=()=>{const r=routeOf();if(!['frames','pedals','saddles','categories'].includes(r))return;const p=root.querySelector('.drawer.frame-panel');if(!p||p.querySelector('.eq-head-acts'))return;
    const edit=p.querySelector('.frame-panel-edit:not([data-cat-frames])'),x=p.querySelector('#close-drawer'),id=p.querySelector('.drawer-head .badge-label')?.textContent.trim();if(!edit||!id||!x)return;
    const name=edit.textContent.trim(),acts=document.createElement('div');acts.className='eq-head-acts';x.before(acts);edit.classList.remove('frame-panel-edit');
    /* the list binds its own click to every [data-edit] when it redraws (search, filter): that opened the form without its
       back arrow, so the panel's button must not match. It keeps the click it already has. */
    edit.removeAttribute('data-edit');edit.setAttribute('aria-label',name);edit.textContent=eqText('Edit','編輯');acts.append(edit);
    edit.insertAdjacentHTML('afterend',`<details class="action-menu eq-more"><summary aria-label="${eqText('More actions','更多操作')}">⋯</summary><div class="action-popover">${r==='frames'?(()=>{const f=api.items('frames').find(x=>x.id===id);return f?`<button type="button" data-eq-dup="${eqEsc(id)}">${eqText(`Duplicate to ${Number(f.modelYear)+1}`,`複製到 ${Number(f.modelYear)+1} 年`)}</button>`:''})():''}<button type="button" class="danger" data-eq-del="${eqEsc(id)}">${eqText('Delete','刪除')}</button></div></details>`)};
  /* open the groups around a frame and bring its row into view */
  const rowShow=id=>requestAnimationFrame(()=>{const r=root.querySelector(`#records .frame-tree-leaf[data-row="${CSS.escape(id)}"]`);if(!r)return;for(let d=r.closest('details');d;d=d.parentElement.closest('details'))d.open=true;r.scrollIntoView({block:'center'})});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-eq-dup]');if(!b)return;const c=api.dupFrame(b.dataset.eqDup);if(!c)return;
    const nm=`${c.name} · ${c.year}`;
    rowShow(c.id);
    if(c.exists){api.toastLink(eqText(`${nm} already exists`,`${nm} 已經存在`));return}
    api.toastLink(eqText(`${nm} created as Hidden. Edit what changed`,`已建立 ${nm}，先設為 Hidden。請修改有變的地方`),eqText('Edit','編輯'),()=>api.editFrame(c.id))});
  const moreShut=()=>{const d=root.querySelector('.eq-more[open]');if(d)d.open=false;return d};
  root.addEventListener('click',e=>{const d=root.querySelector('.eq-more[open]');if(d&&(!d.contains(e.target)||e.target.closest('.action-popover button')))d.open=false});
  document.addEventListener('click',e=>{if(e.composedPath()[0].getRootNode()!==root)moreShut()});
  /* Esc closes the open menu first, not the panel */
  root.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const d=moreShut();if(d){e.preventDefault();e.stopImmediatePropagation();d.querySelector('summary').focus()}},true);
  new MutationObserver(delBtn).observe(root,{childList:true,subtree:true});
  /* (2026-12-15) "8 frames match · Clear" sits in the toolbar right after the last filter, not on a row of its own.
     #list-count keeps its id, so the page still fills it in; it stays empty (hidden) while nothing is filtered */
  const resInBar=()=>{const lc=root.querySelector('#list-count.list-result');if(!lc)return;const tb=lc.previousElementSibling;
    if(!tb||!tb.classList.contains('toolbar'))return;const act=tb.querySelector(':scope>.toolbar-actions');act?tb.insertBefore(lc,act):tb.appendChild(lc);lc.classList.add('eq-res-inbar')};
  new MutationObserver(resInBar).observe(root,{childList:true,subtree:true});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-eq-del]');if(!b||!api)return;const r=routeOf(),id=b.dataset.eqDel;
    /* a deleted category's group assignments (Assign all on that category row) go with it; the frames keep their own values */
    api.deleteItem(r,id,()=>{if(r!=='categories')return;let ch=false;for(const k of ['chart','algo'])for(const key of Object.keys(GA[k]))if(key.split('/')[3]===id){delete GA[k][key];ch=true}if(ch)gaSave()})});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cat-frames]');if(!b)return;const id=b.dataset.catFrames;root.querySelector('#close-drawer')?.click();location.hash='#frames';
    let tries=0;const set=()=>{const s=root.querySelector('#cat-filter');if(!s||routeOf()!=='frames'){if(++tries<40)setTimeout(set,50);return}s.value=id;s.dispatchEvent(new Event('change',{bubbles:true}))};setTimeout(set,50)});
  /* frame summary line "2026 · Road · Bike" → "Bicycle", matching the Bike type options */
  const bikeWord=()=>{root.querySelectorAll('.frame-summary .sub, .frame-summary p').forEach(el=>{for(const n of el.childNodes)if(n.nodeType===3&&/(^|·\s*)Bike\s*$/.test(n.textContent))n.textContent=n.textContent.replace(/Bike(\s*)$/,'Bicycle$1')})};
  new MutationObserver(bikeWord).observe(root,{childList:true,subtree:true,characterData:true});
  /* Frame image: the "Replace image" link is hidden, so clicking the image itself replaces it */
  root.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#image-tile');if(!t)return;const v=root.querySelector('input[name="imageURL"]'),rep=root.querySelector('#replace-image');if(v&&v.value&&rep)rep.click()});
  root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-eq-ebike]');if(!b)return;const f=b.closest('form'),cb=f&&f.querySelector('[name=isEbike]');if(!cb)return;const v=b.dataset.eqEbike==='ebike';
    b.parentElement.querySelectorAll('[data-eq-ebike]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
    if(cb.checked!==v){cb.checked=v;cb.dispatchEvent(new Event('input',{bubbles:true}));cb.dispatchEvent(new Event('change',{bubbles:true}))}});
  /* Image (frames, categories): "Replace image" and "Remove" under the picture once there is one */
  const imgLinks=()=>{const rep=root.querySelector('form#edit-form #replace-image');if(!rep)return;let rm=rep.parentElement.querySelector('#remove-image');
    if(!rm){rep.insertAdjacentHTML('afterend',`<button type="button" class="link-btn eq-link-danger" id="remove-image" hidden>${eqText('Remove','移除')}</button>`);rm=rep.parentElement.querySelector('#remove-image')}
    if(rm.hidden!==rep.hidden)rm.hidden=rep.hidden};
  new MutationObserver(imgLinks).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  root.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#remove-image,#replace-image');if(!t)return;const r=routeOf();
    if(t.id==='replace-image')return;
    const v=root.querySelector('form#edit-form input[name="imageURL"]');if(!v)return;v.value='';v.dispatchEvent(new Event('input',{bubbles:true}));if(api&&api.preview)api.preview('')});
  render();
  /* load the DCF code up front so the banner has its numbers on every page */
  load().then(()=>{if(!isDcf(routeOf()))render();else{headerMenus();critAlert()}});
})();
