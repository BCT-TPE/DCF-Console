/* Algorithms › Outputs & formulas layout (2026-12-09)
   - no card title (the tab already says it); "+ Add" sits in the Outputs list header
   - Outputs list shows name + key only; unit / requirement live in the detail
   - the formula box sizes to its content; syntax help is a "?" tip; "✓ Valid" sits in the box corner
   - "This formula uses" lists only the selected output's references (all inputs are in Simulation)
   - Parameters & functions opens from a button, only while editing a Draft
   - Edit definition / Delete move into a "⋯" menu */
(function(){
const L=localized;
var alInsertOpen=false;

dependencyPanel=function(){const c=currentConfig(),o=c?.outputs[S.output];let refs=[];try{refs=[...new Set(references(parseExpression(o?.expression||'')))]}catch{}
  /* one line of names under the formula; the identifier shows on hover */
  const name=id=>{if(id.startsWith('output.')){const x=c.outputs.find(y=>y.key===id.slice(7));return x?.name||id}return allParams().find(p=>p.id===id)?.name||id};
  if(!refs.length)return '';
  return `<p class="al-uses">${L('Uses','用到','用到')}: ${refs.map(id=>`<span title="${esc(id)}">${esc(name(id))}</span>`).join(' · ')}</p>`};

updateExpressionFeedback=function(){const c=currentConfig();if(!c)return;const box=$('#expression-feedback'),area=$('#expression-editor');if(box){try{analyzeConfig(c);box.innerHTML='';const st=$('#expression-status');if(st)st.innerHTML=`<span class="syntax-ok">✓ ${L('Valid','語法正確','语法正确')}</span>`;area?.removeAttribute('aria-invalid')}catch(e){const msg=window.i18nConvert?window.i18nConvert(e.message):e.message;
  /* same as every other field: red input + helper-text error under it */
  $('#expression-status')&&($('#expression-status').innerHTML='');box.innerHTML=`<p class="wf-field-error" id="expression-error" role="alert">${esc(msg)}</p>`;area?.setAttribute('aria-invalid','true');area?.setAttribute('aria-describedby','expression-error')}}const r=$('#required-inputs');if(r)r.innerHTML=dependencyPanel()};

const help=()=>L('Enter or paste a formula. Supports + − * / ^, parentheses, comparisons, AND/OR, and if. Trigonometric functions use degrees (°).','直接輸入或貼上公式。支援 + − * / ^、括號、比較、AND／OR 與 if。三角函數使用度數 °。','直接输入或粘贴公式。支持 + − * / ^、括号、比较、AND／OR 与 if。三角函数使用度数 °。');

var alEditorBase=studioEditor;
studioEditor=function(){const html=alEditorBase(),ro=readOnly();const t=document.createElement('template');t.innerHTML=html;const c=t.content;
  const card=c.querySelector('section.card');if(!card)return html;
  const add=card.querySelector('#studio-add-output');card.querySelector(':scope>.card-head')?.remove();card.querySelector(':scope>.auxiliary-help')?.remove();
  const title=card.querySelector('.output-rail>.group-title');
  /* Outputs head reuses the list-head component of the Algorithms / Size charts cards */
  if(title){const head=document.createElement('div');head.className='algorithm-list-head al-outputs-head';head.innerHTML=`<span class="eyebrow">${L('Outputs','輸出','输出')}</span>`;if(add&&!ro){add.className='btn';add.innerHTML=`${icon('plus',16)}${L('Add','新增','新增')}`;head.append(add)}title.replaceWith(head)}
  card.querySelectorAll('.output-item>small').forEach(n=>n.remove());
  const acts=card.querySelector('.rule-header>.action-row');
  if(acts){const edit=acts.querySelector('#studio-edit-output'),del=acts.querySelector('[data-delete-output]');
    acts.innerHTML=ro?'':`<details class="action-menu al-menu"><summary aria-label="${L('More actions','更多操作','更多操作')}">⋯</summary><div class="action-popover"><button type="button" id="studio-edit-output">${L('Edit definition','編輯定義','编辑定义')}</button>${del?`<button type="button" class="danger" data-delete-output>${L('Delete','刪除','删除')}</button>`:''}</div></details>`}
  const field=card.querySelector('label.field:has(#expression-editor)');
  if(field){const lab=field.querySelector('.field-label');if(lab){lab.classList.add('al-field-head');lab.innerHTML=`<span>${L('Formula','公式','公式')}</span><span id="expression-status"></span>`};
    const area=field.querySelector('#expression-editor');area.setAttribute('rows','1');
    const wrap=document.createElement('div');wrap.className='al-formula';area.replaceWith(wrap);wrap.append(area);
    const fb=card.querySelector('#expression-feedback');if(fb)wrap.append(fb);
    if(!ro)field.insertAdjacentHTML('afterend',`<button type="button" class="btn al-insert-toggle" data-al-insert aria-expanded="${alInsertOpen}">${icon('plus',16)}${L('Insert parameter or function','插入參數或函數','插入参数或函数')}</button>`)}
  card.querySelector('.editor-hint')?.remove();
  const req=card.querySelector('#required-inputs');if(field&&req)field.insertAdjacentElement('afterend',req);
  const wb=card.querySelector('.output-workbench'),rail=card.querySelector('aside.insert-rail');
  if(rail){if(ro)rail.remove();else{rail.hidden=!alInsertOpen;wb.classList.toggle('al-insert-open',alInsertOpen);const res=rail.querySelector('[data-insert-tab="results"]');if(res)res.textContent=L('Others','其他','其他');
    /* header with the site's close icon button, search with the site's search icon */
    const h=rail.querySelector(':scope>h3');if(h&&!rail.querySelector('.al-rail-top')){const top=document.createElement('div');top.className='al-rail-top';h.replaceWith(top);top.append(h);top.insertAdjacentHTML('beforeend',`<button type="button" class="icon-btn" data-al-insert-close aria-label="${L('Close','關閉','关闭')}">${icon('close')}</button>`)}
    const sr=rail.querySelector('.search');if(sr&&!sr.querySelector('svg'))sr.insertAdjacentHTML('afterbegin',icon('search',18))}}
  return t.innerHTML};

/* workbench fills the screen below it; never shorter than five insert rows */
const fit=()=>{const wb=document.querySelector('.output-workbench');if(!wb)return;
  const rail=wb.querySelector('aside.insert-rail:not([hidden])'),list=rail?.querySelector('#insert-items');
  let min=486;if(rail&&list){const row=list.querySelector('.insert-item')?.offsetHeight||60;min=rail.offsetHeight-list.offsetHeight+row*5}
  const r=wb.getBoundingClientRect(),top=r.top+scrollY;let below=0;
  /* space the page keeps under the workbench: later siblings, margins and the bottom padding/border of every ancestor */
  for(let el=wb;el&&el!==document.body;el=el.parentElement){const cs=getComputedStyle(el);below+=parseFloat(cs.marginBottom)||0;let n=el.nextElementSibling;while(n){if(getComputedStyle(n).position!=='absolute'&&getComputedStyle(n).position!=='fixed')below+=n.offsetHeight;n=n.nextElementSibling}const pc=getComputedStyle(el.parentElement);below+=(parseFloat(pc.paddingBottom)||0)+(parseFloat(pc.borderBottomWidth)||0)}
  /* everything under the workbench (card + page padding) stays on screen, so the page itself does not scroll */
  wb.style.height=Math.max(min,innerHeight-top-Math.max(0,below))+'px'};
addEventListener('resize',()=>fit());
/* any re-render (version switch, tab change) gets a new workbench: size it on the next frame */
let alFitQueued=false,alLastWb=null;new MutationObserver(()=>{const wb=document.querySelector('.output-workbench');if(!wb||wb===alLastWb&&wb.style.height||alFitQueued)return;alFitQueued=true;requestAnimationFrame(()=>{alFitQueued=false;alLastWb=document.querySelector('.output-workbench');fit()})}).observe(document.body,{childList:true,subtree:true});document.fonts?.ready.then(()=>fit());
document.addEventListener('input',e=>{if(e.target.id==='expression-editor')fit(e.target)});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-al-insert-close]')){e.preventDefault();document.querySelector('[data-al-insert]')?.click();return}
  const b=e.target.closest?.('[data-al-insert]');if(b){e.preventDefault();alInsertOpen=!alInsertOpen;const wb=document.querySelector('.output-workbench'),rail=document.querySelector('aside.insert-rail');if(rail)rail.hidden=!alInsertOpen;wb?.classList.toggle('al-insert-open',alInsertOpen);fit();b.setAttribute('aria-expanded',alInsertOpen);if(alInsertOpen)rail?.querySelector('#insert-search')?.focus();return}
  if(e.target.closest?.('.al-menu .action-popover button'))e.target.closest('details').open=false;
  const open=document.querySelector('.al-menu[open]');if(open&&!e.target.closest('.al-menu'))open.open=false});
var alBindBase=bindAlgorithm;
bindAlgorithm=function(){alBindBase.apply(this,arguments);requestAnimationFrame(()=>requestAnimationFrame(()=>fit()));const a=document.getElementById('expression-editor');fit(a);
  /* until the user places the cursor, inserted parameters go to the end of the formula, not the start */
  if(a&&!a.readOnly){const n=a.value.length;a.setSelectionRange(n,n);S.caret=n}};
})();

/* Insert list: drop empty / "None" units */
const alItemsBase=insertionItems;
insertionItems=function(){const t=document.createElement('template');t.innerHTML=alItemsBase.apply(this,arguments);t.content.querySelectorAll('.insert-item strong small').forEach(s=>{const v=s.textContent.trim();if(!v||/^(none|無|无|-)$/i.test(v))s.remove()});return t.innerHTML};


const alTrialBase=studioTrialResults,alRunBase=runStudioTrial;
/* Simulation: one result list (value + identifier + formula), success shown as a toast */
studioTrialResults=function(){const L=localized;if(!S.trial||S.trial.error)return alTrialBase.apply(this,arguments);
  return `<div class="al-results">${S.trial.trace.map(o=>`<div class="trace-row"><div><strong>${esc(o.name)}${o.kind==='variable'?` <small>${L('Helper','輔助計算','辅助计算')}</small>`:''}</strong><code>${o.kind==='output'?`output.${esc(o.key)} = `:''}${esc(o.expression)}</code></div><strong class="al-value">${esc(displayValue(o.value))}${o.unit?`<small>${esc(o.unit)}</small>`:''}</strong></div>`).join('')}</div>`};
runStudioTrial=function(){alRunBase.apply(this,arguments);if(S.trial&&!S.trial.error)toast(localized(`Simulation complete · ${currentVersion().label}`,`試算完成 · ${currentVersion().label}`,`试算完成 · ${currentVersion().label}`))};
