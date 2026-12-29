/* Audit Center, version B (2026-12-28): a demo next to the current one, to get empty geometry values filled in fast.
   Only on with ?audit=b in the address. Without it nothing here runs and the site is as before.
   - Every time the site opens with values missing: a large modal with the number and the bikes. Start fixing, or Later.
   - Then in the same modal, one value at a time: where it is on the photo of the bike, one field, the same value in the other sizes. Enter saves and goes on.
   - After Later: a red bar at the bottom of every page until nothing is missing. Nothing left: the modal says so in green.
   Only values that make a critical issue count, so the bar and the number on the Audit Center tab always go together.
   ?audit=b&restart=1 empties the values that were filled in here, to show it again.
   The data comes from dcf-bridge.js: api.focusList, focusOthers, focusSave, focusUndo. */
(function(){
  const Q=new URLSearchParams(location.search);if(Q.get('audit')!=='b')return;
  const LOG='fitting-audit-b-filled';
  const T=(en,zh)=>(localStorage.getItem('fitting-ui-language')||'en')==='en'?en:zh;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
  const log=()=>{try{return JSON.parse(localStorage.getItem(LOG))||[]}catch{return []}};
  let api=null,started=false,saved=false,wasEditing=false,box=null,queue=[],at=0,timer=0;

  /* ---------- the bike drawing: the part that is asked for is drawn on top in red ---------- */
  const PART={stack:'<path class="af-thin" d="M225 128H352"/><path d="M225 285V128M213 285h24M213 128h24"/>',
    reach:'<path class="af-thin" d="M225 285V128"/><path d="M225 128H352M225 116v24M352 116v24"/>',
    seattubeangle:'<path class="af-thin" d="M225 285H130"/><path d="M225 285L188 136"/><path d="M165 285A60 60 0 0 1 210.500 226.800"/>',
    headtubeangle:'<path class="af-thin" d="M394 270H300"/><path d="M352 128L394 270"/><path d="M334 270A60 60 0 0 1 377 212.500"/>',
    seattubelength:'<path d="M225 285L188 136"/>',seatpost:'<path d="M188 136L177 92"/>',saddle:'<path d="M142 88Q176 78 214 88"/>',crank:'<path d="M225 285L272 300M260 300h26"/>',
    spacer:'<path d="M352 128L346 108M338 128h28M332 108h28"/>',stem:'<path d="M346 108L386 98"/>',handlebar:'<path d="M386 98H410Q430 100 424 122Q416 142 394 138"/>',brake:'<path d="M414 99Q428 84 434 92L428 124"/>'};
  const partOf=n=>{const k=n.toLowerCase().replace(/[^a-z]/g,'');return PART[k]||(/^seatpost/.test(k)?PART.seatpost:/^saddle/.test(k)?PART.saddle:/^crank/.test(k)?PART.crank:/spacer|headset/.test(k)?PART.spacer:/^stem/.test(k)?PART.stem:/^handlebar/.test(k)?PART.handlebar:/^brake/.test(k)?PART.brake:'')};
  const bike=n=>`<svg class="af-bike" viewBox="20 60 480 310" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="af-lines"><circle cx="120" cy="270" r="84"/><circle cx="402" cy="270" r="84"/><path d="M120 270L225 285L188 136L120 270M192 150L356 142L225 285M352 128L370 190L402 270M188 136L177 92M142 88Q176 78 214 88M352 128L346 108L386 98H410Q430 100 424 122Q416 142 394 138M225 285L272 300"/><circle cx="225" cy="285" r="14"/></g><g class="af-part">${partOf(n)}</g></svg>`;
  const tick='<svg class="af-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="m5 12.500 4.500 4.500L19 7"/></svg>';
  /* ---------- the real photo, with the measurement drawn on it. Points read off each photo (960 x 640):
     bb bottom bracket, st top of the seat tube, sc under the saddle, sa sb saddle ends, ht hb head tube top and bottom,
     sm stem at the steerer, cl handlebar clamp, hd brake hood, cr end of the crank. A photo that is not listed shows without a line ---------- */
  const K=['bb','st','sc','sa','sb','ht','hb','sm','cl','hd','cr'],PTS={
    'FR-001':'434,445 380,228 333,92 270,66 387,70 622,178 645,243 618,162 660,155 745,142 518,445',
    'FR-002':'442,438 372,205 340,108 280,82 389,87 623,180 642,245 608,165 650,157 732,145 516,438',
    'FR-003':'435,421 378,213 345,118 286,88 397,100 616,150 640,215 610,130 650,126 708,95 516,421',
    'FR-004':'428,458 372,203 364,100 315,68 430,84 648,188 665,245 645,140 680,180 765,178 513,458',
    'FR-005':'438,427 385,210 345,105 273,84 392,92 620,160 648,226 615,142 665,132 737,118 522,427',
    'FR-006':'413,408 395,242 345,115 295,97 396,100 612,148 630,192 600,135 622,118 645,132 486,408',
    'FR-007':'437,434 375,215 335,100 268,70 398,84 618,162 638,228 608,145 662,128 740,110 520,434',
    'FR-008':'437,419 382,216 348,122 286,94 405,106 622,160 640,218 612,145 645,132 668,148 514,419',
    'FR-009':'437,431 382,218 343,102 281,79 393,87 620,172 638,225 612,158 655,148 725,130 516,431',
    'FR-010':'358,579 269,236 270,62 - - 652,222 680,312 652,165 680,205 775,208 -',
    'FR-011':'423,398 378,225 330,122 274,104 381,112 612,130 628,172 608,118 622,110 640,122 496,398',
    'FR-012':'417,391 380,235 360,125 307,105 418,110 608,150 625,190 602,130 600,110 620,125 486,392',
    'FR-013':'437,431 386,225 348,102 286,75 402,85 622,172 642,232 615,158 660,150 730,132 518,431',
    'FR-014':'442,426 390,225 348,108 286,84 405,95 622,158 640,225 612,145 655,140 722,120 519,426',
    'FR-015':'437,418 390,222 352,115 289,92 405,103 622,160 645,222 612,142 655,133 725,112 519,418',
    'FR-016':'441,423 398,245 368,138 306,110 430,116 625,168 645,220 615,138 655,130 700,100 516,422'};
  function mark(img,field){const id=(String(img).match(/assets\/bikes\/(FR-\d+)\.webp/)||[])[1];if(!PTS[id])return '';
    const P={};PTS[id].split(' ').forEach((v,i)=>{if(v!=='-')P[K[i]]=v.split(',').map(Number)});
    const {bb,st,sc,sa,sb,ht,hb,sm,cl,hd,cr}=P,k=field.toLowerCase().replace(/[^a-z]/g,''),L=(a,b)=>a&&b?`M${a}L${b}`:'';
    /* a line with a small bar across both ends */
    const M=(a,b)=>{if(!a||!b)return '';const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*14,ny=(b[0]-a[0])/d*14,e=p=>`M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}`;return L(a,b)+e(a)+e(b)};
    /* the angle between a tube and the ground, at its lower end */
    const G=(c,top)=>{const d=Math.hypot(top[0]-c[0],top[1]-c[1]),r=80,b=[c[0]+(top[0]-c[0])/d*r,c[1]+(top[1]-c[1])/d*r];return {main:L(c,top)+`M${c[0]-r} ${c[1]}A${r} ${r} 0 0 1 ${b}`,thin:L(c,[c[0]-150,c[1]])}};
    let main='',thin='';
    if(k==='stack'){main=M(bb,[bb[0],ht[1]]);thin=L([bb[0],ht[1]],ht)}
    else if(k==='reach'){main=M([bb[0],ht[1]],ht);thin=L(bb,[bb[0],ht[1]])}
    else if(k==='seattubeangle')({main,thin}=G(bb,st));
    else if(k==='headtubeangle'){const t=170/(hb[1]-ht[1]);({main,thin}=G([ht[0]+(hb[0]-ht[0])*t,ht[1]+170],ht))}
    else if(k==='seattubelength')main=M(bb,st);
    else if(k==='headtubelength')main=M(ht,hb);
    else if(k==='toptubelength')main=M(st,ht);
    else if(/^seatpost/.test(k))main=M(st,sc);
    else if(/^saddle/.test(k))main=M(sa,sb);
    else if(/^crank/.test(k))main=M(bb,cr);
    else if(/spacer|headset/.test(k))main=M(ht,sm);
    else if(/^stem/.test(k))main=M(sm,cl);
    else if(/^handlebar/.test(k))main=M(cl,hd);
    else if(/^brake/.test(k))main=`M${hd[0]-30} ${hd[1]+20}a34 34 0 1 1 68 0a34 34 0 1 1 -68 0`;
    return main?`<svg class="af-mark" viewBox="0 0 960 640" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="af-halo" d="${main}"/>${thin?`<path class="af-halo af-dash" d="${thin}"/><path class="af-dash" d="${thin}"/>`:''}<path class="af-line" d="${main}"/></svg>`:''}
  const art=x=>x.img?`<div class="af-photo"><img src="${E(x.img)}" alt="">${mark(x.img,x.field)}</div>`:bike(x.field);
  const bikesOf=list=>[...new Map(list.map(x=>[x.id,x])).values()];
  const nVal=n=>T(`${n===1?'missing value':'missing values'}`,'格數值沒填');
  const nBike=n=>T(` on ${n} ${n===1?'bike':'bikes'}`,`，共 ${n} 台車`);
  /* while a bike is being edited the bar is away: the form has its own count, and saving it would write over what is filled in here */
  const editing=()=>!!document.getElementById('dcf-host')?.shadowRoot.querySelector('#edit-form');

  /* ---------- the red bar on every page ---------- */
  function bar(){const list=editing()?[]:api.focusList();let b=document.querySelector('.af-bar');
    document.documentElement.style.setProperty('--eq-bar',list.length?'56px':'0px');document.body.classList.toggle('af-has-bar',!!list.length);
    if(!list.length){b&&b.remove();return}
    if(!b){b=document.createElement('aside');b.className='af-bar';document.body.append(b);b.addEventListener('click',e=>{if(e.target.closest('button'))start()})}
    const n=list.length,html=`<p><strong>${n} ${nVal(n)}</strong>${nBike(bikesOf(list).length)}</p><button type="button" class="btn">${T('Fill in now','現在補齊')}</button>`,key=n+html;
    if(b.dataset.key!==key){b.dataset.key=key;b.innerHTML=html;b.setAttribute('aria-label',T('Missing values','缺少的數值'))}}

  /* ---------- the modal ---------- */
  function open(){if(!box){box=document.createElement('dialog');box.className='af';document.body.append(box);
      box.addEventListener('cancel',e=>{e.preventDefault();close()});
      box.addEventListener('click',e=>{const b=e.target.closest('[data-af]');if(b)act(b.dataset.af)});
      box.addEventListener('submit',e=>{e.preventDefault();submit()});
      box.addEventListener('input',()=>{const i=box.querySelector('#af-value');say('');queue[at].sure='';const c=box.querySelector('.af-now strong');if(c)c.textContent=i.value.trim()||'?'})}
    if(!box.open){box.showModal();document.body.classList.add('af-on')}}
  function close(){clearTimeout(timer);if(!box||!box.open)return;box.close();document.body.classList.remove('af-on');if(saved){saved=false;render()}bar()}
  function paint(cls,html,label){open();box.className='af '+cls;box.setAttribute('aria-label',label);box.innerHTML=html;box.scrollTop=0;box.querySelector('[autofocus]')?.focus()}

  function intro(){const list=api.focusList(),bikes=bikesOf(list);if(!list.length)return;
    paint('af-intro',`<div class="af-mid"><div class="af-head"><strong class="af-num">${list.length}</strong><h1>${nVal(list.length)}${nBike(bikes.length)}</h1><p>${T('Fitting results may be wrong until they are filled in.','補齊之前，Fitting 結果可能不正確。')}</p></div>
      <ul class="af-bikes">${bikes.slice(0,4).map(b=>{const n=list.filter(x=>x.id===b.id).length;return `<li><img src="${E(b.img)}" alt=""><strong>${E(b.name)}</strong><span>${T(`${n} missing`,`缺 ${n} 格`)}</span></li>`}).join('')}</ul>
      <div class="af-acts"><button type="button" class="af-link" data-af="close">${T('Later','稍後')}</button><button type="button" class="btn primary af-big" data-af="start" autofocus>${T('Start fixing','開始補齊')}</button></div></div>`,T('Missing values','缺少的數值'))}
  function start(){queue=api.focusList();at=0;queue.length?ask():null}
  const left=()=>queue.filter(x=>x.value===undefined);

  /* where you are: up to five values are named steps, more are a count with a bar */
  function steps(done){const n=queue.length,label=T(`${at+1} of ${n}`,`第 ${at+1} 格，共 ${n} 格`);
    if(n<=5)return `<ol class="af-steps" aria-label="${label}">${queue.map((q,i)=>`<li class="${[q.value!==undefined&&'is-done',i===at&&'is-now'].filter(Boolean).join(' ')}"${i===at?' aria-current="step"':''}><b><i>${i+1}</i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></b><span>${E(q.field)}</span></li>`).join('')}</ol>`;
    return `<div class="af-count"><span class="af-step">${label}</span><span class="af-track" role="progressbar" aria-label="${T('Values filled in','已補的數值')}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${done}"><i class="is-done" style="flex:${done}"></i><i style="flex:${n-done}"></i></span></div>`}
  function ask(){clearTimeout(timer);const x=queue[at],others=api.focusOthers(x),done=queue.length-left().length;
    const sizes=others.map(o=>o.size===x.size?`<li class="af-now"><span>${E(o.size)}</span><strong>${E(x.value??'?')}</strong></li>`:`<li><span>${E(o.size)}</span><strong>${E(o.value||'–')}</strong></li>`).join('');
    paint('af-ask',`<header class="af-top"><div class="af-title"><h2>${T('Fill in missing values','補齊缺少的數值')}</h2><button type="button" class="icon-btn" data-af="close" aria-label="${T('Close','關閉')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>${steps(done)}</header>
      <div class="af-split"><div class="af-art">${art(x)}${tick}<p class="af-art-done" role="status"></p></div>
      <form class="af-form" id="af-form" novalidate><div class="af-who"><strong>${E(x.name)} · ${E(x.year)}</strong><span>${T('Size','尺寸')} ${E(x.size)}</span></div>
        <label class="af-label" for="af-value">${E(x.field)}</label>
        <div class="af-input"><input id="af-value" type="text" inputmode="${/angle/i.test(x.field)?'text':'decimal'}" autocomplete="off" value="${E(x.value??'')}" aria-describedby="af-msg" autofocus><span>${E(x.unit)}</span></div><p class="af-msg" id="af-msg" role="alert"></p>
        ${others.length>1?`<p class="af-sub">${T('Other sizes','其他尺寸')}</p><ul class="af-sizes">${sizes}</ul>`:''}</form></div>
      <footer class="af-foot">${at?`<button type="button" class="btn af-big" data-af="back">${T('Back','上一格')}</button>`:''}<button type="button" class="af-link" data-af="skip">${T('Skip','跳過')}</button><button type="submit" form="af-form" class="btn primary af-big">${left().filter(q=>q!==x).length?T('Save and next','儲存，下一格'):T('Save','儲存')}</button></footer>`,`${x.name} ${x.size} ${x.field}`);
    box.querySelector('#af-value').select()}
  const say=(t,kind='')=>{const m=box.querySelector('#af-msg'),i=box.querySelector('#af-value');if(!m)return;m.textContent=t;m.className='af-msg '+kind;i.setAttribute('aria-invalid',String(kind==='is-bad'))};
  /* a typing slip (5280 for 528): far outside the other sizes asks once more, the same number again saves it */
  function odd(x,v){const n=api.focusOthers(x).filter(o=>o.size!==x.size&&o.value!=='').map(o=>Number(o.value)).filter(Number.isFinite);if(n.length<2)return '';
    const lo=Math.min(...n),hi=Math.max(...n);if(lo<=0||(v>=lo*.8&&v<=hi*1.2))return '';return lo===hi?String(lo):T(`${lo} to ${hi}`,`${lo} 到 ${hi}`)}
  function submit(){const x=queue[at],i=box.querySelector('#af-value');if(!i||box.classList.contains('is-saved'))return;const v=i.value.trim();
    if(!v){say(T('Enter a value, or skip it for now.','請填數值，或先跳過。'),'is-bad');i.focus();return}
    if(!/^-?\d+(\.\d+)?$/.test(v)){say(T('Enter a number.','請填數字。'),'is-bad');i.focus();return}
    const range=odd(x,Number(v));if(range&&x.sure!==v){x.sure=v;say(T(`Other sizes are ${range}. Save again if ${v} is right.`,`其他尺寸是 ${range}。如果 ${v} 正確，請再按一次儲存。`),'is-odd');i.focus();return}
    if(!api.focusSave(x,v)){say(T('Unable to save. Export a backup first.','無法儲存，請先匯出備份。'),'is-bad');return}
    saved=true;x.value=v;const l=log().filter(o=>!(o.id===x.id&&o.size===x.size&&o.field===x.field));l.push({id:x.id,size:x.size,field:x.field,value:v});localStorage.setItem(LOG,JSON.stringify(l));fresh();
    /* the bike turns green; its last value says so and stays a little longer */
    const whole=!queue.some(q=>q.id===x.id&&q.value===undefined);
    box.classList.add('is-saved');box.querySelector('.af-art-done').textContent=whole?T(`${x.name} is complete`,`${x.name} 補齊了`):'';
    box.querySelector('.af-steps')?.children[at]?.classList.add('is-done');timer=setTimeout(next,whole?1300:650)}
  /* the next one that is still empty: after this one first, then from the start */
  function next(){clearTimeout(timer);const i=queue.findIndex((q,k)=>k>at&&q.value===undefined);if(i>=0){at=i;return ask()}end()}
  function end(){const n=left().length,bikes=bikesOf(queue);
    if(n)return paint('af-intro',`<div class="af-mid"><div class="af-head"><strong class="af-num">${n}</strong><h1>${T(`${n===1?'value':'values'} still missing`,'格還沒補')}</h1><p>${T(`${queue.length-n} of ${queue.length} filled in.`,`已補 ${queue.length-n} 格，共 ${queue.length} 格。`)}</p></div><div class="af-acts"><button type="button" class="af-link" data-af="close">${T('Later','稍後')}</button><button type="button" class="btn primary af-big" data-af="again" autofocus>${T('Go back to skipped','回到跳過的')}</button></div></div>`,T('Missing values','缺少的數值'));
    paint('af-intro af-ok',`<div class="af-mid"><div class="af-head">${tick}<h1>${T('All values filled in','全部補齊了')}</h1></div><ul class="af-bikes">${bikes.slice(0,4).map(b=>`<li><img src="${E(b.img)}" alt=""><strong>${E(b.name)}</strong><span>${T('Complete','已補齊')}</span></li>`).join('')}</ul><div class="af-acts"><button type="button" class="btn primary af-big" data-af="close" autofocus>${T('Done','完成')}</button></div></div>`,T('All values filled in','全部補齊了'))}
  function act(k){if(box.classList.contains('is-saved'))return;
    if(k==='close')close();else if(k==='start')start();else if(k==='skip'){next()}else if(k==='back'){at--;ask()}else if(k==='again'){at=queue.findIndex(q=>q.value===undefined);ask()}}
  /* the other pages keep their own copy of the frames: read it again after a save */
  function fresh(){try{const d=JSON.parse(localStorage.getItem('fitting-workspace-preview-v1'));if(d&&Array.isArray(d.frames))db=d}catch{}}

  window.auditFocus={sync(a){api=a;if(!started){started=true;
      if(Q.has('restart')){api.focusUndo(log());localStorage.removeItem(LOG);fresh();Q.delete('restart');history.replaceState(history.state,'',location.pathname+'?'+Q+location.hash)}
      new MutationObserver(()=>{const on=editing();if(on!==wasEditing){wasEditing=on;bar()}}).observe(document.getElementById('dcf-host').shadowRoot,{childList:true,subtree:true});
      setTimeout(()=>{bar();intro()})}
    else if(!box||!box.open)bar()},
    /* "Fix next issue" on the Audit Center page opens this too, unless what is left is not an empty value */
    start(){if(!api||!api.focusList().length)return false;start();return true}};
})();
