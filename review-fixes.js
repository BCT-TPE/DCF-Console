/* 2026-12-14 Review fixes for Rules Library and Fitting Workspace (manager review: Candace 12–18, Rules 8–9, Workspace 2–5).
   Rules 2–7 live in rules-versions.js; this file adds the site-wide tooltip, stable demo IDs, the Body Dimension crosshair
   and the Workspace layout changes. Workspace pages re-render parts of themselves often, so the Workspace changes are
   applied by one observer and are safe to run again. */
(function(){
const L=localized;

/* ---------- Rules 9: readable, fixed IDs for the seeded "Method A" algorithms (they used Date.now()) ---------- */
(function stableIds(){if(typeof studio!=='object'||!studio?.algorithms)return;let changed=false;const taken=new Set(studio.algorithms.map(a=>a.id));
  for(const a of studio.algorithms){const m=/^ALG-(\w+)-\d{10,}-\w+$/.exec(a.id);if(!m)continue;
    const base='ALG-'+m[1].toUpperCase()+'-'+String(a.name||'').replace(/^.*?(Method\s+\w+)$/i,'$1').toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'');let id=base,i=2;while(taken.has(id))id=base+'-'+i++;
    taken.add(id);for(const x of studio.assignments||[])if(x.algorithmId===a.id)x.algorithmId=id;if(S&&S.id===a.id)S.id=id;a.id=id;changed=true}
  if(changed&&typeof saveStudio==='function')saveStudio()})();

/* ---------- Rules 8: any text cut off with "…" shows its full text in the dark tooltip ---------- */
const tip=document.createElement('div');tip.className='rf-tip';tip.setAttribute('role','tooltip');document.body.append(tip);let tipFor=null;
const cut=el=>{for(let n=el,i=0;n&&n!==document.body&&i<4;n=n.parentElement,i++){if(n.matches('input,textarea,select,.ui-select-menu *'))return null;const c=getComputedStyle(n);if(c.textOverflow==='ellipsis'&&n.scrollWidth>n.clientWidth+1)return n}return null};
const tipOver=e=>{const tg=e.composedPath()[0],own=tg instanceof Element?tg.closest('[data-rf-tip]'):null,n=own||(tg instanceof Element?cut(tg):null);if(n===tipFor)return;tipFor=n;if(!n){tip.classList.remove('on');return}
  tip.textContent=own?own.dataset.rfTip:n.textContent.trim();tip.style.left='0px';tip.style.top='0px';tip.classList.add('on');const r=n.getBoundingClientRect(),t=tip.getBoundingClientRect();
  let x=r.left+r.width/2-t.width/2;x=Math.max(8,Math.min(innerWidth-t.width-8,x));let y=r.top-t.height-8;if(y<8)y=r.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px'};
document.addEventListener('mouseover',tipOver);
addEventListener('scroll',()=>{tip.classList.remove('on');tipFor=null},true);

/* ---------- Candace 12: Body Dimension table crosshair (row + column light blue, the cell itself white on blue) ---------- */
const clearCross=t=>t.querySelectorAll('.rf-row,.rf-col,.rf-cross').forEach(c=>c.classList.remove('rf-row','rf-col','rf-cross'));
document.addEventListener('mouseover',e=>{const td=e.target.closest?.('.body-data39 tbody td');const t=e.target.closest?.('.body-data39 table');
  if(!td){if(t)clearCross(t);return}if(td.classList.contains('rf-cross'))return;const tb=td.closest('table');clearCross(tb);const i=td.cellIndex;
  [...td.parentElement.cells].forEach(c=>c.classList.add('rf-row'));for(const row of tb.rows){const c=row.cells[i];if(c)c.classList.add('rf-col')}td.classList.add('rf-cross')});
document.addEventListener('mouseout',e=>{const t=e.target.closest?.('.body-data39 table');if(t&&!t.contains(e.relatedTarget))clearCross(t)});

/* ---------- dropdown search box: dcf/ui-select.js writes "搜尋" in every language. It focuses the box as the menu opens,
   so it is corrected as soon as the box appears (main page and the Equipment shadow root) ---------- */
const fixSearch=r=>r.querySelectorAll('.ui-select-search input').forEach(i=>{const p=L('Search','搜尋','搜索'),a=L('Search options','搜尋選項','搜索选项');if(i.placeholder!==p)i.placeholder=p;if(i.getAttribute('aria-label')!==a)i.setAttribute('aria-label',a)});
const watchSearch=r=>{new MutationObserver(()=>fixSearch(r)).observe(r,{childList:true,subtree:true,attributes:true,attributeFilter:['placeholder','aria-label']});fixSearch(r)};
watchSearch(document.body);
/* the Equipment pages live in #dcf-host's shadow root, created by dcf-bridge.js after this file loads */
(function hostWatch(){const h=document.getElementById('dcf-host');if(h&&h.shadowRoot){watchSearch(h.shadowRoot);/* moving the mouse between two things inside the shadow root fires no event out here, so tooltips listen in there too */h.shadowRoot.addEventListener('mouseover',tipOver)}else setTimeout(hostWatch,200)})();

/* ---------- Workspace 6: the custom menu lists options only, so the frame menu gets its year headings, its grey "No size chart"
   tags, and no "Select a frame" row. The menu redraws its list on every search, so this runs after each redraw ---------- */
const frameMenu=()=>{const menu=document.querySelector('body>.ui-select-menu');if(!menu)return;const sel=document.querySelector(`.wf-shared .ui-select[aria-controls="${menu.id}"]`)?.parentElement.querySelector('select[name="frameId"]');if(!sel)return;
  const ul=menu.querySelector('ul');if(!ul||ul.querySelector('.ui-select-group'))return;let last=null;
  ul.querySelectorAll('li[data-i]').forEach(li=>{const o=sel.options[+li.dataset.i];if(!o)return;if(!o.value){li.classList.add('rf-off');return}
    const g=o.parentElement.label;if(g&&g!==last){last=g;li.insertAdjacentHTML('beforebegin',`<li class="ui-select-group" role="presentation">${esc(g)}</li>`)}
    if(o.dataset.nochart)li.querySelector('span').insertAdjacentHTML('afterend',`<span class="pill rf-opt-tag">${L('No size chart','未指派尺寸表','未指派尺寸表')}</span>`)});
  /* headings moved the rows down: centre the chosen one again when the menu opens */
  if(!menu.dataset.rf){menu.dataset.rf='1';const on=ul.querySelector('[aria-selected="true"]');if(on)ul.scrollTop=on.offsetTop-ul.offsetTop-(ul.clientHeight-on.offsetHeight)/2}};
new MutationObserver(frameMenu).observe(document.body,{childList:true,subtree:true});

/* step 2 is redrawn on its own (no page render), so its "Assign a size chart" link is bound here */
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-assign-chart]');if(b)window.DcfAssignChart?.(b.dataset.assignChart)});

/* ---------- Fitting Workspace ---------- */
const runAll=()=>document.querySelector('[data-wf-run-all]');
const calcLink=()=>`<button type="button" class="btn link rf-link rf-calc-link">${L('Calculate','計算','计算')}</button>`;
/* (2026-12-18, review Ease of use 7) step 3 failed: say why — no algorithm assigned, no geometry for the chosen size — and link to
   the frame in Bike Catalog, instead of "not calculated yet" */
function stepThreeReason(){const sec=document.getElementById('wf-step-3'),box=sec&&sec.querySelector('#workspace-results .empty');if(!box)return;
  const f=sec.classList.contains('is-error')&&typeof db!=='undefined'&&db.frames.find(x=>x.id===(W.snapshot?.frame?.id||W.input.frameId));
  const size=document.getElementById('workspace-size')?.value||'',g=f&&(f.bikeGeometry||[]).find(x=>x.size===size),noGeo=f&&size&&!(g&&g.fields.some(v=>String(v.value).trim()!==''));
  const noAlgo=f&&!!sec.querySelector('#workspace-algorithms .algorithm-missing');
  const why=[noAlgo&&['algo',L('Assign an algorithm','指派 Algorithm','指派 Algorithm')],noGeo&&['geo',L('Add geometry','填寫 Geometry','填写 Geometry')]].filter(Boolean);
  const key=why.length?f.id+size+why.map(w=>w[0]).join():'';if((box.dataset.rfWhy||'')===key)return;
  if(!box.dataset.rfOrig)box.dataset.rfOrig=box.innerHTML;box.dataset.rfWhy=key;
  if(!why.length){box.innerHTML=box.dataset.rfOrig;return}
  /* same look as step 2's "This frame has no size chart · Assign a size chart →" */
  const h=noAlgo&&noGeo?L(`This frame has no algorithm and no geometry for size ${size}`,`這台車架沒有 Algorithm，${size} 尺寸也沒有 Geometry`,`这台车架没有 Algorithm，${size} 尺寸也没有 Geometry`)
    :noAlgo?L('This frame has no algorithm','這台車架沒有 Algorithm','这台车架没有 Algorithm'):L(`This frame has no geometry for size ${size}`,`這台車架的 ${size} 尺寸沒有 Geometry`,`这台车架的 ${size} 尺寸没有 Geometry`);
  box.innerHTML=`<div class="empty-icon">${icon('bike',20)}</div><h3>${esc(h)}</h3><p class="rf-need-links">${why.map(([k,a])=>`<button type="button" class="go-link" data-frame-need="${k}" data-frame-id="${esc(f.id)}">${esc(a)}${icon('arrow',16)}</button>`).join('')}</p>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-frame-need]');if(b){e.preventDefault();window.DcfFrameNeed?.(b.dataset.frameId,b.dataset.frameNeed)}});
function polishWorkspace(){stepThreeReason();const main=document.querySelector('.wf-shared');if(!main)return;
  /* Candace 14: no "01 /" numbering (the steps below are numbered 1, 2, 3) */
  main.querySelectorAll('h3').forEach(h=>{if(/^\s*\d+\s*\/\s*/.test(h.textContent))h.textContent=h.textContent.replace(/^\s*\d+\s*\/\s*/,'')});
  /* Candace 14: Calculate sits at the bottom right with a hint on the left */
  const run=main.querySelector('.wf-run-all');if(run&&!run.querySelector('.rf-run-hint'))run.insertAdjacentHTML('afterbegin',`<span class="rf-run-hint">${L('Results show in the steps below.','結果會顯示在下方步驟。','结果会显示在下方步骤。')}</span>`);
  /* Candace 4 (applied to Workspace): Gender has two options, so it is the same two-button control as the Body Dimension page.
     The select stays (hidden) as the form value; the buttons set it and fire input/change like a user pick. */
  const gsel=main.querySelector('select[name="gender"]');if(gsel){const wrap=gsel.closest('.ui-select-wrap')||gsel;let seg=wrap.parentElement.querySelector(':scope>.rf-gender');
    if(!seg){seg=document.createElement('div');seg.className='seg39 rf-gender';seg.setAttribute('role','group');seg.setAttribute('aria-label',L('Gender','性別','性别'));wrap.after(seg);
      seg.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b||gsel.value===b.dataset.v)return;gsel.value=b.dataset.v;gsel.dispatchEvent(new Event('input',{bubbles:true}));gsel.dispatchEvent(new Event('change',{bubbles:true}));syncSeg()})}
    wrap.hidden=true;const opts=[...gsel.options].filter(o=>o.value);const sig=opts.map(o=>o.value+'='+o.textContent).join('|');
    if(seg.dataset.sig!==sig){seg.dataset.sig=sig;seg.innerHTML=opts.map(o=>`<button type="button" data-v="${esc(o.value)}" aria-pressed="false">${esc(o.textContent)}</button>`).join('')}
    const syncSeg=()=>seg.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===gsel.value;if(b.classList.contains('active')!==on){b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)}});syncSeg()}
  /* Workspace 2: the bike card lists its sizes as text, not as chips that look clickable */
  main.querySelectorAll('.sizes:not(.rf-sizes-text)').forEach(s=>{const z=[...s.querySelectorAll('.size')].map(x=>x.textContent.trim());if(!z.length)return;s.className='sizes rf-sizes-text';s.textContent=L('Sizes: ','尺寸：','尺寸：')+z.join(' · ')});
  /* Candace 18 (1): step 1 has the same empty state as steps 2 and 3 before Calculate */
  const s1=document.querySelector('#wf-step-1 .wf-sec-body');if(s1&&!s1.querySelector('.rf-step1-empty'))s1.insertAdjacentHTML('afterbegin',`<div class="rf-step1-empty"><div class="empty"><div class="empty-icon">${icon('body',20)}</div><h3>${L('Body dimensions not calculated yet','尚未計算身體尺寸','尚未计算身体尺寸')}</h3><p>${L('Complete the shared input, then select “Calculate.”','完成共用輸入後，選擇「計算」。','完成共享输入后，选择「计算」。')}</p></div></div>`);
  /* Candace 18 (2): "Calculate" in the empty-state text is a link that runs it */
  document.querySelectorAll('.wf-flow .empty p').forEach(p=>{if(p.querySelector('.rf-calc-link'))return;const h=p.innerHTML,re=/[“「"]?(Calculate|計算|计算)\.?[”」"]?/;if(re.test(h)&&/Calculate|計算|计算/.test(p.textContent))p.innerHTML=h.replace(re,m=>calcLink()+(/\./.test(m)?'.':''))});
  /* Workspace 3: show units next to the size-chart ranges (cm, as in Rules Library) */
  document.querySelectorAll('.wf-flow .rank-copy .sub').forEach(s=>{if(s.dataset.rf)return;s.dataset.rf='1';s.innerHTML=s.innerHTML.replace(/((?:Height|身高|Inseam)\s+[\d.]+\s*[–-]\s*[\d.]+)(?!\s*cm)/g,'$1 cm')});
  /* Workspace 2: when the size differs from step 2's suggestion, offer a Reset */
  document.querySelectorAll('.wf-size.is-diff').forEach(n=>{if(n.querySelector('.rf-size-reset'))return;const m=/(?:suggests|建議)\s*([A-Z0-9]+)/.exec(n.textContent);if(!m)return;n.insertAdjacentHTML('beforeend',` <button type="button" class="btn link rf-link rf-size-reset" data-size="${esc(m[1])}">${L(`Reset to ${m[1]}`,`改回 ${m[1]}`,`改回 ${m[1]}`)}</button>`)})}
document.addEventListener('click',e=>{
  if(e.target.closest?.('.rf-calc-link')){e.preventDefault();const b=runAll();if(b){b.scrollIntoView({block:'center',behavior:'smooth'});b.click()}return}
  const r=e.target.closest?.('.rf-size-reset');if(r){e.preventDefault();const sel=document.getElementById('workspace-size');if(sel){sel.value=r.dataset.size;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))}}});
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(typeof page==='undefined'||page==='workspace')polishWorkspace()})}).observe(document.body,{childList:true,subtree:true});
polishWorkspace();
})();
