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
  return `<div class="al-results">${S.trial.trace.map(o=>`<div class="trace-row"><div><strong>${esc(o.name)}${o.kind==='variable'?` <small>${L('Helper','輔助計算','辅助计算')}</small>`:''}</strong><code>${o.kind==='output'?`output.${esc(o.key)} = `:''}${esc(o.expression)}</code></div><strong class="al-value">${esc(displayValue(o.value))}${o.unit&&o.value!=null?`<small>${esc(o.unit)}</small>`:''}</strong></div>`).join('')}</div>`};
runStudioTrial=function(){alRunBase.apply(this,arguments);if(S.trial&&!S.trial.error)toast(localized(`Simulation complete · ${currentVersion().label}`,`試算完成 · ${currentVersion().label}`,`试算完成 · ${currentVersion().label}`))};

/* Dialogs: "Start from" is a radio pair (same component as Edit API Field's Requirement); the source
   picker only shows when copying. Outputs pick a Data type (Number / Boolean) instead of a unit. */
function alRadioField(sel,opts,cur){const lab=sel.closest('label'),title=lab.querySelector('.field-label')?.outerHTML||'';const box=document.createElement('div');box.className='field wide ct-radio-field';box.setAttribute('role','radiogroup');
  box.innerHTML=title+`<div class="ct-radio-row">${opts.map(([v,t])=>`<label class="check-label"><input type="radio" name="${sel.name}" value="${v}" ${v===cur?'checked':''} required><span>${t}</span></label>`).join('')}</div>`;lab.replaceWith(box);return box}
function alStartFrom(){const form=document.getElementById('studio-dialog-form');const sel=form?.querySelector('select[name=method]');if(!sel)return;
  const opts=[...sel.options].map(o=>[o.value,o.textContent]);alRadioField(sel,opts,sel.value||'blank');
  const src=form.querySelector('[name=source]'),srcField=src?.closest('.field');
  const sync=()=>{const copy=form.querySelector('input[name=method]:checked')?.value==='copy';if(srcField){srcField.hidden=!copy;src.disabled=!copy}};
  form.querySelectorAll('input[name=method]').forEach(r=>r.addEventListener('change',sync));sync()}
const AL_DATA_TYPES=['string','number','enum','boolean'];
function alDataType(old){const form=document.getElementById('studio-dialog-form');const sel=form?.querySelector('select[name=unit]');if(!sel)return;
  /* same Data type list as Add API Field; the unit is no longer picked here (Boolean outputs keep the legacy "Boolean" unit) */
  const cur=AL_DATA_TYPES.includes(old?.dataType)?old.dataType:(old?.unit==='Boolean'?'boolean':'number'),keep=old&&old.unit!=='Boolean'?old.unit||'':'';
  sel.name='dataType';sel.innerHTML=AL_DATA_TYPES.map(t=>`<option value="${t}" ${t===cur?'selected':''}>${t}</option>`).join('');
  const field=sel.closest('.field'),lab=field.querySelector('.field-label');if(lab)lab.firstChild.textContent=localized('Data type','資料型別','数据类型')+' ';
  sel.required=true;if(lab&&!lab.querySelector('.required-mark,abbr,.req'))lab.insertAdjacentHTML('beforeend','<span class="required-mark" aria-hidden="true">*</span>');
  field.classList.remove('wide');
  /* sits next to Output responsibility */
  const req=form.querySelector('[name=requirement]')?.closest('.field');if(req){req.classList.remove('wide');req.before(field)}

  const hidden=document.createElement('input');hidden.type='hidden';hidden.name='unit';field.after(hidden);
  const sync=()=>{hidden.value=sel.value==='boolean'?'Boolean':keep};sel.addEventListener('change',sync);sync();
  /* new outputs are built field by field, so the chosen type is written onto the new row after the dialog saves */
  form.addEventListener('submit',()=>{const c=currentConfig(),n=c.outputs.length,dt=sel.value;setTimeout(()=>{const o=old||(c.outputs.length>n?c.outputs.at(-1):null);if(o){o.dataType=dt;saveStudio()}},0)},true)}
/* Applicable condition is a multi-line textarea, same as Edit API Field's Description */
function alConditionArea(){const el=document.querySelector('#studio-dialog-form input[name=condition]');if(!el)return;const ta=document.createElement('textarea');ta.name='condition';ta.rows=4;ta.value=el.value;ta.placeholder=el.placeholder;ta.className='ct-field-textarea';el.replaceWith(ta)}
var alNewOutputBase=newOutputDialog;newOutputDialog=function(){alNewOutputBase.apply(this,arguments);alStartFrom();alDataType(null);alConditionArea();
  /* name and key come first, like Add Frame Configuration */
  const grid=document.querySelector('#studio-dialog-form .form-grid');if(grid)['key','name'].forEach(n=>{const f=grid.querySelector(`[name=${n}]`)?.closest('.field');if(f)grid.prepend(f)});
  /* Data type + Allow nullable sit right under name/key; Start from (and its source picker) follows */
  const sw=grid?.querySelector('.al-switch-field'),start=grid?.querySelector('[name=method]')?.closest('.field'),src=grid?.querySelector('[name=source]')?.closest('.field');
  if(sw&&start){sw.after(start);if(src)start.after(src)}};
var alOutputBase=outputDialog;outputDialog=function(edit){alOutputBase.apply(this,arguments);alDataType(edit?currentConfig().outputs[S.output]:null);alConditionArea()};
var alNewAlgoBase=newAlgorithmDialog;newAlgorithmDialog=function(){alNewAlgoBase.apply(this,arguments);alStartFrom()};

/* Output responsibility → Nullable (No / Yes). No applicable condition any more: an output that may be empty
   returns null from its formula, e.g. if(frame.categoryId == "CAT-TT", …, null). Stored as requirement
   'required' (No) or 'nullable' (Yes). */
outputRequirementFields=function(old={}){const L=localized,on=old.requirement==='nullable'||old.requirement==='conditional';
  return `<div class="field al-switch-field"><span class="field-label" id="al-nullable-label">${L('Allow nullable','允許空值','允许空值')}</span><label class="al-switch"><input type="checkbox" role="switch" aria-labelledby="al-nullable-label" ${on?'checked':''} onchange="this.form.requirement.value=this.checked?'nullable':'required'"><span class="al-switch-track" aria-hidden="true"></span></label><input type="hidden" name="requirement" value="${on?'nullable':'required'}"></div>`};
outputRequirementText=function(o){return o.requirement==='nullable'?localized('Nullable','可為空值','可为空值'):localized('Required','必要','必需')};
/* existing data: Conditionally required → Nullable (its condition has to be moved into the formula by hand);
   data types outputs can no longer have fall back to the unit */
(function alNullableMigrate(){let changed=false;for(const a of studio.algorithms)for(const v of a.versions)for(const cat of Object.values(v.categories||{}))for(const o of cat.outputs||[]){
  if(o.requirement==='conditional'){o.requirement='nullable';changed=true}if('condition' in o){delete o.condition;changed=true}
  if(o.dataType&&!AL_DATA_TYPES.includes(o.dataType)){delete o.dataType;changed=true}}if(changed)saveStudio()})();

/* Start from "Blank algorithm": a truly empty version (no preset outputs or formulas). Copy still replaces versions afterwards. */
var alNewStudioAlgoBase=newStudioAlgorithm;
newStudioAlgorithm=function(type,name){const a=alNewStudioAlgoBase(type,name);a.versions.forEach(v=>Object.values(v.categories||{}).forEach(c=>{c.outputs=[]}));return a};
