'use strict';

const contractDefaults={apis:[
  {id:'body',name:'Body Dimension',method:'POST',path:'/v1/body-dimensions:calculate',summary:'依性別與騎士資料查詢目前 Published Body Dimension Table。',request:[
    {key:'heightMm',name:'身高',type:'number',unit:'mm',requirement:'required',description:'騎士身高',control:'number'},
    {key:'shoeSize',name:'鞋碼',type:'number',requirement:'required',description:'搭配 shoeSizeSystem 使用',control:'number'},
    {key:'shoeSizeSystem',name:'鞋碼單位',type:'enum',requirement:'required',description:'EU / US / UK',control:'select',options:['EU','US','UK']},
    {key:'gender',name:'性別',type:'enum',requirement:'required',description:'male / female',control:'select',options:['male','female']}
  ],mappings:[
    {target:'heightMm',algorithm:'所選 Body Dimension',sourceType:'API Input',source:'request.heightMm',fallback:'—'},
    {target:'shoeSize',algorithm:'所選 Body Dimension',sourceType:'API Input',source:'request.shoeSize',fallback:'—'},
    {target:'shoeSizeSystem',algorithm:'所選 Body Dimension',sourceType:'API Input',source:'request.shoeSizeSystem',fallback:'—'},
    {target:'gender',algorithm:'所選 Body Dimension',sourceType:'API Input',source:'request.gender',fallback:'阻擋執行'}
  ],response:[
    {key:'bodyDimensions',name:'身體尺寸',type:'object',requirement:'required',mapping:'Body Dimension Table 查詢結果'},
    {key:'bodyDimensions.footLengthMm',name:'足長',type:'number',unit:'mm',requirement:'required',mapping:'table.result.footLengthMm'},
    {key:'bodyDimensions.inseamMm',name:'腿內側長',type:'number',unit:'mm',requirement:'required',mapping:'table.result.inseamMm'},
    {key:'bodyDimensions.*',name:'其他身體尺寸',type:'number',unit:'mm',requirement:'optional',mapping:'目前 Published Table 定義的其他欄位'},
    {key:'warnings[]',name:'警告',type:'array',requirement:'optional',mapping:'選填值缺漏或資料品質提示'}
  ],algorithms:[['Body Dimension Method A','v1.2','Published'],['Comfort Body Profile','v1.0','Published']]},
  {id:'suggest',name:'Suggested Frame Size',method:'POST',path:'/v1/frame-size-recommendations:calculate',summary:'依車架指派的 Published Size Chart，比對 Height 與 Inseam 範圍。',request:[
    {key:'frameId',name:'車架 ID',type:'string',requirement:'required',description:'指定 Bike Frame',control:'frame'},
    {key:'bodyDimensions',name:'身體尺寸',type:'object',requirement:'required',description:'Body Dimension API 的結果或等價資料',control:'reference'},
    {key:'maxResults',name:'回傳筆數',type:'number',requirement:'optional',description:'未提供時回傳所有可用尺寸',control:'number'}
  ],mappings:[
    {target:'body.*',algorithm:'所選 Suggested Frame Size',sourceType:'API Input',source:'request.bodyDimensions',fallback:'阻擋執行'},
    {target:'geometry.*',algorithm:'所選 Suggested Frame Size',sourceType:'Frame Data',source:'frameId → 每個 Size Geometry',fallback:'阻擋該 Size'},
    {target:'frame.*',algorithm:'所選 Suggested Frame Size',sourceType:'Frame Data',source:'frameId → Frame Metadata',fallback:'阻擋執行'}
  ],response:[
    {key:'frameId',name:'車架 ID',type:'string',requirement:'required',mapping:'request.frameId'},
    {key:'recommendedSizes[]',name:'尺寸推薦清單',type:'array',requirement:'required',mapping:'依 Published Size Chart 的範圍比對結果排序'},
    {key:'recommendedSizes[].size',name:'尺寸',type:'string',requirement:'required',mapping:'frame.availableSizes[]'},
    {key:'recommendedSizes[].match',name:'符合條件',type:'array',requirement:'required',mapping:'height / inseam'},
    {key:'recommendedSizes[].rank',name:'推薦順序',type:'number',requirement:'required',mapping:'依同時符合條件數與 Chart 順序排列'},
    {key:'warnings[]',name:'警告',type:'array',requirement:'optional',mapping:'無法評分的 Size 或條件式 Output 異常'}
  ],algorithms:[['Comfort Fit Ranking','v1.3','Published'],['Performance Fit Ranking','v2.0','Published'],['Suggested Frame Size Method A','v1.1','Published']]},
  {id:'config',name:'Frame Configuration',method:'POST',path:'/v1/frame-configurations:calculate',summary:'同一支 API 支援身體尺寸或既有座標；inputMode 決定應提供哪一組欄位。',request:[
    {key:'frameId',name:'車架 ID',type:'string',requirement:'required',description:'指定 Bike Frame',control:'frame'},
    {key:'size',name:'車架尺寸',type:'string',requirement:'required',description:'欲計算設定的 Size',control:'select'},
    {key:'inputMode',name:'輸入模式',type:'enum',requirement:'required',description:'bodyDimensions / coordinates',control:'mode'}
  ],variants:{bodyDimensions:{label:'Body Dimensions',description:'以身體尺寸與 Bike Geometry 計算建議設定。',fields:[
    {key:'bodyDimensions',name:'身體尺寸',type:'object',requirement:'required',description:'Body Dimension API 的結果',control:'reference'}
  ],mappings:[
    {target:'body.*',algorithm:'所選 Frame Configuration',sourceType:'API Input',source:'request.bodyDimensions',fallback:'阻擋執行'},
    {target:'geometry.*',algorithm:'所選 Frame Configuration',sourceType:'Frame Data',source:'frameId + size → Bike Geometry',fallback:'阻擋執行'}
  ]},coordinates:{label:'Coordinates',description:'以現有車把與坐墊座標反推可調整設定。',fields:[
    {key:'coordinates.handlebarXmm',name:'車把 X',type:'number',unit:'mm',requirement:'required',description:'現有車把水平座標',control:'number'},
    {key:'coordinates.handlebarYmm',name:'車把 Y',type:'number',unit:'mm',requirement:'required',description:'現有車把垂直座標',control:'number'},
    {key:'coordinates.saddleXmm',name:'坐墊 X',type:'number',unit:'mm',requirement:'required',description:'現有坐墊水平座標',control:'number'},
    {key:'coordinates.saddleYmm',name:'坐墊 Y',type:'number',unit:'mm',requirement:'required',description:'現有坐墊垂直座標',control:'number'},
    {key:'frameAdjustments',name:'配件設定',type:'object',requirement:'optional',description:'曲柄、坐墊導軌與車把寬度',control:'reference'}
  ],mappings:[
    {target:'coordinates.*',algorithm:'所選 Frame Configuration',sourceType:'API Input',source:'request.coordinates',fallback:'阻擋執行'},
    {target:'geometry.*',algorithm:'所選 Frame Configuration',sourceType:'Frame Data',source:'frameId + size → Bike Geometry',fallback:'阻擋執行'},
    {target:'frameAdjustments.*',algorithm:'所選 Frame Configuration',sourceType:'API Input',source:'request.frameAdjustments',fallback:'使用車架原始規格'}
  ]}},response:[
    {key:'frameId',name:'車架 ID',type:'string',requirement:'required',mapping:'request.frameId'},
    {key:'size',name:'車架尺寸',type:'string',requirement:'required',mapping:'request.size'},
    {key:'configuration',name:'車架設定',type:'object',requirement:'required',mapping:'所選 Algorithm 的必要 Output'},
    {key:'configuration.stemMm',name:'龍頭長度',type:'number',unit:'mm',requirement:'required',mapping:'algorithm.output.stemMm'},
    {key:'configuration.spacersMm',name:'墊圈高度',type:'number',unit:'mm',requirement:'required',mapping:'algorithm.output.spacersMm'},
    {key:'configuration.*',name:'其他設定',type:'mixed',requirement:'optional',mapping:'條件適用時組合對應 Algorithm Output'},
    {key:'warnings[]',name:'偏差與資料警告',type:'array',requirement:'optional',mapping:'座標偏差或條件式 Output 異常'}
  ],algorithms:[['Frame Configuration Method A','v1.4','Published · 兩種模式'],['Race Setup','v2.1','Published · Body Dimensions'],['Coordinate Retrofitting','v1.0','Published · Coordinates']]}
]};
let contractData;try{contractData=JSON.parse(localStorage.getItem('fitting-contract-lab-v2'))||structuredClone(contractDefaults)}catch{contractData=structuredClone(contractDefaults)}
if(!Array.isArray(contractData.apis))contractData=structuredClone(contractDefaults);
const defaultAlgorithmRequirements={
  body:[{algorithmType:'Body Dimension',scope:'System Default',outputs:['footLengthMm','inseamMm'],appliesWhen:'Always',current:'Standard Body Estimation · v1.0'}],
  suggest:[{algorithmType:'Body Dimension',scope:'System Default',outputs:['footLengthMm','inseamMm'],appliesWhen:'Always',current:'Standard Body Estimation · v1.0'},{algorithmType:'Suggested Frame Size',scope:'Bike Frame Assignment',outputs:['fitScore'],appliesWhen:'Always',current:'依 request.frameId 取得 Default'}],
  config:[{algorithmType:'Frame Configuration',scope:'Bike Frame Assignment',outputs:['stemMm','spacersMm'],appliesWhen:'Always',current:'依 request.frameId 取得 Default'}]
};
function declaredInputsFor(stage){
  if(stage.algorithmType==='Body Dimension')return[
    {target:'heightMm',required:true,sourceType:'API Request',source:'request.heightMm',fallback:'阻擋執行'},
    {target:'shoeSize',required:true,sourceType:'API Request',source:'request.shoeSize',fallback:'阻擋執行'},
    {target:'shoeSizeSystem',required:true,sourceType:'API Request',source:'request.shoeSizeSystem',fallback:'阻擋執行'},
    {target:'gender',required:true,sourceType:'API Request',source:'request.gender',fallback:'阻擋執行'}];
  if(stage.algorithmType==='Suggested Frame Size')return[
    {target:'body.*',required:true,sourceType:'Previous Algorithm Output',source:'Body Dimension.output',fallback:'阻擋執行'},
    {target:'geometry.*',required:true,sourceType:'Frame Data',source:'request.frameId → 每個 Size Geometry',fallback:'阻擋該 Size'},
    {target:'frame.*',required:true,sourceType:'Frame Data',source:'request.frameId → Frame Metadata',fallback:'阻擋執行'}];
  return[
    {target:'body.*',required:false,condition:'inputMode = bodyDimensions',sourceType:'API Request',source:'request.bodyDimensions',fallback:'條件成立時阻擋執行'},
    {target:'coordinates.*',required:false,condition:'inputMode = coordinates',sourceType:'API Request',source:'request.coordinates',fallback:'條件成立時阻擋執行'},
    {target:'geometry.*',required:true,sourceType:'Frame Data',source:'request.frameId + size → Bike Geometry',fallback:'阻擋執行'},
    {target:'frameAdjustments.*',required:false,sourceType:'API Request',source:'request.frameAdjustments',fallback:'使用車架原始規格'}];
}
contractData.apis.forEach(api=>{
  if(api.id==='body'){
    api.summary='依性別與騎士資料查詢目前 Published Body Dimension Table。';
    api.algorithmRequirements=[];
    const mappings={'bodyDimensions':'Body Dimension Table 查詢結果','bodyDimensions.footLengthMm':'table.result.footLengthMm','bodyDimensions.inseamMm':'table.result.inseamMm','bodyDimensions.*':'目前 Published Table 定義的其他欄位'};
    (api.response||[]).forEach(row=>{if(mappings[row.key])row.mapping=mappings[row.key]});
  }
  if(api.id==='suggest'){
    api.summary='依車架指派的 Published Size Chart，比對 Height 與 Inseam 範圍。';
    api.algorithmRequirements=[];
    api.response=(api.response||[]).filter(row=>row.key!=='recommendedSizes[].fitScore');
    if(!api.response.some(row=>row.key==='recommendedSizes[].match'))api.response.splice(Math.max(0,api.response.findIndex(row=>row.key==='recommendedSizes[].rank')),0,{key:'recommendedSizes[].match',name:'符合條件',type:'array',requirement:'required',mapping:'height / inseam'});
    (api.response||[]).forEach(row=>{if(row.key==='recommendedSizes[]')row.mapping='依 Published Size Chart 的範圍比對結果排序';if(row.key==='recommendedSizes[].rank')row.mapping='依同時符合條件數與 Chart 順序排列'});
  }
  if(api.id==='config')api.algorithmRequirements=(api.algorithmRequirements||[]).filter(stage=>stage.algorithmType==='Frame Configuration');
  api.response=(api.response||[]).map(row=>({...row,requirement:row.requirement==='always'||row.requirement==='conditional'?row.requirement:(row.requirement==='required'?'always':'conditional'),condition:row.requirement==='optional'?(row.key==='warnings[]'?'有警告或資料品質訊息時':'對應業務條件成立時'):(row.condition||'')}));
  const warning=api.response.find(row=>row.key==='warnings[]');if(warning){warning.requirement='always';warning.condition='';warning.mapping='沒有警告時回傳空陣列 []'}
  if(!Array.isArray(api.algorithmRequirements))api.algorithmRequirements=structuredClone(defaultAlgorithmRequirements[api.id]||[]);
  api.algorithmRequirements.forEach(stage=>{if(!Array.isArray(stage.inputMappings))stage.inputMappings=declaredInputsFor(stage)});
});
let contractTab='request',selectedApiId='body',contractVariant='bodyDimensions',auditFilter='all';
const auditDefaults=[
  {id:'AUD-001',severity:'critical',category:'Geometry',object:'TCR Advanced SL · XS',message:'必要 Geometry 欄位 stackMm 沒有值',firstSeen:'今天 03:00',status:'open',action:'前往車架'},
  {id:'AUD-002',severity:'warning',category:'Catalog Sync',object:'Defy Advanced 1 · 2026',message:'官網已上架，但 Frame List 找不到對應車架',firstSeen:'今天 03:00',status:'open',action:'建立車架'},
  {id:'AUD-005',severity:'info',category:'Catalog Sync',object:'Trinity Advanced · 2024',message:'官網已下架，但 CMS 仍保留此車款',firstSeen:'11/07 03:00',status:'ignored',action:'查看差異'}
];
let auditIssues;try{auditIssues=JSON.parse(localStorage.getItem('fitting-audit-lab-v1'))||structuredClone(auditDefaults)}catch{auditIssues=structuredClone(auditDefaults)}
auditIssues=auditIssues.filter(issue=>issue.category!=='Algorithm'&&issue.category!=='API Output');
const auditSettingsDefaults={scheduleMode:'daily',dailyTime:'03:00',weeklyDay:'1',weeklyTime:'03:00',monthlyDay:'1',monthlyTime:'03:00',intervalValue:'6',intervalUnit:'hours',notificationLevel:'critical-warning',emails:'fitting-ops@example.com',lastScan:'今天 03:00'};
let auditSettings;try{auditSettings={...auditSettingsDefaults,...JSON.parse(localStorage.getItem('fitting-audit-settings-v1'))}}catch{auditSettings={...auditSettingsDefaults}}
const saveContract=()=>localStorage.setItem('fitting-contract-lab-v2',JSON.stringify(contractData));
const saveAudit=()=>localStorage.setItem('fitting-audit-lab-v1',JSON.stringify(auditIssues));
const saveAuditSettings=()=>localStorage.setItem('fitting-audit-settings-v1',JSON.stringify(auditSettings));

const auditWeekdays=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
function auditScheduleSummary(settings=auditSettings){if(settings.scheduleMode==='daily')return `每日 ${settings.dailyTime}`;if(settings.scheduleMode==='weekly')return `每週${auditWeekdays[Number(settings.weeklyDay)].replace('星期','')} ${settings.weeklyTime}`;if(settings.scheduleMode==='monthly')return settings.monthlyDay==='last'?`每月最後一天 ${settings.monthlyTime}`:`每月 ${settings.monthlyDay} 日 ${settings.monthlyTime}`;const unit={hours:'小時',days:'天',weeks:'週',months:'個月'}[settings.intervalUnit]||'小時';return `每 ${settings.intervalValue} ${unit}`}
function auditNextRun(settings=auditSettings){if(settings.scheduleMode==='daily')return `明天 ${settings.dailyTime}`;if(settings.scheduleMode==='weekly')return `下個${auditWeekdays[Number(settings.weeklyDay)]} ${settings.weeklyTime}`;if(settings.scheduleMode==='monthly')return settings.monthlyDay==='last'?`本月最後一天 ${settings.monthlyTime}`:`下個 ${settings.monthlyDay} 日 ${settings.monthlyTime}`;const unit={hours:'小時',days:'天',weeks:'週',months:'個月'}[settings.intervalUnit]||'小時';return `${settings.intervalValue} ${unit}後`}
function auditEmailSummary(){if(auditSettings.notificationLevel==='off')return 'Email 通知已關閉';const count=auditSettings.emails.split(',').map(x=>x.trim()).filter(Boolean).length,level=auditSettings.notificationLevel==='critical'?'僅重大問題':'重大問題與警告';return `${level} · ${count} 位收件人`}
function editAuditSettings(){
  const previous=document.activeElement,weekdayOptions=auditWeekdays.map((label,index)=>option(String(index),label,auditSettings.weeklyDay)).join(''),monthOptions=[...Array(28)].map((_,index)=>option(String(index+1),`${index+1} 日`,auditSettings.monthlyDay)).join('')+option('last','每月最後一天',auditSettings.monthlyDay);
  $('#overlay').innerHTML=`<div class="modal-backdrop"><section class="algo-dialog audit-schedule-dialog card" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="card-head"><div><h2 id="dialog-title">掃描與 Email 通知設定</h2></div><button class="icon-btn" id="dialog-close" aria-label="關閉">${icon('close')}</button></div><form id="audit-settings-form" class="card-body"><section class="schedule-section"><div class="schedule-section-title"><span class="schedule-step">1</span><div><strong>週期掃描</strong><small>選擇最符合維運習慣的排程方式</small></div></div><div class="form-grid">${selectField('scheduleMode','掃描頻率',option('daily','每日',auditSettings.scheduleMode)+option('weekly','每週',auditSettings.scheduleMode)+option('monthly','每月',auditSettings.scheduleMode)+option('interval','自訂週期',auditSettings.scheduleMode),true)}<div class="schedule-option-panel wide" data-schedule-panel="daily">${field('dailyTime','執行時間',auditSettings.dailyTime,{type:'time',required:true,wide:true})}</div><div class="schedule-option-panel wide" data-schedule-panel="weekly"><div class="form-grid">${selectField('weeklyDay','執行日',weekdayOptions)}${field('weeklyTime','執行時間',auditSettings.weeklyTime,{type:'time',required:true})}</div></div><div class="schedule-option-panel wide" data-schedule-panel="monthly"><div class="form-grid">${selectField('monthlyDay','執行日期',monthOptions)}${field('monthlyTime','執行時間',auditSettings.monthlyTime,{type:'time',required:true})}</div></div><div class="schedule-option-panel wide" data-schedule-panel="interval"><div class="form-grid">${field('intervalValue','每隔多久',auditSettings.intervalValue,{type:'number',min:1,required:true})}${selectField('intervalUnit','單位',option('hours','小時',auditSettings.intervalUnit)+option('days','天',auditSettings.intervalUnit)+option('weeks','週',auditSettings.intervalUnit)+option('months','個月',auditSettings.intervalUnit))}</div><p class="schedule-help">自訂週期會以上次成功掃描時間為起點。</p></div><div class="schedule-preview wide"><span>${icon('check',16)}</span><div><small>目前排程</small><strong id="schedule-preview-text"></strong></div></div></div></section><section class="schedule-section notification-section"><div class="schedule-section-title"><span class="schedule-step">2</span><div><strong>Email 通知</strong><small>只在發現新的問題時寄送，不重複通知既有項目</small></div></div><div class="form-grid">${selectField('notificationLevel','通知條件',option('critical-warning','重大問題與警告',auditSettings.notificationLevel)+option('critical','僅重大問題',auditSettings.notificationLevel)+option('off','關閉 Email 通知',auditSettings.notificationLevel),true)}${field('emails','通知 Email（多筆以逗號分隔）',auditSettings.emails,{wide:true,placeholder:'owner@example.com, ops@example.com'})}</div></section><p id="dialog-error" class="error-text" role="alert"></p><div class="action-row" style="justify-content:flex-end;margin-top:24px"><button type="button" class="btn" id="dialog-cancel">取消</button><button class="btn primary" type="submit">儲存設定</button></div></form></section></div>`;
  const form=$('#audit-settings-form'),close=()=>{$('#overlay').innerHTML='';previous?.focus()},update=()=>{const mode=form.elements.scheduleMode.value;document.querySelectorAll('[data-schedule-panel]').forEach(panel=>panel.hidden=panel.dataset.schedulePanel!==mode);const data=Object.fromEntries(new FormData(form));$('#schedule-preview-text').textContent=auditScheduleSummary({...auditSettings,...data})};
  form.elements.scheduleMode.onchange=update;form.querySelectorAll('input,select').forEach(input=>input.addEventListener('input',update));$('#dialog-close').onclick=close;$('#dialog-cancel').onclick=close;update();
  form.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form)),emails=data.emails.split(',').map(x=>x.trim()).filter(Boolean),invalid=emails.find(email=>!/^\S+@\S+\.\S+$/.test(email));if(data.scheduleMode==='interval'&&Number(data.intervalValue)<1){$('#dialog-error').textContent='自訂週期必須大於 0';return}if(data.notificationLevel!=='off'&&!emails.length){$('#dialog-error').textContent='啟用 Email 通知時，請至少填寫一個收件人';return}if(invalid){$('#dialog-error').textContent=`Email 格式不正確：${invalid}`;return}auditSettings={...auditSettings,...data,emails:emails.join(', ')};saveAuditSettings();close();render();toast('已儲存掃描與 Email 通知設定')};
}

function auditBanner(){const critical=auditIssues.filter(x=>x.status==='open'&&x.severity==='critical').length,warning=auditIssues.filter(x=>x.status==='open'&&x.severity==='warning').length;if(!critical&&!warning)return'';return `<button class="audit-banner ${critical?'critical':''}" data-nav="audit"><span>${icon('info',17)}</span><strong>${critical?critical+' 個重大問題':'目前沒有重大問題'}</strong><span>${warning} 個警告 · 最近完整掃描：${esc(auditSettings.lastScan)}</span><b>查看 Audit Center →</b></button>`}
function currentApi(){return contractData.apis.find(api=>api.id===selectedApiId)||contractData.apis[0]}
function requirementPill(value,kind){if(kind==='response')return `<span class="pill ${value==='always'?'blue':'amber'}">${value==='always'?'固定回傳':'條件式回傳'}</span>`;return `<span class="pill ${value==='required'?'blue':''}">${value==='required'?'必要':'選填'}</span>`}
function contractTable(rows,kind){return `<div class="table-wrap"><table class="contract-table"><thead><tr><th>欄位</th><th>資料型別</th><th>${kind==='response'?'回傳規則':'要求'}</th><th>${kind==='response'?'來源／組合規則':'說明'}</th><th></th></tr></thead><tbody>${rows.map((row,index)=>`<tr><td><strong>${esc(row.name)}</strong><code class="block-code">${esc(row.key)}</code></td><td>${esc(row.type)}</td><td>${requirementPill(row.requirement,kind)}${kind==='response'&&row.requirement==='conditional'?`<small class="condition-note">${esc(row.condition||'尚未設定條件')}</small>`:''}</td><td class="definition-cell">${esc(kind==='response'?row.mapping:row.description)}</td><td><button class="btn small" data-contract-edit="${kind}:${index}">編輯</button></td></tr>`).join('')}</tbody></table></div>`}
function mappingTable(api){const stages=api.algorithmRequirements||[];return `<div class="mapping-explainer"><div><span>API Request / System Data</span><small>可選的資料來源</small></div><b>→</b><div><span>Requirement Input Mapping</span><small>由管理者逐欄設定</small></div><b>→</b><div><span>Algorithm Input</span><small>來自 Algorithm 宣告</small></div></div><div class="mapping-stage-list">${stages.map((stage,stageIndex)=>{const rows=stage.inputMappings||[],missing=rows.filter(row=>row.required&&!row.source).length;return `<section class="mapping-stage"><div class="mapping-stage-head"><div><span class="stage-number">${stageIndex+1}</span><div><strong>${esc(stage.algorithmType)}</strong><small>${esc(stage.appliesWhen||'Always')} · ${esc(stage.scope)}</small></div></div><span class="pill ${missing?'amber':'green'}">${missing?missing+' 個未設定':'Mapping complete'}</span></div><div class="table-wrap"><table class="contract-table mapping-contract-table"><colgroup><col class="map-input"><col class="map-requirement"><col class="map-type"><col class="map-source"><col class="map-fallback"><col class="map-action"></colgroup><thead><tr><th>Algorithm Input</th><th>要求</th><th>來源類型</th><th>映射來源</th><th>Fallback</th><th></th></tr></thead><tbody>${rows.map((row,rowIndex)=>`<tr><td><code>${esc(row.target)}</code>${row.condition?`<small class="condition-note">${esc(row.condition)}</small>`:''}</td><td>${row.required?'<span class="pill blue">必要</span>':'<span class="pill">條件式</span>'}</td><td><span class="source-tag">${esc(row.sourceType||'尚未設定')}</span></td><td>${row.source?`<code>${esc(row.source)}</code>`:'<span class="mapping-missing">尚未設定來源</span>'}</td><td>${esc(row.fallback||'—')}</td><td><button class="btn small" data-mapping-edit="${stageIndex}:${rowIndex}">編輯</button></td></tr>`).join('')}</tbody></table></div></section>`}).join('')||'<div class="empty"><h3>請先設定 Algorithm Requirements</h3><p>Input Mapping 會依照 Requirement 中的 Algorithm 類型產生。</p></div>'}</div>`}
function variantSwitcher(api){if(!api.variants)return'';return `<div class="contract-variants"><div><strong>Input Mode</strong><p class="sub">同一支 API 使用 discriminator 驗證不同欄位組合。</p></div>${Object.entries(api.variants).map(([key,value])=>`<button class="variant-card ${contractVariant===key?'active':''}" data-contract-variant="${key}"><span>${esc(value.label)}</span><small>${esc(value.description)}</small></button>`).join('')}</div>`}
function algorithmRequirements(api){const stages=api.algorithmRequirements||[];return `${variantSwitcher(api)}<div class="requirements-intro"><div><span class="requirements-icon">${icon('check',20)}</span><div><strong>由管理者明確設定執行需求</strong><p>選擇需要的 Algorithm 類型、必要 Output 與適用條件；Response Schema 不會自動反推執行流程。</p></div></div><button class="btn primary" id="add-algorithm-requirement">${icon('plus',16)}新增 Requirement</button></div><div class="stage-validation"><div class="requirements-title"><span>Algorithm Pipeline</span><small>${stages.length} 個執行階段 · 可依順序設定</small></div>${stages.map((stage,index)=>`<div class="validation-row requirement-editable"><div><span class="stage-number">${index+1}</span><strong>${esc(stage.algorithmType)}</strong><small>${esc(stage.scope)}</small></div><div class="output-tags">${stage.outputs.map(output=>`<code>${esc(output)}</code>`).join('')}</div><div><small>適用條件</small><strong>${esc(stage.appliesWhen||'Always')}</strong><small>目前：${esc(stage.current||'尚未指派')}</small></div><div class="requirement-row-actions"><span class="validation-ok">${icon('check',15)}相容</span><button class="btn small" data-requirement-edit="${index}">編輯</button></div></div>`).join('')||'<div class="empty"><h3>尚未設定 Algorithm Requirement</h3><p>請新增這支 API 執行時需要的 Algorithm。</p></div>'}</div><div class="requirements-actions"><p>系統會用這份清單驗證 Published Algorithm 的 Input／Output；Response Schema 僅負責組合對外回傳內容。</p><button class="btn" data-nav="assignments">前往 Algorithm 指派</button></div>`}
function contractPreview(api=currentApi()){let request,response,sourceLabel='Data source rules';if(api.id==='body'){request={heightMm:1750,shoeSize:42,shoeSizeSystem:'EU',gender:'male'};response={bodyDimensions:{footLengthMm:282,inseamMm:815,torsoLengthMm:590,armLengthMm:605},warnings:[]};sourceLabel='Body Dimension Table lookup'}else if(api.id==='suggest'){request={frameId:'FR-001',bodyDimensions:{heightMm:1750,inseamMm:815}};response={frameId:'FR-001',recommendedSizes:[{size:'M',match:['height','inseam'],rank:1},{size:'ML',match:['height'],rank:2}],warnings:[]};sourceLabel='Assigned Size Chart range matching'}else if(contractVariant==='coordinates'){request={frameId:'FR-001',size:'M',inputMode:'coordinates',coordinates:{handlebarXmm:480,handlebarYmm:620,saddleXmm:-55,saddleYmm:720}};response={frameId:'FR-001',size:'M',configuration:{stemMm:100,spacersMm:15},warnings:[]};sourceLabel='Frame Configuration Algorithm'}else{request={frameId:'FR-001',size:'M',inputMode:'bodyDimensions',bodyDimensions:{footLengthMm:282,inseamMm:815,torsoLengthMm:590}};response={frameId:'FR-001',size:'M',configuration:{stemMm:100,spacersMm:15},warnings:[]};sourceLabel='Frame Configuration Algorithm'}return `<div class="json-compare"><section><div class="card-head"><div><h3>API Request</h3><p class="sub">${esc(api.method)} ${esc(api.path)}</p></div><span class="pill blue">${Object.keys(request).length} fields</span></div><pre>${esc(JSON.stringify(request,null,2))}</pre></section><section><div class="card-head"><div><h3>API Response</h3><p class="sub">${esc(sourceLabel)}</p></div><span class="pill green">200 OK</span></div><pre>${esc(JSON.stringify(response,null,2))}</pre></section></div>`}
function contractExecutionSource(api){if(api.id==='body')return `<div class="execution-source"><div class="source-flow"><div><span class="stage-number">1</span><strong>API Request</strong><small>Height · Shoe size · Gender</small></div><b>→</b><div><span class="stage-number">2</span><strong>Body Dimension Table</strong><small>Global Published Default</small></div><b>→</b><div><span class="stage-number">3</span><strong>Body Dimensions</strong><small>Lookup result</small></div></div><div class="source-setting"><div><span>Execution source</span><strong>Body Dimension</strong><small>Male and Female datasets · Global default</small></div><button class="btn" data-nav="bodyTables">Manage table</button></div></div>`;return `<div class="execution-source"><div class="source-flow"><div><span class="stage-number">1</span><strong>API Request</strong><small>frameId · Body dimensions</small></div><b>→</b><div><span class="stage-number">2</span><strong>Size Chart Assignment</strong><small>Resolve chart by frameId</small></div><b>→</b><div><span class="stage-number">3</span><strong>Recommended Size</strong><small>Match Height + Inseam ranges</small></div></div><div class="source-setting"><div><span>Execution source</span><strong>Sizing Chart</strong><small>Resolved from the Bike Frame assignment; no Algorithm is selected.</small></div><button class="btn" data-nav="sizeChartAssignments">Manage assignment</button></div></div>`}
function contractPage(){const api=currentApi(),usesAlgorithm=api.id==='config'||!['body','suggest'].includes(api.id),tabs=usesAlgorithm?[['request','Request Schema'],['requirements','Algorithm Requirements'],['mapping','Input Mapping'],['response','Response Schema'],['preview','JSON Preview']]:[['request','Request Schema'],['source','Execution Source'],['response','Response Schema'],['preview','JSON Preview']],variant=api.variants?.[contractVariant],addField=`<button class="btn" id="contract-add-field">${icon('plus',16)}新增欄位</button>`;if(!tabs.some(([key])=>key===contractTab))contractTab='request';const principle=usesAlgorithm?'<strong>Request → Algorithm Requirements → Input Mapping → Response</strong> · Frame Configuration 會解析 Bike Frame 指派的 Published Algorithm。':api.id==='body'?'<strong>Request → Body Dimension Table → Response</strong> · Body Dimension 使用全域 Published Table，不執行 Algorithm。':'<strong>Request → Size Chart Assignment → Range Matching → Response</strong> · 依 frameId 取得 Published Chart，不執行 Algorithm。';return header('API','管理多支 Fitting API 的穩定對外契約、資料來源與回傳規則。',`<button class="btn primary" id="contract-add-api">${icon('plus',16)}新增 API</button>`)+`<div class="notice contract-principle">${icon('info',17)}<div>${principle}</div></div><div class="contract-shell"><aside class="api-catalog"><div class="catalog-title"><span class="eyebrow">API CATALOG</span><strong>${contractData.apis.length}</strong></div>${contractData.apis.map(item=>`<button class="api-item ${item.id===api.id?'active':''}" data-api-id="${item.id}"><span><b class="method">${esc(item.method)}</b><strong>${esc(item.name)}</strong></span><code>${esc(item.path)}</code><small>${esc(item.summary)}</small></button>`).join('')}</aside><main class="api-detail"><div class="api-hero"><div><div class="api-title"><span class="method-badge">${esc(api.method)}</span><h2>${esc(api.name)}</h2><span class="pill green">Active</span></div><code>${esc(api.path)}</code><p>${esc(api.summary)}</p></div><span class="pill">v1</span></div><div class="tabs contract-tabs" role="tablist">${tabs.map(([key,label])=>`<button class="tab ${contractTab===key?'active':''}" data-contract-tab="${key}" role="tab" aria-selected="${contractTab===key}">${label}</button>`).join('')}</div><section class="card contract-content">${contractTab==='request'?`<div class="card-head"><div><h2>API Request Schema</h2><p class="sub">以下欄位會直接產生 Fitting 工作區的輸入表單。</p></div>${addField}</div>${contractTable(api.request,'request')}${variantSwitcher(api)}${variant?`<div class="variant-fields"><h3>${esc(variant.label)} 專屬欄位</h3>${contractTable(variant.fields,'variant')}</div>`:''}`:contractTab==='source'?`<div class="card-head"><div><h2>Execution Source</h2><p class="sub">此 API 使用設定資料執行，不需要選擇 Algorithm。</p></div><span class="pill blue">No Algorithm</span></div>${contractExecutionSource(api)}`:contractTab==='mapping'?`<div class="card-head"><div><h2>Input Mapping</h2><p class="sub">欄位來自 Frame Configuration Algorithm 宣告的 Input Contract。</p></div><span class="pill green">Required inputs mapped</span></div>${mappingTable(api)}`:contractTab==='response'?`<div class="card-head"><div><h2>API Response Schema</h2><p class="sub">${localized('Built-in fields come from the API and are read-only; only custom fields can be edited. warnings is an empty array when there are none.','內建欄位由 API 帶入，為唯讀；只有自訂欄位可以編輯。warnings 沒有內容時為空陣列。','内置字段由 API 带入，为只读；只有自定义字段可以编辑。warnings 没有内容时为空数组。')}</p></div>${addField}</div>${contractTable(api.response,'response')}`:contractTab==='requirements'?`<div class="card-head"><div><h2>Algorithm Requirements</h2><p class="sub">Frame Configuration 由管理者設定必要 Output、適用條件與執行順序。</p></div><span class="pill green">Requirements valid</span></div>${algorithmRequirements(api)}`:`<div class="card-head"><div><h2>Contract Preview</h2><p class="sub">用代表案例確認 App 最終看到的 request 與 response。</p></div></div>${variantSwitcher(api)}${contractPreview(api)}`}</section></main></div>`}
function bindContract(){document.querySelectorAll('[data-api-id]').forEach(button=>button.onclick=()=>{selectedApiId=button.dataset.apiId;contractTab='request';render()});document.querySelectorAll('[data-contract-tab]').forEach(button=>button.onclick=()=>{contractTab=button.dataset.contractTab;render()});document.querySelectorAll('[data-contract-variant]').forEach(button=>button.onclick=()=>{contractVariant=button.dataset.contractVariant;render()});document.querySelectorAll('[data-contract-jump]').forEach(button=>button.onclick=()=>{contractTab=button.dataset.contractJump;render()});$('#contract-add-api').onclick=addContractApi;$('#contract-add-field')?.addEventListener('click',()=>editContractField(contractTab));$('#add-algorithm-requirement')?.addEventListener('click',()=>editAlgorithmRequirement());document.querySelectorAll('[data-contract-edit]').forEach(button=>button.onclick=()=>{const [kind,index]=button.dataset.contractEdit.split(':');editContractField(kind,Number(index))});document.querySelectorAll('[data-requirement-edit]').forEach(button=>button.onclick=()=>editAlgorithmRequirement(Number(button.dataset.requirementEdit)));document.querySelectorAll('[data-mapping-edit]').forEach(button=>button.onclick=()=>{const [stageIndex,rowIndex]=button.dataset.mappingEdit.split(':').map(Number);editInputMapping(stageIndex,rowIndex)})}
function addContractApi(){studioDialog('新增 API',field('name','API 名稱','',{required:true,wide:true})+selectField('method','Method',option('POST','POST','POST')+option('GET','GET','POST'))+field('path','Endpoint','/v1/',{required:true})+field('summary','用途說明','',{required:true,wide:true}),data=>{if(!data.name.trim()||!data.path.trim())throw Error('API 名稱與 Endpoint 不可空白');if(contractData.apis.some(api=>api.path===data.path.trim()))throw Error('這個 Endpoint 已經存在');const id='api-'+Date.now(),api={id,name:data.name.trim(),method:data.method,path:data.path.trim(),summary:data.summary.trim(),request:[],response:[],algorithmRequirements:[],algorithms:[]};contractData.apis.push(api);selectedApiId=id;contractTab='request';saveContract();render();toast('已新增 API，請依序設定 Request、Algorithm Requirements、Input Mapping 與 Response')})}
function editContractField(kind,index){const api=currentApi(),list=kind==='variant'?api.variants[contractVariant].fields:api[kind],row=Number.isInteger(index)?list[index]:null,isResponse=kind==='response',requirementOptions=isResponse?option('always','固定回傳',row?.requirement||'always')+option('conditional','條件式回傳',row?.requirement||'always'):option('required','必要',row?.requirement||'required')+option('optional','選填',row?.requirement||'required');studioDialog(row?'編輯 API 欄位':'新增 API 欄位',field('name','名稱',row?.name||'',{required:true})+field('key','識別碼',row?.key||'',{required:true})+selectField('type','資料型別',['string','number','enum','array','object','boolean'].map(x=>option(x,x,row?.type||'string')).join(''))+selectField('requirement',isResponse?'回傳規則':'資料要求',requirementOptions)+(isResponse?field('condition','適用條件（固定回傳可留白）',row?.condition||'',{wide:true}):'')+field(isResponse?'mapping':'description',isResponse?'來源／組合規則':'說明',isResponse?row?.mapping||'':row?.description||'',{required:true,wide:true}),data=>{if(!data.name.trim()||!data.key.trim())throw Error('名稱與識別碼不可空白');if(isResponse&&data.requirement==='conditional'&&!data.condition.trim())throw Error('條件式回傳必須填寫適用條件');const next={...row,...data};if(row)list[index]=next;else list.push(next);saveContract()})}
function editAlgorithmRequirement(index){const api=currentApi(),list=api.algorithmRequirements||(api.algorithmRequirements=[]),row=Number.isInteger(index)?list[index]:null;studioDialog(row?'編輯 Algorithm Requirement':'新增 Algorithm Requirement',selectField('algorithmType','Algorithm 類型',['Body Dimension','Suggested Frame Size','Frame Configuration'].map(x=>option(x,x,row?.algorithmType||(api.id==='body'?'Body Dimension':api.id==='suggest'?'Suggested Frame Size':'Frame Configuration'))).join(''))+selectField('scope','版本解析方式',option('System Default','System Default',row?.scope||'System Default')+option('Bike Frame Assignment','Bike Frame Assignment',row?.scope||'System Default'))+field('outputs','必要 Outputs（以逗號分隔）',(row?.outputs||[]).join(', '),{required:true,wide:true})+field('appliesWhen','適用條件',row?.appliesWhen||'Always',{required:true,wide:true}),data=>{const outputs=data.outputs.split(',').map(x=>x.trim()).filter(Boolean);if(!outputs.length)throw Error('請至少設定一個必要 Output');const typeChanged=row&&row.algorithmType!==data.algorithmType,next={...row,algorithmType:data.algorithmType,scope:data.scope,outputs,appliesWhen:data.appliesWhen.trim(),current:row?.current||(data.scope==='System Default'?'尚未設定 Default':'依 request.frameId 取得 Default')};if(!row||typeChanged)next.inputMappings=declaredInputsFor(next);if(row)list[index]=next;else list.push(next);saveContract()})}
function editInputMapping(stageIndex,rowIndex){const api=currentApi(),stage=api.algorithmRequirements[stageIndex],row=stage.inputMappings[rowIndex];studioDialog(`設定 ${stage.algorithmType} Input`,field('target','Algorithm Input',row.target,{required:true,wide:true})+selectField('sourceType','來源類型',['API Request','Previous Algorithm Output','Frame Data','System Default','Constant'].map(x=>option(x,x,row.sourceType||'API Request')).join(''))+field('source','映射來源',row.source||'',{required:row.required,wide:true})+field('fallback','Fallback',row.fallback||'',{wide:true}),data=>{if(row.required&&!data.source.trim())throw Error('必要 Input 必須設定映射來源');Object.assign(row,data);saveContract()})}

function severityLabel(severity){return severity==='critical'?'重大':severity==='warning'?'警告':'資訊'}
function auditPage(){const open=auditIssues.filter(x=>x.status==='open'),critical=open.filter(x=>x.severity==='critical').length,warning=open.filter(x=>x.severity==='warning').length,affected=new Set(open.map(x=>x.object)).size,rows=auditIssues.filter(x=>auditFilter==='all'||auditFilter==='ignored'?auditFilter==='ignored'?x.status!=='open':true:x.category===auditFilter);const tabs=['all','Catalog Sync','Geometry','ignored'];return header('Audit Center','週期掃描 Catalog Sync 與 Geometry 資料，集中處理車架與資料品質問題。',`<button class="btn primary" id="audit-scan">${icon('check',16)}立即掃描</button>`)+`<div class="audit-stats"><div class="critical"><span>重大問題</span><strong>${critical}</strong><small>會阻擋資料使用或產生不可用結果</small></div><div class="warning"><span>警告</span><strong>${warning}</strong><small>可繼續使用，但資料不完整</small></div><div><span>受影響對象</span><strong>${affected}</strong><small>車架、尺寸或 Geometry 資料</small></div><div><span>最近完整掃描</span><strong class="time">${esc(auditSettings.lastScan)}</strong><small>下一次：${esc(auditNextRun())}</small></div></div><section class="audit-settings-strip"><div class="audit-setting-icon">${icon('check',18)}</div><div><span>週期掃描</span><strong>${esc(auditScheduleSummary())}</strong><small>下一次預計：${esc(auditNextRun())}</small></div><div class="audit-setting-icon mail">@</div><div><span>Email 通知</span><strong>${esc(auditEmailSummary())}</strong><small>${auditSettings.notificationLevel==='off'?'新問題不寄送通知':esc(auditSettings.emails)}</small></div><button class="btn small" id="audit-settings-inline">編輯設定</button></section><p class="audit-demo-note">Demo 設定會儲存在此瀏覽器；正式版由後端排程服務掃描，並在發現新的重大問題或警告時寄送 Email。</p><div class="tabs audit-tabs">${tabs.map(key=>`<button class="tab ${auditFilter===key?'active':''}" data-audit-filter="${esc(key)}">${key==='all'?'全部':key==='ignored'?'已忽略／已解決':key}</button>`).join('')}</div><section class="card"><div class="table-wrap"><table class="audit-table"><thead><tr><th>等級</th><th>類型</th><th>對象</th><th>問題</th><th>第一次發現</th><th>狀態</th><th></th></tr></thead><tbody>${rows.map(issue=>`<tr><td><span class="severity ${issue.severity}">${severityLabel(issue.severity)}</span></td><td>${esc(issue.category)}</td><td><strong>${esc(issue.object)}</strong><code class="block-code">${esc(issue.id)}</code></td><td class="definition-cell">${esc(issue.message)}</td><td>${esc(issue.firstSeen)}</td><td>${issue.status==='open'?'<span class="pill amber">待處理</span>':`<span class="pill">${issue.status==='ignored'?'已忽略':'已解決'}</span>`}</td><td><details class="action-menu"><summary aria-label="操作">⋯</summary><div class="action-popover"><button data-audit-action="open:${issue.id}">${esc(issue.action)}</button>${issue.status==='open'?`<button data-audit-action="resolved:${issue.id}">標記已解決</button><button data-audit-action="ignored:${issue.id}">暫時忽略</button>`:`<button data-audit-action="reopen:${issue.id}">重新開啟</button>`}</div></details></td></tr>`).join('')}</tbody></table></div></section><p class="footer-note">相同問題使用穩定 Issue Key 更新，不會在週期掃描時重複新增。正式版會保留第一次／最後一次發現時間與發生次數。</p>`}
function bindAudit(){document.querySelectorAll('[data-audit-filter]').forEach(button=>button.onclick=()=>{auditFilter=button.dataset.auditFilter;render()});$('#audit-settings-inline').onclick=editAuditSettings;$('#audit-scan').onclick=()=>{const now=new Date(),time=now.toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false});auditSettings.lastScan=`今天 ${time}`;saveAuditSettings();toast('已完成 Demo 掃描 · 3 項規則，沒有新增重複問題');render()};document.querySelectorAll('[data-audit-action]').forEach(button=>button.onclick=()=>{const [action,id]=button.dataset.auditAction.split(':'),issue=auditIssues.find(x=>x.id===id);if(!issue)return;if(action==='open'){toast('Demo：正式版會直接開啟對應資料');return}issue.status=action==='reopen'?'open':action;saveAudit();render();toast(action==='resolved'?'已標記為解決':action==='ignored'?'已暫時忽略':'已重新開啟')})}

function workspaceContractBikerFields(){const api=contractData.apis.find(x=>x.id==='body');return api.request.map(row=>{const value=W.input[row.key]||'',required=row.requirement==='required';if(row.control==='select')return selectField(row.key,row.name,row.options.map(item=>option(item,item==='male'?'男性':item==='female'?'女性':item,value)).join(''));return field(row.key,row.name,value,{type:row.control==='number'?'number':'text',min:row.key==='heightMm'?500:1,max:row.key==='heightMm'?2500:60,unit:row.unit,required,wide:row.key==='heightMm'})}).join('')}
const originalWorkspacePage=workspacePage;
var wfStepDefs=function(){const L=localized,api=id=>contractData.apis?.find(a=>a.id===id)||{};return [
{n:1,id:'body',name:'Body Dimension',src:L('Table','查表','查表'),path:api('body').path||'/v1/body-dimensions:calculate',
desc:L('Looks up the published Body Dimension Table and returns body dimensions.','查詢已發布的身體尺寸表，回傳身體數據。','查询已发布的身体尺寸表，回传身体数据。'),
input:L('Height · Shoe size · Gender','身高 · 鞋碼 · 性別','身高 · 鞋码 · 性别'),output:L('Body dimensions','身體數據','身体数据')},
{n:2,id:'suggest',name:'Suggested Frame Size',src:L('Chart','尺寸表','尺寸表'),path:api('suggest').path||'/v1/frame-size-recommendations:calculate',
desc:L('Matches height and inseam against the size chart assigned to the frame.','用身高與跨下長，比對車架指定的尺寸建議表。','用身高与跨下长，比对车架指定的尺寸建议表。'),
input:L('Frame · Height · Inseam from step 1','車架 · 身高 · 第 1 步的跨下長','车架 · 身高 · 第 1 步的跨下长'),output:L('Recommended size','建議尺寸','建议尺寸')},
{n:3,id:'config',name:'Frame Configuration',src:L('Algorithm','演算法','算法'),algo:true,path:api('config').path||'/v1/frame-configurations:calculate',
desc:L('Runs the algorithm assigned to the frame to calculate the saddle and handlebar setup.','執行車架指定的演算法，算出坐墊與車把設定。','执行车架指定的算法，算出坐垫与车把设置。'),
input:L('Frame · Size · Body dimensions from step 1 (or coordinates)','車架 · 尺寸 · 第 1 步的身體數據（或座標）','车架 · 尺寸 · 第 1 步的身体数据（或坐标）'),output:L('Saddle & handlebar setup','坐墊與車把設定','坐垫与车把设置')}]};
var workflowState=function(){const L=localized,stale=()=>({k:'stale',text:L('Inputs changed · run again','輸入已變更，請重新計算','输入已变更，请重新计算')}),idle=()=>({k:'idle',text:L('Not run yet','尚未執行','尚未执行')}),state=[];
const body=W.bodyRun,coordOnly=!body&&W.snapshot&&W.snapshot.mode==='coordinates';
if(body&&!body.error){const calc=body.output?.results?.legLengthMm,typed=Number(W.input.legLengthMm),over=typed&&calc&&Math.round(typed)!==Math.round(calc),leg=over?typed:calc,tag=over?L(' · override',' · 手動覆寫',' · 手动覆盖'):'';state.push({k:'done',text:leg?L(`Inseam ${Math.round(leg)} mm`,`跨下長 ${Math.round(leg)} mm`,`跨下长 ${Math.round(leg)} mm`)+tag:L('Calculated','已計算','已计算')})}
else if(body&&body.error)state.push({k:'error',text:L('Lookup failed','查表失敗','查表失败')});
else if(!coordOnly&&(W.suggest||W.snapshot))state.push(stale());
else if(coordOnly)state.push({k:'skip',text:L('Skipped · coordinates mode','略過（座標模式）','略过（坐标模式）')});
else state.push(idle());
const sg=W.suggest,run=sg?.algorithmRun;
if(!sg)state.push(idle());
else if(!run)state.push({k:'error',text:L('No size chart assigned','尚未指派尺寸表','尚未指派尺寸表')});
else if(run.error)state.push({k:'error',text:L('Size chart unavailable','尺寸表無法使用','尺寸表无法使用')});
else if(!run.rows?.length)state.push({k:'warn',text:L('No matching size','沒有符合的尺寸','没有符合的尺寸')});
else state.push({k:'done',text:L(`Size ${run.rows[0].size}`,`建議 ${run.rows[0].size}`,`建议 ${run.rows[0].size}`)});
if(sg&&state[1].k!=='idle'&&outdated('suggest'))state[1]=stale();
const snap=W.snapshot,cr=snap?.algorithmRun;
if(!snap)state.push(idle());
else if(!cr||cr.error)state.push({k:'error',text:L('Algorithm failed','演算法執行失敗','算法执行失败')});
else{let stem=null;try{if(result===snap)stem=configData(W.size).stemMm}catch(e){}if(stem==null)stem=cr.output?.results?.stemMm;state.push({k:'done',text:`${W.size||''}${stem!=null?L(` · stem ${Math.round(stem)} mm`,` · 龍頭 ${Math.round(stem)} mm`,` · 龙头 ${Math.round(stem)} mm`):''}`})}
if(state[2]?.k==='done'&&!wfSuggestedSize(snap.frame?.id))state[2]={k:'warn',text:state[2].text+L(' · default size',' · 預設尺寸',' · 默认尺寸')};
if(snap&&state[2].k!=='idle'&&outdated('config'))state[2]=stale();
if(!selectedAlgorithm('suggest'))state[1]={k:'error',text:L('No size chart assigned','尚未指派尺寸表','尚未指派尺寸表')};
if(!selectedAlgorithm('config'))state[2]={k:'error',text:L('No algorithm assigned','尚未指派演算法','尚未指派算法')};
return state};
var wfDot=function(k,n){return `<span class="wf-dot">${k==='done'||k==='skip'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>':k==='error'||k==='warn'?'!':n}</span>`};
var workflowSteps=function(state=workflowState(),defs=wfStepDefs()){const L=localized,doneCount=state.filter(x=>x.k==='done'||x.k==='skip').length;
return `<ol class="wf-track" aria-label="${L('Workflow progress','流程進度','流程进度')}">${defs.map((d,i)=>{const t=state[i];return `<li class="wf-item is-${t.k}"><button type="button" class="wf-step" data-wf-target="${d.n}" aria-label="${L('Go to step','前往第','前往第')} ${d.n}: ${d.name} — ${esc(t.text)}">${wfDot(t.k,d.n)}<span class="wf-copy"><span class="wf-name">${d.name}</span><span class="wf-line"><span class="wf-src${d.algo?' algo':''}">${d.src}</span><span class="wf-status">${esc(t.text)}</span></span></span></button></li>`}).join('')}</ol><div class="wf-meta"><span>${L(`${doneCount} of 3 steps complete`,`已完成 ${doneCount}／3 步`,`已完成 ${doneCount}／3 步`)}</span><button type="button" class="wf-contract" data-nav="contract">${L('API Contract','API 合約','API 合约')} →</button></div>`};
var wfSectionHead=function(d,t){const L=localized;return `<div class="wf-sec-title">${wfDot(t.k,d.n)}<div><div class="wf-sec-name"><span class="wf-sec-step">${L('Step','步驟','步骤')} ${d.n}</span><h2 id="wf-step-${d.n}-title">${d.name}</h2></div><p><span class="wf-src${d.algo?' algo':''}">${d.src}</span>${d.desc}<button type="button" class="wf-api" data-nav="contract" data-wf-api="${d.id}">${L(`Check ${d.name} API`,`查看 ${d.name} API`,`查看 ${d.name} API`)}${icon('arrow',16)}</button></p></div></div><div class="wf-sec-side"></div>`};
var wfSizeNote=function(){const L=localized,frameId=W.snapshot?.frame?.id||W.input.frameId,sug=wfSuggestedSize(frameId),size=W.size||W.requestedSize?.size||'';if(!size&&!sug)return '';const shown=size||sug;let note,cls='';if(sug&&shown===sug)note=L('from step 2','沿用步驟 2 的建議','沿用步骤 2 的建议');else if(sug){note=L(`chosen manually · step 2 suggests ${sug}`,`手動選擇 · 步驟 2 建議 ${sug}`,`手动选择 · 步骤 2 建议 ${sug}`);cls=' is-diff'}else note=L('default size · run step 2 to use the suggestion','預設尺寸 · 先執行步驟 2 可沿用建議','默认尺寸 · 先执行步骤 2 可沿用建议');return `<span class="wf-size${cls}"><b>${L('Size','尺寸','尺寸')}</b>${esc(shown)} · ${note}</span>`};
var wfRequestJson=function(){return JSON.stringify({biker:{heightMm:Number(W.input.heightMm),gender:W.input.gender,shoeSize:Number(W.input.shoeSize),shoeSizeSystem:W.input.shoeSizeSystem},bikeFrameId:W.input.frameId},null,2)};
var wfResults=function(tab){const keep=W.tab;W.tab=tab;try{return workspaceResults()}finally{W.tab=keep}};
var wfResultsBase=wfResults;wfResults=function(tab){const h=wfResultsBase(tab);if(tab!=='config')return h;const t=document.createElement('template');t.innerHTML=h;const head=t.content.querySelector('.card-head'),btn=t.content.querySelector('#calculate-config'),mode=t.content.querySelector('.input-mode');if(!btn||!mode)return h;const row=document.createElement('div');row.className='wf-run-row';mode.replaceWith(row);row.append(mode,btn);if(head&&!head.querySelector('button,a,select'))head.remove();return t.innerHTML};
var updateWorkflowSteps=function(){const state=workflowState(),defs=wfStepDefs(),tr=document.getElementById('wf-progress');if(tr)tr.innerHTML=workflowSteps(state,defs);defs.forEach((d,i)=>{const sec=document.getElementById('wf-step-'+d.n);if(sec){sec.className='wf-sec is-'+state[i].k;sec.querySelector('.wf-sec-head').innerHTML=wfSectionHead(d,state[i])}});const pre=document.getElementById('wf-request-json');if(pre)pre.textContent=wfRequestJson();bindWorkflowSteps()};
var bindWorkflowSteps=function(){document.querySelectorAll('[data-wf-target]').forEach(b=>b.onclick=()=>document.getElementById('wf-step-'+b.dataset.wfTarget)?.scrollIntoView({behavior:'smooth',block:'start'}));document.querySelectorAll('#wf-progress [data-nav],.wf-sec-head [data-nav]').forEach(b=>b.onclick=()=>{if(b.dataset.wfApi&&contractData.apis.some(a=>a.id===b.dataset.wfApi)){selectedApiId=b.dataset.wfApi;contractTab='request'}navigate(b.dataset.nav)});const sz=document.getElementById('workspace-size');if(sz)sz.onchange=()=>setTimeout(updateWorkflowSteps,0);const d=document.getElementById('dimensions-details');if(d&&d.closest('.wf-sec'))d.oninput=e=>{captureWorkspace();if(dims.some(([k])=>k===e.target.name))delete W.estimated[e.target.name];staleWorkspace()}};
refreshWorkspaceResults=function(){const c=document.getElementById('workspace-results');if(!c)return;const s=document.getElementById('wf-suggest-results');if(s){s.innerHTML=wfResults('suggest');c.innerHTML=wfResults('config')}else c.innerHTML=workspaceResults();bindWorkspaceResults();updateWorkflowSteps()};
{const origStale=staleWorkspace;staleWorkspace=function(){try{return origStale.apply(this,arguments)}finally{updateWorkflowSteps()}};const origBody=runBodyDimension;runBodyDimension=function(){try{return origBody.apply(this,arguments)}finally{updateWorkflowSteps()}};const origPanel=workspaceAlgorithmPanel;workspaceAlgorithmPanel=function(){const h=origPanel().replace(/<details class="api-preview">[\s\S]*?<\/details>/,''),t=document.createElement('template');t.innerHTML=h;t.content.querySelectorAll('.workspace-algorithm-choice').forEach(c=>{const sel=c.querySelector('select'),st=c.querySelector('.algorithm-status');if(!sel||!st)return;const w=document.createElement('div');w.className='wf-select-wrap';sel.replaceWith(w);w.append(sel,st)});return t.innerHTML};['input','change'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest?.('#workspace-form,#coordinate-form,#dimensions-details'))setTimeout(updateWorkflowSteps,0)}));}
var wfSuggestedSize=function(frameId){const sg=W.suggest,rows=sg?.algorithmRun?.rows;if(!rows?.length||outdated('suggest'))return null;if(frameId&&sg.frame?.id!==frameId)return null;return rows[0].size};
{const origRun=runCalculation;runCalculation=function(kind){const out=origRun.apply(this,arguments);if(kind==='suggest'){const fid=W.suggest?.frame?.id,size=wfSuggestedSize(fid);if(size){W.requestedSize={frameId:fid,size};if(!W.snapshot||W.snapshot.frame.id===fid)W.size=size;refreshWorkspaceResults()}}return out}}
workspacePage=function(){const L=localized,defs=wfStepDefs(),state=workflowState(),tpl=document.createElement('template');tpl.innerHTML=originalWorkspacePage();const r=tpl.content,q=s=>r.querySelector(s);
const head=q('.page-head'),notice=q('.notice'),shared=q('.shared-input'),details=q('#dimensions-details'),algos=q('#workspace-algorithms');
{const desc=head?.querySelector('p');if(desc)desc.innerHTML=L('Validate API inputs, configured data sources, and frame results in a sandbox.','在測試環境中驗證 API 輸入、設定資料與車架結果。','在测试环境中验证 API 输入、设置资料与车架结果。')}
shared.classList.add('wf-shared');const ch=shared.querySelector('.card-head');if(ch)ch.innerHTML=`<div><h2>${L('Shared input','共用輸入','共享输入')}</h2><p class="sub">${L('Fill in once — the three steps below read from these fields. Fields are generated from the API Request Schema.','填寫一次，下方三個步驟都會讀取這些欄位。欄位由 API Request Schema 產生。','填写一次，下方三个步骤都会读取这些栏位。栏位由 API Request Schema 产生。')}</p></div>`;


let step1='';if(details){details.remove();details.setAttribute('open','');details.querySelectorAll('input,select,textarea,button').forEach(el=>el.setAttribute('form','workspace-form'));step1=details.outerHTML}
const sec=(i,body)=>{const d=defs[i],t=state[i];return `<section class="wf-sec is-${t.k}" id="wf-step-${d.n}" aria-labelledby="wf-step-${d.n}-title"><header class="wf-sec-head">${wfSectionHead(d,t)}</header><div class="wf-sec-body">${body}</div></section>`};
setTimeout(bindWorkflowSteps,0);
return (head?head.outerHTML:'')+shared.outerHTML+`<div class="wf-flow">`+sec(0,step1)+sec(1,`<div id="wf-suggest-results" class="card">${wfResults('suggest')}</div>`)+sec(2,`<div class="card wf-merged">`+(algos?algos.outerHTML:'')+`<div id="workspace-results" class="card">${wfResults('config')}</div></div>`)+`</div>`}

/* 2b. One frame-size control: next to Calculate in step 3 (result card no longer has its own) */
var wfResultsWithRow=wfResults;wfResults=function(tab){const h=wfResultsWithRow(tab);if(tab!=='config')return h;const t=document.createElement('template');t.innerHTML=h;t.content.querySelectorAll('.size-selector').forEach(e=>e.remove());const row=t.content.querySelector('.wf-run-row'),btn=row&&row.querySelector('#calculate-config'),frame=db.frames.find(f=>f.id===(W.snapshot?.frame?.id||W.input.frameId)),sizes=frame?.availableSizes||[];if(!btn||!sizes.length)return t.innerHTML;if(!sizes.includes(W.size))W.size=sizes.includes('M')?'M':sizes[0];const L=localized,grp=document.createElement('div');grp.className='wf-run-actions';grp.innerHTML=`<label class="wf-size-field"><span>${L('Frame size','車架尺寸','车架尺寸')}</span><select id="workspace-size">${sizes.map(z=>option(z,z,W.size)).join('')}</select></label>`;btn.replaceWith(grp);grp.append(btn);const note=wfSizeNote();if(note)row.insertAdjacentHTML('afterend',`<p class="wf-size-hint">${note}</p>`);return t.innerHTML};
/* 3. Frames without a size chart: grouped last in the select, and flagged on the bike card */
var wfPageBase=workspacePage;workspacePage=function(){const h=wfPageBase(),t=document.createElement('template');t.innerHTML=h;const sel=t.content.querySelector('select[name="frameId"]');if(sel){const L=localized,ok=document.createElement('optgroup'),no=document.createElement('optgroup');ok.label=L('Ready','可使用','可使用');no.label=L('Size chart not assigned · step 2 unavailable','尚未指派尺寸表 · 無法執行步驟 2','尚未指派尺寸表 · 无法执行步骤 2');[...sel.options].forEach(o=>{if(!o.value)return;const f=db.frames.find(x=>x.id===o.value);if(!f)return;if(sizeChartAssignments[f.id])ok.append(o);else{o.textContent=`${f.name} · ${f.modelYear}`;no.append(o)}});sel.append(ok);if(no.children.length)sel.append(no)}return t.innerHTML};
var wfBikeBase=workspaceBike;workspaceBike=function(){const h=wfBikeBase(),id=W.input.frameId;if(!id||sizeChartAssignments[id])return h;const L=localized;return h+`<p class="wf-frame-warn" role="status">${L('This frame has no size chart, so step 2 cannot suggest a size. Step 3 will use the size you pick.','此車架尚未指派尺寸表，步驟 2 無法建議尺寸；步驟 3 會使用你手動選擇的尺寸。','此车架尚未指派尺寸表，步骤 2 无法建议尺寸；步骤 3 会使用你手动选择的尺寸。')}</p>`};
/* 4. Step 1: shorter override hint (the step header already says where values come from) */
var wfPageBase4=workspacePage;workspacePage=function(){const h=wfPageBase4(),t=document.createElement('template');t.innerHTML=h;const p=t.content.querySelector('#dimensions-details .dimension-toolbar .sub');if(p)p.textContent=localized('Calculated values fill in below. Edit one only to test an override.','計算結果會填入下方；只有測試覆寫時才需要修改。','计算结果会填入下方；只有测试覆盖时才需要修改。');return t.innerHTML};
/* 4 + 6. Result cards: no repeated head text; step 3 folds the Executed block into the execution chain */
var wfResultsBase4=wfResults;wfResults=function(tab){const h=wfResultsBase4(tab),t=document.createElement('template');t.innerHTML=h;if(tab==='suggest'){const head=[...t.content.children].find(e=>e.classList.contains('card-head'));head?.querySelectorAll('h2,.sub').forEach(e=>e.remove());head?.classList.add('wf-head-actions')}if(tab==='config'){const run=t.content.querySelector('.algorithm-run');if(run&&run.className.trim()==='algorithm-run'){const name=run.querySelector('strong')?.textContent.trim(),ver=run.querySelector('.pill')?.textContent.trim(),note=[...t.content.querySelectorAll('.result-note')].find(n=>name&&n.textContent.includes(name));if(note&&ver){note.innerHTML=note.innerHTML.replace(name,`<strong>${esc(name)} ${esc(ver)}</strong>`);note.classList.add('wf-exec-line');run.remove()}}}return t.innerHTML};
/* 5. Step 3 algorithm card: say what the override does, not what steps 1 and 2 use */
var wfPanelBase5=workspaceAlgorithmPanel;workspaceAlgorithmPanel=function(){const h=wfPanelBase5(),t=document.createElement('template');t.innerHTML=h;const p=t.content.querySelector('.workspace-algorithm-card>.card-head .sub');if(p)p.textContent=localized('Pick another published algorithm to test it here. The production API always uses the algorithm assigned to the frame.','可在此改用其他已發布的演算法測試；正式 API 一律使用車架指派的演算法。','可在此改用其他已发布的算法测试；正式 API 一律使用车架指派的算法。');return t.innerHTML};
/* 7. Calculation toasts say what actually finished */
var wfToastBase=toast;toast=function(m){if(m!=='已完成 Body Dimension → 建議尺寸'&&m!=='已完成必要的 Algorithm Pipeline')return wfToastBase.apply(this,arguments);const kind=m.includes('建議尺寸')?'suggest':'config';setTimeout(()=>{const L=localized,st=workflowState(),s=kind==='suggest'?st[1]:st[2],n=kind==='suggest'?2:3;let msg;if(s.k==='done')msg=kind==='suggest'?L(`Step 2 done · suggested ${W.suggest.algorithmRun.rows[0].size}, carried into step 3`,`步驟 2 完成 · 建議 ${W.suggest.algorithmRun.rows[0].size}，已帶入步驟 3`,`步骤 2 完成 · 建议 ${W.suggest.algorithmRun.rows[0].size}，已带入步骤 3`):L(`Step 3 done · ${s.text}`,`步驟 3 完成 · ${s.text}`,`步骤 3 完成 · ${s.text}`);else if(kind==='config'&&s.k==='warn')msg=L(`Step 3 ran on the default size ${W.size} · run step 2 for a suggested size`,`步驟 3 以預設尺寸 ${W.size} 計算 · 執行步驟 2 可取得建議尺寸`,`步骤 3 以默认尺寸 ${W.size} 计算 · 执行步骤 2 可取得建议尺寸`);else msg=L(`Step ${n}: ${s.text}`,`步驟 ${n}：${s.text}`,`步骤 ${n}：${s.text}`);wfToastBase(msg)},0)};

/* API Contract flow (2026-12-02): 1→2→3 chain catalog, no principle notice, slim header, same four tabs for every API. */
var ctChainIds=['body','suggest','config'];
var ctFieldKeys=function(api,kind){if(!api)return[];const own=(api[kind]||[]).map(f=>f.key);if(kind==='request'&&api.variants)Object.values(api.variants).forEach(v=>(v.fields||[]).forEach(f=>own.push(f.key)));return own};
var ctHandoff=function(fromId,fromKey,toId,toKey){const a=contractData.apis.find(x=>x.id===fromId),b=contractData.apis.find(x=>x.id===toId);const ok=ctFieldKeys(a,'response').includes(fromKey)&&ctFieldKeys(b,'request').includes(toKey);return `<span class="ct-field${ok?'':' is-missing'}" title="${ok?'':localized('Field not found in one of the two contracts','其中一份合約找不到這個欄位','其中一份合约找不到这个字段')}"><code>${esc(fromKey)}</code>${fromKey===toKey?'':` → <code>${esc(toKey)}</code>`}</span>`};
var ctItem=function(item,n,active){return `<button class="api-item ct-step ${active?'active':''}" data-api-id="${item.id}">${n?`<span class="ct-num">${n}</span>`:''}<span class="ct-body"><strong>${esc(item.name)}</strong><small>${esc(item.summary)}</small></span></button>`};
var ctCatalog=function(api){const chain=ctChainIds.map(id=>contractData.apis.find(a=>a.id===id)).filter(Boolean),others=contractData.apis.filter(a=>!ctChainIds.includes(a.id));return `<div class="catalog-title"><span class="eyebrow">API</span><strong>${contractData.apis.length}</strong></div><div class="ct-chain">`+chain.concat(others).map(item=>ctItem(item,0,item.id===api.id)).join('')+'</div>'};
var ctPageBase=contractPage;
contractPage=function(){const api=currentApi(),algo=api.id==='config'||!['body','suggest'].includes(api.id);if(['source','requirements','mapping'].includes(contractTab))contractTab='execution';if(!['request','execution','response','preview'].includes(contractTab))contractTab='request';const want=contractTab;let html;if(want==='execution'){if(algo){contractTab='requirements';html=ctPageBase();contractTab='mapping';const extra=ctPageBase();const tx=document.createElement('template');tx.innerHTML=extra;const sec=tx.content.querySelector('.contract-content');contractTab=want;const t0=document.createElement('template');t0.innerHTML=html;const main=t0.content.querySelector('.contract-content');if(main&&sec){const part=document.createElement('div');part.className='ct-exec-part';part.innerHTML=sec.innerHTML;main.after(part);part.classList.add('card','contract-content')}html=t0.innerHTML}else{contractTab='source';html=ctPageBase()}}else html=ctPageBase();contractTab=want;const t=document.createElement('template');t.innerHTML=html;const c=t.content;c.querySelector('.contract-principle')?.remove();const cat=c.querySelector('.api-catalog');if(cat){cat.classList.add('ct-catalog');cat.innerHTML=ctCatalog(api)}const hero=c.querySelector('.api-hero');if(hero)hero.outerHTML=`<div class="api-hero ct-hero"><h2>${esc(api.name)}</h2><div class="ct-meta"><span class="method-badge">${esc(api.method)}</span><code>${esc(api.path)}</code><span class="pill green">Active</span><span class="ct-ver">v1</span></div></div>`;const tabs=c.querySelector('.contract-tabs');if(tabs)tabs.innerHTML=[['request','Request Schema'],['execution','Execution'],['response','Response Schema'],['preview','JSON Preview']].map(([k,l])=>`<button class="tab ${want===k?'active':''}" data-contract-tab="${k}" role="tab" aria-selected="${want===k}">${l}</button>`).join('');return t.innerHTML};
/* All APIs share the same four tabs, so switching API keeps the open tab. */
var ctBindBase=bindContract;
bindContract=function(){ctBindBase();document.querySelectorAll('[data-api-id]').forEach(b=>b.onclick=()=>{selectedApiId=b.dataset.apiId;render()})};
/* "Test in Fitting Test" link on each chain API (2026-12-02): opens the matching workspace step. */
var ctPageBase2=contractPage;
contractPage=function(){const html=ctPageBase2(),n=ctChainIds.indexOf(currentApi().id)+1;if(!n)return html;const t=document.createElement('template');t.innerHTML=html;const hero=t.content.querySelector('.ct-hero');if(hero){const head=document.createElement('div');head.className='ct-hero-top';const h2=hero.querySelector('h2');hero.prepend(head);head.append(h2);head.insertAdjacentHTML('beforeend',`<button type="button" class="ct-test" data-ct-test="${n}">${localized(`Test in Fitting Workspace · step ${n}`,`在 Fitting 工作區測試 · 步驟 ${n}`,`在 Fitting 工作区测试 · 步骤 ${n}`)} <span aria-hidden="true">→</span></button>`)}return t.innerHTML};
var ctBindBase2=bindContract;
bindContract=function(){ctBindBase2();document.querySelectorAll('[data-ct-test]').forEach(b=>b.onclick=()=>{const n=b.dataset.ctTest;navigate('workspace');const go=(tries)=>{const sec=document.getElementById('wf-step-'+n);if(!sec){if(tries)setTimeout(()=>go(tries-1),60);return}sec.scrollIntoView({block:'start'});sec.classList.add('ct-flash');setTimeout(()=>{const again=document.getElementById('wf-step-'+n);if(again&&again!==sec){again.scrollIntoView({block:'start'});again.classList.add('ct-flash');setTimeout(()=>again.classList.remove('ct-flash'),1400)}},200);setTimeout(()=>sec.classList.remove('ct-flash'),1600)};setTimeout(()=>go(10),60)})};

/* Step headers (2026-12-03): each step's Calculate button shows at the top of the header's right column.
   The original button stays in the step body (hidden), so workspace.js keeps binding and updating it;
   the header copy has one shared label ("Calculate", no icon), mirrors the disabled state and forwards clicks. */
var wfRunIds={'wf-step-1':'estimate-dimensions','wf-step-2':'calculate-suggest','wf-step-3':'calculate-config'};
var wfSyncRun=function(){Object.entries(wfRunIds).forEach(([secId,btnId])=>{const sec=document.getElementById(secId),side=sec&&sec.querySelector('.wf-sec-side'),orig=sec&&sec.querySelector('.wf-sec-body #'+btnId);if(!side)return;let p=side.querySelector('.wf-run-proxy');if(!orig){if(p)p.remove();return}
if(!p){p=document.createElement('button');p.type='button';p.className='btn primary wf-run-proxy';p.onclick=()=>document.getElementById(secId)?.querySelector('.wf-sec-body #'+btnId)?.click();side.prepend(p)}
const label=localized('Calculate','計算','计算');if(p.textContent!==label)p.textContent=label;if(p.disabled!==orig.disabled)p.disabled=orig.disabled})};
var wfRunBase=updateWorkflowSteps;updateWorkflowSteps=function(){wfRunBase.apply(this,arguments);wfSyncRun()};
(function(){const app=document.getElementById('app');if(!app||window.MutationObserver===undefined)return;let queued=false;new MutationObserver(()=>{if(queued||page!=='workspace')return;queued=true;requestAnimationFrame(()=>{queued=false;wfSyncRun()})}).observe(app,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled']})})();

/* Step 2 (2026-12-03): show a second choice next to the suggested size.
   Sizes whose height and inseam ranges both contain the rider come first (unchanged).
   If only one size fits, the second choice is the closest other available size on the chart,
   measured by how far height and inseam fall outside its ranges (relative to the range width). */
var wfSuggestBase=executeWorkspaceAlgorithm;
executeWorkspaceAlgorithm=function(type,frame){const run=wfSuggestBase.apply(this,arguments);if(type!=='suggest'||!run||run.error||!run.rows||run.rows.length!==1)return run;
const chart=workspaceSizeChart(frame?.id);if(!chart)return run;const height=(Number(W.input.heightMm)||1750)/10,inseam=(Number(W.input.legLengthMm)||815)/10;
const range=t=>{const n=String(t).match(/\d+(?:\.\d+)?/g)?.map(Number)||[];return n.length<2?null:{min:n[0],max:n[1],span:Math.max(n[1]-n[0],1),center:(n[0]+n[1])/2}};
const out=(v,r)=>v<r.min?(r.min-v)/r.span:v>r.max?(v-r.max)/r.span:0;
let best=null;chart.rows.forEach(row=>{const size=row[0];if(!frame.availableSizes.includes(size)||size===run.rows[0].size)return;const h=range(row[1]),s=range(row[2]);if(!h||!s)return;
const d=out(height,h)+out(inseam,s),tie=Math.abs(height-h.center)/h.span+Math.abs(inseam-s.center)/s.span,miss=[out(height,h)?'height':null,out(inseam,s)?'inseam':null].filter(Boolean);
if(!best||d<best.d||(d===best.d&&tie<best.tie))best={d,tie,size,miss,output:{results:{heightMatch:row[1],inseamMatch:row[2]}}}});
if(best)run.alternative=best;return run};
suggestionResult=(function(base){return function(){const run=W.suggest&&W.suggest.algorithmRun;if(!run||run.error||!run.rows||!run.rows.length)return base.apply(this,arguments);const L=localized;
const second=run.rows[1]||run.alternative;
const item=(r,label,note)=>`<div class="rank${note!==undefined?' rank-second':''}"><div class="rank-size">${esc(r.size)}</div><div class="rank-copy"><h3>${label}</h3><span class="sub">${L('Height','身高','身高')} ${esc(r.output.results.heightMatch)} · Inseam ${esc(r.output.results.inseamMatch)}${note?` · ${note}`:''}</span></div></div>`;
const missNote=r=>{if(!r.miss||!r.miss.length)return '';const m=r.miss.map(k=>k==='height'?L('height','身高','身高'):'inseam').join(L(' and ','與','与'));return L(`${m} slightly outside the range`,`${m}略超出範圍`,`${m}略超出范围`)};
const badge=`<div class="algorithm-run"><div><span class="eyebrow">${L('Executed','實際執行','实际执行')}</span><strong>${esc(run.algorithm.name)}</strong> <span class="pill green">${esc(run.version.label)} · Published</span></div>${run.assignment&&!run.assignment.isDefault?`<small>${L('Manual selection for this run','本次手動選擇','本次手动选择')}</small>`:''}</div>`;
let html=badge+item(run.rows[0],L('Suggested size','建議尺寸','建议尺寸'));
if(second)html+=item(second,L('Second choice','次要推薦','次要推荐'),run.rows[1]?'':missNote(second));
run.rows.slice(2).forEach(r=>{html+=item(r,L('Also within range','同樣落在範圍內','同样落在范围内'),'')});
return html+`<div class="result-note">${L('The suggested size has both height and inseam within the assigned chart ranges. The second choice is the next closest size.','建議尺寸的身高與 Inseam 都落在已指派尺寸表範圍內；次要推薦為次接近的尺寸。','建议尺寸的身高与 Inseam 都落在已指派尺寸表范围内；次要推荐为次接近的尺寸。')}</div>`}})(suggestionResult);

/* Step 3 (2026-12-03): the system picks the algorithm (the frame's assigned default), so the
   picker only names the algorithm category, the same one Rules Library lists: Frame Configuration. */
var wfSelectedBase=selectedAlgorithm;
selectedAlgorithm=function(type){if(type!=='config')return wfSelectedBase.apply(this,arguments);const options=assignedAlgorithms(type);return options.find(x=>x.assignment.isDefault)||options[0]||null};
var wfChoiceBase=algorithmChoice;
algorithmChoice=function(type,label){const html=wfChoiceBase.apply(this,arguments);if(type!=='config')return html;const t=document.createElement('template');t.innerHTML=html;const sel=t.content.querySelector('select[data-work-algorithm]'),chosen=selectedAlgorithm('config');
const eb=t.content.querySelector('.eyebrow');if(eb&&sel){const lab=document.createElement('label');lab.className='field';const fl=document.createElement('span');fl.className='field-label';fl.textContent=localized('Algorithm','演算法','算法');eb.replaceWith(lab);lab.append(fl,sel)}
if(sel){sel.innerHTML='';const o=document.createElement('option');o.value=chosen?chosen.algorithm.id:'';o.textContent=localized('Frame Configuration','車架設定','车架设置');o.selected=true;sel.appendChild(o)}
t.content.querySelectorAll('.algorithm-status').forEach(e=>e.remove());return t.innerHTML};

/* API versions and status (2026-12-04; Active and Published swapped 2026-12-08).
   Draft → Active → Published (publishing a version sends the previous Published one back to Active). Draft and Active can be edited;
   Active versions are what Fitting Workspace runs; Published is what the storefront calls and is read-only (change it by
   duplicating it into a new version). */
var ctStatusSeed={body:[['v1','Published']],suggest:[['v1','Published'],['v2','Active']],config:[['v1','Active']]};
var ctStatusText=s=>({Draft:localized('Draft','草稿','草稿'),Published:localized('Published','已發布','已发布'),Active:localized('Active','已啟用','已启用'),Retired:localized('Retired','已停用','已停用'),Suspended:localized('Suspended','已暫停','已暂停')})[s]||s;
var ctStatusPill=s=>`<span class="pill ct-status ct-status-${s.toLowerCase()}">${ctStatusText(s)}</span>`;
var ctVersions=function(api){if(!Array.isArray(api.versions)||!api.versions.length)api.versions=(ctStatusSeed[api.id]||[['v1','Draft']]).map(([v,status])=>({v,status}));return api.versions};
var ctSelVer={};
var ctVer=function(api){const vs=ctVersions(api);return vs.find(x=>x.v===ctSelVer[api.id])||vs[vs.length-1]};
var ctEditable=v=>v.status==='Draft'||v.status==='Active';
/* The version Fitting Workspace runs: newest Active, else the Published one */
var ctTestVer=function(api){const vs=ctVersions(api);return [...vs].reverse().find(x=>x.status==='Active')||vs.find(x=>x.status==='Published')};
var ctSummary=function(api){const vs=ctVersions(api),a=vs.find(x=>x.status==='Published'),rest=vs.filter(x=>x.status==='Draft'||x.status==='Active');return [a&&`${ctStatusText('Published')} ${a.v}`,...rest.map(x=>`${ctStatusText(x.status)} ${x.v}`)].filter(Boolean).join(' · ')||vs.map(x=>`${ctStatusText(x.status)} ${x.v}`).join(' · ')};

ctItem=function(item,n,active){return `<button class="api-item ct-step ${active?'active':''}" data-api-id="${item.id}"><span class="ct-body"><strong>${esc(item.name)}</strong><small>${esc(item.summary)}</small><span class="ct-ver-line">${ctSummary(item)}</span></span></button>`};

var ctPageBase3=contractPage;
contractPage=function(){const html=ctPageBase3(),api=currentApi(),ver=ctVer(api),vs=ctVersions(api),n=ctChainIds.indexOf(api.id)+1,L=localized;const t=document.createElement('template');t.innerHTML=html;const c=t.content;const hero=c.querySelector('.ct-hero');if(hero){const open=vs.some(x=>x.status==='Draft'||x.status==='Active');let acts='';if(ver.status==='Draft')acts=`<button type="button" class="btn" data-ct-newver>${L('Duplicate','複製','复制')}</button><button type="button" class="btn primary" data-ct-activate>${L('Activate','啟用','启用')}</button>`;else if(ver.status==='Active')acts=(n?`<button type="button" class="btn" data-ct-test="${n}">${L('Test in Fitting Workspace','到 Fitting 工作區測試','到 Fitting 工作区测试')}</button>`:'')+`<button type="button" class="btn" data-ct-newver>${L('Duplicate','複製','复制')}</button><button type="button" class="btn primary" data-ct-publish>${L('Publish','發布','发布')}</button>`;else if(ver.status==='Published')acts=(n?`<button type="button" class="btn" data-ct-test="${n}">${L('Test in Fitting Workspace','到 Fitting 工作區測試','到 Fitting 工作区测试')}</button>`:'')+`<button type="button" class="btn" data-ct-newver>${L('Duplicate','複製','复制')}</button>`;const pick=`<select class="ct-ver-select" data-ct-version aria-label="${L('Version','版本','版本')}">${ctNewestFirst(vs).map(x=>`<option value="${x.v}" ${x.v===ver.v?'selected':''}>${x.v} · ${ctStatusText(x.status)}</option>`).join('')}</select>`;hero.innerHTML=`<div class="ct-hero-top"><h2>${esc(api.name)}</h2><div class="ct-actions">${pick}${acts}</div></div><div class="ct-meta"><span class="method-badge">${esc(api.method)}</span><code>${esc(api.path)}</code>${ctStatusPill(ver.status)}</div>`}
if(!ctEditable(ver)){c.querySelectorAll('#contract-add-field,[data-contract-edit],[data-requirement-edit],[data-mapping-edit],#add-algorithm-requirement').forEach(b=>b.remove());c.querySelectorAll('table').forEach(tb=>{const rows=[...tb.rows];if(rows.length&&rows.every(r=>{const last=r.cells[r.cells.length-1];return last&&!last.textContent.trim()}))rows.forEach(r=>r.cells[r.cells.length-1].remove())});const first=c.querySelector('.contract-content');if(first){const head=first.querySelector(':scope>.card-head');const open=vs.some(x=>x.status==='Draft'||x.status==='Active');(head||first).insertAdjacentHTML(head?'afterend':'afterbegin',`<div class="ct-lock">${icon('info',16)}<span>${ver.status==='Published'?L('This version is live for users and read-only.','這個版本正在前台使用，無法編輯。','这个版本正在前台使用，无法编辑。'):L('This version is retired and read-only.','這個版本已停用，無法編輯。','这个版本已停用，无法编辑。')} ${ver.status==='Retired'||open?L('Switch to the newer version to make changes.','請切換到較新的版本修改。','请切换到较新的版本修改。'):L('Duplicate it to make changes.','請複製成新版本後修改。','请复制成新版本后修改。')}</span></div>`)}}
return t.innerHTML};

var ctBindBase3=bindContract;
bindContract=function(){ctBindBase3();const api=currentApi(),ver=ctVer(api),vs=ctVersions(api),L=localized;
$('[data-ct-version]')?.addEventListener('change',e=>{ctSelVer[api.id]=e.target.value;render()});
$('[data-ct-activate]')?.addEventListener('click',()=>{ver.status='Active';saveContract();render()});
$('[data-ct-newver]')?.addEventListener('click',()=>{const next=ctNextVer(vs),st='Draft';vs.push({v:next,status:st});ctSelVer[api.id]=next;saveContract();render();if(typeof toast==='function')toast(L(`${next} created · ${ctStatusText(st)}`,`已建立 ${next} · ${ctStatusText(st)}`,`已建立 ${next} · ${ctStatusText(st)}`))});
$('[data-ct-delete]')?.addEventListener('click',()=>{studioDialog(L(`Delete ${api.name} ${ver.v}?`,`刪除 ${api.name} ${ver.v}？`,`删除 ${api.name} ${ver.v}？`),`<p class="ct-confirm">${L('This version and its changes will be removed. This cannot be undone.','這個版本和它的修改都會被移除，無法復原。','这个版本和它的修改都会被移除，无法复原。')}</p>`,()=>{const k=vs.indexOf(ver);if(k>-1)vs.splice(k,1);delete ctSelVer[api.id];const a=vs.find(x=>x.status==='Published');if(a)ctSelVer[api.id]=a.v;saveContract()})});
$('[data-ct-publish]')?.addEventListener('click',()=>{const cur=vs.find(x=>x.status==='Published');studioDialog(L(`Publish ${api.name} ${ver.v}?`,`發布 ${api.name} ${ver.v}？`,`发布 ${api.name} ${ver.v}？`),`<p class="ct-confirm">${cur?L(`Users will start getting ${ver.v} right away.`,`前台使用者會立即改用 ${ver.v}。`,`前台用户会立即改用 ${ver.v}。`):L(`Users will start getting ${ver.v} right away. After that it can no longer be edited.`,`前台使用者會立即開始使用 ${ver.v}，發布後就無法再編輯。`,`前台用户会立即开始使用 ${ver.v}，发布后就无法再编辑。`)}</p>`,()=>{if(cur)cur.status='Active';ver.status='Published';saveContract()})})};

/* Fitting Test: each step's API link names the version it runs */
var wfHeadBase=wfSectionHead;
wfSectionHead=function(d,t){const html=wfHeadBase(d,t),api=contractData.apis.find(a=>a.id===d.id),v=api&&ctTestVer(api);if(!v)return html;return html.replace(/(<button type="button" class="wf-api"[^>]*>)([^<]*)/,(m,a,b)=>`${a}${b} · ${v.v}`)};

/* API sidebar as a collapsible nav (2026-12-04): each API is one row with a chevron; opening it
   lists its versions with their status. The description moves into the hero on the right. */
var ctOpen={};
ctCatalog=function(api){const order=ctChainIds.map(id=>contractData.apis.find(a=>a.id===id)).filter(Boolean).concat(contractData.apis.filter(a=>!ctChainIds.includes(a.id)));if(ctOpen[api.id]===undefined)ctOpen[api.id]=true;const sel=ctVer(api);return `<div class="catalog-title"><span class="eyebrow">API</span><strong>${contractData.apis.length}</strong></div><nav class="ct-nav" aria-label="API">`+order.map(item=>{const open=!!ctOpen[item.id],cur=item.id===api.id,vs=[...ctVersions(item)].reverse();return `<div class="ct-nav-group${open?' open':''}"><button type="button" class="ct-nav-api${cur?' current':''}" data-ct-api="${item.id}" aria-expanded="${open}"><span class="ct-chev" aria-hidden="true">${icon('chevron',16)}</span><span class="ct-nav-name">${esc(item.name)}</span><span class="ct-nav-count">${vs.length}</span></button>${open?`<div class="ct-nav-vers">${vs.map(v=>`<button type="button" class="ct-nav-ver${cur&&v.v===sel.v?' active':''}" data-ct-pick="${item.id}:${v.v}"><span>${v.v}</span>${ctStatusPill(v.status)}</button>`).join('')}</div>`:''}</div>`}).join('')+'</nav>'};

var ctPageBase4=contractPage;
contractPage=function(){const html=ctPageBase4(),api=currentApi(),ver=ctVer(api);const t=document.createElement('template');t.innerHTML=html;const hero=t.content.querySelector('.ct-hero');if(hero){hero.querySelector('.ct-ver-select')?.remove();const meta=hero.querySelector('.ct-meta');meta?.insertAdjacentHTML('beforeend',`<span class="ct-ver">${ver.v}</span>`);meta?.insertAdjacentHTML('afterend',`<p class="ct-summary">${esc(api.summary)}</p>`)}return t.innerHTML};

var ctBindBase4=bindContract;
bindContract=function(){ctBindBase4();document.querySelectorAll('[data-ct-api]').forEach(b=>b.onclick=()=>{const id=b.dataset.ctApi;if(id===selectedApiId)ctOpen[id]=!ctOpen[id];else{selectedApiId=id;ctOpen[id]=true}render()});document.querySelectorAll('[data-ct-pick]').forEach(b=>b.onclick=()=>{const [id,v]=b.dataset.ctPick.split(':');selectedApiId=id;ctSelVer[id]=v;render()})};

/* Hero: version tag then status tag sit next to the API name */
var ctPageBase5=contractPage;
contractPage=function(){const html=ctPageBase5();const t=document.createElement('template');t.innerHTML=html;const hero=t.content.querySelector('.ct-hero');const h2=hero?.querySelector('.ct-hero-top>h2');if(h2){const ver=hero.querySelector('.ct-meta .ct-ver'),st=hero.querySelector('.ct-meta .ct-status');const wrap=document.createElement('div');wrap.className='ct-title';h2.replaceWith(wrap);wrap.append(h2);if(ver){ver.className='pill ct-ver-tag';wrap.append(ver)}if(st)wrap.append(st)}return t.innerHTML};

/* Hero layout: text on the left (title row, endpoint, summary), actions centred on the right; "Test" label */
var ctPageBase6=contractPage;
contractPage=function(){const html=ctPageBase6();const t=document.createElement('template');t.innerHTML=html;const hero=t.content.querySelector('.ct-hero');const acts=hero?.querySelector('.ct-actions');if(hero&&acts){const text=document.createElement('div');text.className='ct-hero-text';[...hero.children].forEach(ch=>text.append(ch));hero.append(text);hero.append(acts);acts.querySelector('[data-ct-test]')&&(acts.querySelector('[data-ct-test]').textContent=localized('Test','測試','测试'))}return t.innerHTML};

/* No Retired status: saved data from before goes back to Published (old meaning; the 2026-12-08 swap below turns it into Active).
   In the sidebar the live (Published) version is listed first. */
var ctVersionsBase=ctVersions;
ctVersions=function(api){const vs=ctVersionsBase(api);vs.forEach(v=>{if(v.status==='Retired')v.status='Published'});return vs};
var ctCatalogBase2=ctCatalog;
ctCatalog=function(api){const html=ctCatalogBase2(api);const t=document.createElement('template');t.innerHTML=html;t.content.querySelectorAll('.ct-nav-vers').forEach(list=>{const act=[...list.children].find(b=>b.querySelector('.ct-status-published'));if(act)list.prepend(act)});return t.innerHTML};


/* Delete: only Draft and Active versions, and never the last remaining version */
var ctPageBase7=contractPage;
contractPage=function(){const html=ctPageBase7(),api=currentApi(),ver=ctVer(api),vs=ctVersions(api);if(!ctEditable(ver)||vs.length<2)return html;const t=document.createElement('template');t.innerHTML=html;t.content.querySelector('.ct-actions')?.insertAdjacentHTML('afterbegin',`<button type="button" class="btn ct-delete" data-ct-delete>${localized('Delete','刪除','删除')}</button>`);return t.innerHTML};

/* Add / Edit API Field dialog: the submit button reads "Save" */
var ctEditFieldBase=editContractField;
editContractField=function(){ctEditFieldBase.apply(this,arguments);const b=document.querySelector('#studio-dialog-form button[type=submit]');if(b)b.textContent=localized('Save','儲存','保存')};

/* results out of date after an edit: short notice, previous result dimmed below it */
resultNotice=function(kind){return `<div class="notice stale-notice" id="${kind}-stale" role="status" ${outdated(kind)?'':'hidden'}>${icon('info',17)}<span>${localized('Values changed. Select Calculate again to update the result. The previous result is shown below.','輸入值已變更，請再按一次「計算」更新結果。下方為上一次的結果。','输入值已变更，请再按一次「计算」更新结果。下方为上一次的结果。')}</span><button type="button" class="btn small primary stale-recalc" data-recalc="${kind}">${localized('Recalculate','重新計算','重新计算')}</button></div>`};
/* Recalculate in the notice runs the same step's Calculate */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-recalc]');if(!b)return;document.getElementById(b.dataset.recalc==='suggest'?'calculate-suggest':'calculate-config')?.click()});
/* place the buttons right after each render too (the observer above does not see the first render) */
var wfRunRender=render;render=function(){wfRunRender.apply(this,arguments);if(page==='workspace')wfSyncRun()};
/* Frame Configuration result in Coordinates mode (2026-12-04): handlebar and saddle values follow the coordinates
   that were calculated (diagram labels, table, export). The demo sag offsets stay: sagged Y = input - 2, unsagged Y = input + 8,
   so the default input (-55, 720 / 480, 620) gives the same numbers as before. Body-dimension mode keeps the demo result. */
var cfgDataBase=configData;configData=function(){const d=cfgDataBase.apply(this,arguments),r=typeof result!=='undefined'?result:null;
  if(!d||!r||r.mode!=='coordinates'||!r.input)return d;
  const n=k=>{const v=r.input[k];return v===''||v==null||!Number.isFinite(Number(v))?null:Number(v)};
  const hx=n('xHandlebarMm'),hy=n('yHandlebarMm'),sx=n('xSaddleMm'),sy=n('ySaddleMm');
  if(hx!=null)d.xHandlebarMm=hx;if(hy!=null)d.yHandlebarMm=hy;
  if(sx!=null){d.xSaddleSaggedMm=sx;d.xSaddleUnSaggedMm=sx}
  if(sy!=null){d.ySaddleSaggedMm=sy-2;d.ySaddleUnSaggedMm=sy+8}
  return d};

/* Version numbers (2026-12-04, agreed with PM): no minor/major rules. Every version is vX.Y; a new version is the
   highest one + 0.1, and after X.9 comes (X+1).0 — v1.0, v1.1 … v1.9, v2.0. Old labels like "v2" read as "v2.0". */
/* (2026-12-14, review API 2) version lists: newest first by version number, same as Rules Library */
var ctNewestFirst=vs=>[...vs].map((v,i)=>({v,i})).sort((a,b)=>((ctVerNum(b.v.v)??-1)-(ctVerNum(a.v.v)??-1))||(b.i-a.i)).map(x=>x.v);
var ctVerNum=v=>{const m=String(v).match(/^v?(\d+)(?:\.(\d+))?$/);return m?(+m[1])*10+Math.min(9,+(m[2]||0)):null};
var ctVerLabel=n=>`v${Math.floor(n/10)}.${n%10}`;
var ctNextVer=function(vs){const nums=vs.map(x=>ctVerNum(x.v)).filter(n=>n!=null);return ctVerLabel((nums.length?Math.max(...nums):9)+1)};
var ctVersionsBase2=ctVersions;ctVersions=function(api){const vs=ctVersionsBase2(api);let changed=false;
  vs.forEach(x=>{const n=ctVerNum(x.v);if(n==null)return;const l=ctVerLabel(n);if(l!==x.v){if(ctSelVer[api.id]===x.v)ctSelVer[api.id]=l;x.v=l;changed=true}});
  if(changed)try{saveContract()}catch(e){}return vs};

/* Test works on Active too (2026-12-04). Fitting Test runs the version you pressed Test on; without a pick it runs
   the newest Published, else the Active one. */
var ctTestPick={};
var ctTestVerBase=ctTestVer;ctTestVer=function(api){const p=ctTestPick[api.id],vs=ctVersions(api),v=p&&vs.find(x=>x.v===p&&(x.status==='Published'||x.status==='Active'));return v||ctTestVerBase(api)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ct-test]');if(!b||page!=='contract')return;const api=currentApi();if(api)ctTestPick[api.id]=ctVer(api).v},true);

/* One-time renumber (2026-12-04): each API's versions, oldest first, become v1.0, v1.1, v1.2 … under the +0.1 scheme
   (Suggested Frame Size v1.0 / v2.0 -> v1.0 / v1.1). api.verScheme marks it done, so later deletes never shift numbers. */
var ctVersionsBase3=ctVersions;ctVersions=function(api){const vs=ctVersionsBase3(api);if(api.verScheme===2)return vs;
  const map={};vs.sort((a,b)=>(ctVerNum(a.v)??0)-(ctVerNum(b.v)??0)).forEach((x,i)=>{const l=ctVerLabel(10+i);map[x.v]=l;x.v=l});
  if(map[ctSelVer[api.id]])ctSelVer[api.id]=map[ctSelVer[api.id]];if(typeof ctTestPick!=='undefined'&&map[ctTestPick[api.id]])ctTestPick[api.id]=map[ctTestPick[api.id]];
  api.verScheme=2;try{saveContract()}catch(e){}return vs};
/* Delete is a warning action: red button, and the confirm dialog's button is a red "Delete" */
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('[data-ct-delete]')))return;const b=document.querySelector('#studio-dialog-form button[type=submit]');if(b){b.classList.add('ct-danger');b.textContent=localized('Delete','刪除','删除')}});
/* Frame Configuration (2026-12-04): no Input Mapping card; Input Mode uses the site's underline tabs,
   with the selected mode's description under them */
var ctPageBase8=contractPage;contractPage=function(){const html=ctPageBase8(),t=document.createElement('template');t.innerHTML=html;
  t.content.querySelectorAll('.mapping-explainer').forEach(m=>{const card=m.closest('.ct-exec-part');(card||m).remove()});
  t.content.querySelectorAll('.contract-variants').forEach(box=>{const cards=[...box.querySelectorAll('.variant-card')];if(!cards.length)return;
    const act=cards.find(c=>c.classList.contains('active'))||cards[0];
    const tabs=cards.map(c=>`<button type="button" class="tab ${c===act?'active':''}" role="tab" aria-selected="${c===act}" data-contract-variant="${c.dataset.contractVariant}">${c.querySelector('span')?.innerHTML||''}</button>`).join('');
    box.className='contract-variants ct-variant-tabs';
    box.innerHTML=`<strong>Input Mode</strong><div class="tabs" role="tablist">${tabs}</div><p class="sub">${act.querySelector('small')?.innerHTML||''}</p>`});
  return t.innerHTML};
/* Fitting Test (2026-12-04): each step picks which API version it tests, from the Active and Published ones.
   Default is the newest Published, else Active; Test on the API page preselects that version. */
var wfHeadBase2=wfSectionHead;wfSectionHead=function(d,t){let html=wfHeadBase2(d,t);const api=contractData.apis.find(a=>a.id===d.id);if(!api)return html;
  const opts=ctVersions(api).filter(x=>x.status==='Active'||x.status==='Published');if(!opts.length)return html;const cur=ctTestVer(api);
  html=html.replace(/(<button type="button" class="wf-api"[^>]*>[^<]*?) · v[\d.]+/,'$1');
  const sel=`<select class="wf-ver-select" data-wf-ver="${api.id}" aria-label="${localized('API version to test','測試的 API 版本','测试的 API 版本')}">${ctNewestFirst(opts).map(x=>`<option value="${x.v}" ${cur&&cur.v===x.v?'selected':''}>${x.v} · ${ctStatusText(x.status)}</option>`).join('')}</select>`;
  return html.replace(/<div class="wf-sec-side">/,`<div class="wf-sec-side">${sel}`)};
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-wf-ver]');if(!s)return;ctTestPick[s.dataset.wfVer]=s.value;if(typeof toast==='function')toast(localized(`Testing ${s.value}`,`改用 ${s.value} 測試`,`改用 ${s.value} 测试`))});
/* Frame Configuration Execution tab looks like the other two APIs (2026-12-04): one Execution Source card whose
   source is the Frame Configuration algorithm assigned to the Bike Frame; no requirements list, pipeline or Input Mode. */
var ctPageBase9=contractPage;contractPage=function(){const html=ctPageBase9(),api=currentApi();if(!api||api.id!=='config'||contractTab!=='execution')return html;
  const t=document.createElement('template');t.innerHTML=html;const c=t.content.querySelector('.contract-content');if(!c)return html;const L=localized,lock=c.querySelector('.ct-lock');
  c.innerHTML=`<div class="card-head"><div><h2>Execution Source</h2><p class="sub">${L('This API runs the algorithm assigned to the Bike Frame.','此 API 執行 Bike Frame 指派的 Algorithm。','此 API 执行 Bike Frame 指派的 Algorithm。')}</p></div><span class="pill blue">Algorithm</span></div>${lock?lock.outerHTML:''}<div class="execution-source"><div class="source-setting"><div><span>${L('Execution source','執行來源','执行来源')}</span><strong>Frame Configuration</strong><small>${L('Resolved from the Bike Frame algorithm assignment.','依 Bike Frame 的 Algorithm 指派決定。','依 Bike Frame 的 Algorithm 指派决定。')}</small></div><button class="btn" data-nav="assignments">${L('Manage assignment','管理指派','管理指派')}</button></div></div>`;
  return t.innerHTML};
/* Execution tab: no Algorithm / No Algorithm tag in the card head (all three APIs) */
var ctPageBase10=contractPage;contractPage=function(){const html=ctPageBase10();if(contractTab!=='execution')return html;const t=document.createElement('template');t.innerHTML=html;t.content.querySelectorAll('.contract-content>.card-head>.pill').forEach(p=>p.remove());return t.innerHTML};

/* Status swap (2026-12-08, agreed after the API page review): an API version is Draft or Active; exactly one
   Active version is marked Published, the one the storefront calls (was the other way round). Saved data from before is converted once;
   api.statusScheme marks it done. A freshly seeded list already uses the new meaning. */
var ctVersionsBase4=ctVersions;ctVersions=function(api){const fresh=!Array.isArray(api.versions)||!api.versions.length;const vs=ctVersionsBase4(api);
  if(api.statusScheme===2)return vs;
  if(!fresh)vs.forEach(x=>{if(x.status==='Active')x.status='Published';else if(x.status==='Published')x.status='Active'});
  api.statusScheme=2;try{saveContract()}catch(e){}return vs};
/* API page (2026-12-08): no Test button in the hero for now */
var ctPageNoTest=contractPage;contractPage=function(){const html=ctPageNoTest();if(!html.includes('data-ct-test'))return html;const t=document.createElement('template');t.innerHTML=html;t.content.querySelectorAll('.ct-hero [data-ct-test]').forEach(b=>b.remove());return t.innerHTML};

/* Add / Edit API Field dialog matches the table (2026-12-08):
   - text values show in the UI language like the table does; a value left unchanged keeps its original text when saved
   - Unit field (the table shows it after the data type), and "mixed" in the data type list */
var ctEditFieldBase2=editContractField;
editContractField=function(kind,index){ctEditFieldBase2.apply(this,arguments);const f=document.querySelector('#studio-dialog-form');if(!f)return;
  const api=currentApi(),list=kind==='variant'?api.variants[contractVariant].fields:api[kind],row=Number.isInteger(index)?list[index]:null,L=localized;
  const type=f.querySelector('select[name=type]');
  if(type){if(![...type.options].some(o=>o.value==='mixed'))type.insertAdjacentHTML('beforeend',`<option value="mixed">mixed</option>`);type.value=row?.type||'string';
    /* no Unit on API fields */}
  /* Description (and a response field's mapping rule) is a multi-line textarea */
  ['description','mapping'].forEach(n=>{const el=f.querySelector(`input[name=${n}]`);if(!el)return;const ta=document.createElement('textarea');ta.name=n;ta.rows=4;ta.required=el.required;ta.value=el.value;ta.className='ct-field-textarea';el.replaceWith(ta)});
  /* Requirement / return rule is a pair of radio buttons instead of a select */
  const reqSel=f.querySelector('select[name=requirement]');if(reqSel){const cur=reqSel.value,resp=kind==='response';
    const opts=resp?[['always',L('Always returned','固定回傳','固定返回')],['conditional',L('Conditionally returned','條件式回傳','条件式返回')]]:[['required',L('Required','必要','必需')],['optional',L('Optional','選填','选填')]];
    const lab=reqSel.closest('label'),title=lab.querySelector('.field-label').outerHTML;const box=document.createElement('div');box.className='field wide ct-radio-field';box.setAttribute('role','radiogroup');
    box.innerHTML=title+`<div class="ct-radio-row">${opts.map(([v,t])=>`<label class="check-label"><input type="radio" name="requirement" value="${v}" ${v===cur?'checked':''} required><span>${t}</span></label>`).join('')}</div>`;lab.replaceWith(box)}
  const conv=window.i18nConvert||(v=>v),orig={};
  ['name','description','mapping','condition'].forEach(n=>{const el=f.querySelector(`[name=${n}]`);if(!el)return;const raw=el.value,shown=conv(raw);orig[n]={raw,shown};el.value=shown});
  document.addEventListener('submit',function h(e){if(e.target!==f)return;
    Object.entries(orig).forEach(([n,o])=>{const el=f.querySelector(`[name=${n}]`);if(el&&el.value===o.shown)el.value=o.raw});
    setTimeout(()=>{if(document.body.contains(f))Object.entries(orig).forEach(([n,o])=>{const el=f.querySelector(`[name=${n}]`);if(el&&el.value===o.raw)el.value=o.shown});else{document.removeEventListener('submit',h,true);const r=list[Number.isInteger(index)?index:list.length-1];if(r&&r.unit==='')delete r.unit;saveContract()}});
  },true)};

/* API page layout (2026-12-08): APIs are tabs under the page title, since each API can have many versions;
   the left rail lists only the selected API's versions (the live Published one first, then newest first). */
var ctApiOrder=()=>ctChainIds.map(id=>contractData.apis.find(a=>a.id===id)).filter(Boolean).concat(contractData.apis.filter(a=>!ctChainIds.includes(a.id)));
ctCatalog=function(api){const sel=ctVer(api),vs=ctNewestFirst(ctVersions(api)),list=vs;
  return `<div class="catalog-title"><span class="eyebrow">${localized('Versions','版本','版本')}</span><strong>${vs.length}</strong></div><nav class="ct-nav ct-ver-nav" aria-label="${localized('Versions','版本','版本')}"><div class="ct-nav-vers">${list.map(v=>`<button type="button" class="ct-nav-ver${v.v===sel.v?' active':''}" data-ct-pick="${api.id}:${v.v}"><strong>${v.v}</strong>${ctStatusPill(v.status)}</button>`).join('')}</div></nav>`};
var ctPageTabsBase=contractPage;contractPage=function(){const html=ctPageTabsBase(),api=currentApi();const t=document.createElement('template');t.innerHTML=html;const head=t.content.querySelector('.page-head');
  if(head&&api)head.insertAdjacentHTML('afterend',`<div class="tabs ct-api-tabs" role="tablist" aria-label="API">${ctApiOrder().map(a=>`<button type="button" class="tab${a.id===api.id?' active':''}" role="tab" aria-selected="${a.id===api.id}" data-ct-api-tab="${a.id}">${esc(a.name)}</button>`).join('')}</div>`);
  return t.innerHTML};
var ctBindTabsBase=bindContract;bindContract=function(){ctBindTabsBase();document.querySelectorAll('[data-ct-api-tab]').forEach(b=>b.onclick=()=>{selectedApiId=b.dataset.ctApiTab;render()})};

/* Fitting Workspace (2026-12-08): one Calculate at the bottom of Shared input runs the three steps in order
   (Body Dimension → Suggested Frame Size → Frame Configuration); a step whose Calculate is unavailable is skipped.
   The per-step Calculate buttons are gone; a stale step's own Recalculate still works. */
var wfRunAll=async function(btn){if(!wfValidate())return;btn.disabled=true;
  const wait=()=>new Promise(r=>setTimeout(r,120));
  for(const [secId,btnId] of Object.entries(wfRunIds)){const b=document.getElementById(secId)?.querySelector('.wf-sec-body #'+btnId);if(!b||b.disabled)continue;b.click();await wait()}
  const done=document.getElementById('wf-step-1');btn.disabled=false;done?.scrollIntoView({behavior:'smooth',block:'start'})};
var wfSyncAll=function(){const card=document.querySelector('.wf-shared');if(!card||page!=='workspace')return;let row=card.querySelector('.wf-run-all');
  if(!row){row=document.createElement('div');row.className='wf-run-all';row.innerHTML='<button type="button" class="btn primary" data-wf-run-all></button>';(card.querySelector('#workspace-form')||card).append(row);row.querySelector('button').onclick=e=>wfRunAll(e.currentTarget)}
  const b=row.querySelector('button'),label=localized('Calculate','計算','计算');if(b.textContent!==label)b.textContent=label};
var wfSyncRunBase2=wfSyncRun;wfSyncRun=function(){wfSyncRunBase2.apply(this,arguments);wfSyncAll()};
/* Biker profile (2026-12-08): Gender sits right after Height (first row), so Tab follows the visual order */
var wfOrderProfile=function(){const h=document.querySelector('.wf-shared [name=heightMm]')?.closest('label'),g=document.querySelector('.wf-shared [name=gender]')?.closest('label');if(h&&g&&h.nextElementSibling!==g)h.after(g)};
var wfSyncRunBase3=wfSyncRun;wfSyncRun=function(){wfSyncRunBase3.apply(this,arguments);wfOrderProfile()};

/* Fitting Workspace version pick (2026-12-08): without a pick, each step tests the Published version
   (the one users get), else the newest Active one. */
ctTestVerBase=function(api){const vs=ctVersions(api);return vs.find(x=>x.status==='Published')||[...vs].reverse().find(x=>x.status==='Active')};

/* Fitting Workspace Frame Configuration (2026-12-08): inputs on the left in one column, result on the right.
   Optional component settings are always shown (no collapse). Runs after every result refresh. */
var wfCfgLayout=function(){const c=document.getElementById('workspace-results');if(!c||!document.getElementById('wf-step-3'))return;const left=c.querySelector(':scope>.card-body');if(!left)return;
  /* mode tabs + frame size: a full-width row right under the Algorithm field */
  let top=c.querySelector(':scope>.wf-cfg-top');const run=left.querySelector('.wf-run-row');if(run){if(!top){top=document.createElement('div');top.className='wf-cfg-top'}top.replaceChildren(run);c.prepend(top)}
  c.classList.add('wf-cfg-split');let out=c.querySelector(':scope>.wf-cfg-out');if(!out){out=document.createElement('div');out.className='wf-cfg-out'}
  [...c.children].forEach(ch=>{if(ch!==left&&ch!==out&&ch!==top)out.append(ch)});if(out.parentElement!==c)c.append(out);
  left.querySelectorAll('details.form-section').forEach(det=>{const box=document.createElement('div');box.className='form-section wf-opt-section';const sum=det.querySelector(':scope>summary');
    if(sum){const t=document.createElement('div');t.className='wf-opt-title';t.innerHTML=sum.innerHTML;box.append(t);sum.remove()}while(det.firstChild)box.append(det.firstChild);det.replaceWith(box)});
  /* (2026-12-08) result: header stays, the coordinate/result sections scroll inside the card */
  const hero=out.querySelector(':scope>.result-hero');if(hero){let sc=out.querySelector(':scope>.wf-cfg-scroll');if(!sc){sc=document.createElement('div');sc.className='wf-cfg-scroll'}
    let n=hero.nextElementSibling;while(n){const nx=n.nextElementSibling;if(n!==sc)sc.append(n);n=nx}if(sc.parentElement!==out)out.append(sc)}};
/* (2026-12-08) Algorithm picker hidden while only one algorithm can be chosen. In Body dimensions mode the left column
   shows step 1's body dimension fields; they stay in sync both ways with step 1. */
var wfCfgExtras=function(){const c=document.getElementById('workspace-results'),alg=document.getElementById('workspace-algorithms');if(!c)return;
  if(alg){const n=alg.querySelectorAll('select option').length;alg.hidden=n<=1;c.classList.toggle('wf-no-algo',n<=1)}
  const left=c.querySelector(':scope>.card-body');if(!left)return;let box=left.querySelector(':scope>.wf-body-mirror');
  if(left.querySelector('#coordinate-form')){box?.remove();return}
  const src=[...document.querySelectorAll('#wf-step-1 .wf-sec-body label.field')].filter(l=>l.querySelector('input[name]'));if(!src.length){box?.remove();return}
  if(!box||box.children.length-1!==src.length){box?.remove();box=document.createElement('div');box.className='wf-body-mirror';
    box.innerHTML=`<p class="sub wf-mirror-note">${localized('Same values as step 1. Changes here update step 1 too.','與第一步相同的數值，在這裡修改也會同步更新第一步。','与第一步相同的数值，在这里修改也会同步更新第一步。')}</p>`;
    src.forEach(l=>{const k=l.cloneNode(true),i=k.querySelector('input');i.dataset.mirror=i.name;i.removeAttribute('name');i.removeAttribute('form');i.removeAttribute('id');k.classList.remove('wide');box.append(k)});left.append(box)}
  box.querySelectorAll('input[data-mirror]').forEach(i=>{const o=document.querySelector(`#wf-step-1 input[name="${i.dataset.mirror}"]`);if(o&&document.activeElement!==i&&i.value!==o.value)i.value=o.value})};
document.addEventListener('input',e=>{const t=e.target;if(!(t instanceof HTMLInputElement))return;
  if(t.dataset.mirror){const o=document.querySelector(`#wf-step-1 input[name="${t.dataset.mirror}"]`);if(o){o.value=t.value;o.dispatchEvent(new Event('input',{bubbles:true}));o.dispatchEvent(new Event('change',{bubbles:true}))}return}
  if(t.closest('#wf-step-1')&&t.name){const m=document.querySelector(`input[data-mirror="${t.name}"]`);if(m&&m!==document.activeElement)m.value=t.value}});
var wfRefreshBase=refreshWorkspaceResults;refreshWorkspaceResults=function(){wfRefreshBase.apply(this,arguments);wfCfgLayout()};
var wfSyncRunBase4=wfSyncRun;wfSyncRun=function(){wfSyncRunBase4.apply(this,arguments);wfCfgLayout()};
var wfSyncRunBase5=wfSyncRun;wfSyncRun=function(){wfSyncRunBase5.apply(this,arguments);wfCfgExtras()};

/* Fitting Workspace input checks (2026-12-08), same pattern as the Audit settings form: an invalid field gets a red border
   and a message under it; Calculate and Recalculate stop and show an alert above Calculate, then focus the first problem.
   Rules come from each field's own required / min / max. A fixed field clears as soon as it is valid again. */
var wfFieldMsg=function(el){const v=el.validity,L=localized;if(v.valid)return '';
  if(v.valueMissing)return el.tagName==='SELECT'?L('Select an option.','請選擇。','请选择。'):L('Enter a value.','請輸入數值。','请输入数值。');
  if(v.badInput)return L('Enter a number.','請輸入數字。','请输入数字。');
  const mn=el.min,mx=el.max;if(v.rangeUnderflow||v.rangeOverflow){if(mn!==''&&mx!=='')return L(`Enter a value from ${mn} to ${mx}.`,`請輸入 ${mn}–${mx} 之間的數值。`,`请输入 ${mn}–${mx} 之间的数值。`);
    if(mn!=='')return L(`Enter ${mn} or more.`,`請輸入 ${mn} 以上的數值。`,`请输入 ${mn} 以上的数值。`);return L(`Enter ${mx} or less.`,`請輸入 ${mx} 以下的數值。`,`请输入 ${mx} 以下的数值。`)}
  return L('Check this value.','請確認這個數值。','请确认这个数值。')};
var wfFieldsToCheck=()=>[...document.querySelectorAll('.wf-shared input,.wf-shared select,#wf-step-1 .wf-sec-body input[name],#wf-step-3 #coordinate-form input,.wf-body-mirror input')].filter(e=>e.type!=='radio'&&e.getClientRects().length);
var wfCheckField=function(el){const msg=wfFieldMsg(el),host=el.closest('.unit-input')||el;let err=host.parentElement.querySelector(':scope>.wf-field-error');
  if(msg){el.setAttribute('aria-invalid','true');if(!err){err=document.createElement('p');err.className='wf-field-error';host.after(err)}err.textContent=msg}else{el.removeAttribute('aria-invalid');err?.remove()}return !msg};
var wfAlert=function(n){const card=document.querySelector('.wf-shared'),row=card?.querySelector('.wf-run-all');if(!row)return;let a=card.querySelector('.wf-alert');
  if(!n){a?.remove();return}if(!a){a=document.createElement('div');a.className='notice wf-alert';a.setAttribute('role','alert');row.before(a)}
  a.innerHTML=`${icon('info',17)}<span>${localized(n===1?'1 field needs attention. Fix the highlighted field, then select Calculate.':`${n} fields need attention. Fix the highlighted fields, then select Calculate.`,`有 ${n} 個欄位需要修正，請修正標示的欄位後再按「計算」。`,`有 ${n} 个字段需要修正，请修正标示的字段后再按「计算」。`)}</span>`};
var wfBadCount=list=>new Set(list.map(el=>el.name||el.dataset.mirror)).size;
var wfValidate=function(){const bad=wfFieldsToCheck().filter(el=>!wfCheckField(el));wfAlert(wfBadCount(bad));if(bad.length){bad[0].scrollIntoView({behavior:'smooth',block:'center'});bad[0].focus({preventScroll:true})}return !bad.length};
['input','change','focusout'].forEach(t=>document.addEventListener(t,e=>{const el=e.target;if(page!=='workspace'||!(el instanceof HTMLElement)||!el.matches('input,select'))return;
  if(t==='focusout'||el.hasAttribute('aria-invalid'))wfCheckField(el);if(document.querySelector('.wf-alert'))wfAlert(wfBadCount(wfFieldsToCheck().filter(x=>x.hasAttribute('aria-invalid'))))}));
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.stale-recalc');if(!b||page!=='workspace')return;if(!wfValidate()){e.preventDefault();e.stopImmediatePropagation()}},true);

/* (2026-12-08) Workspace auto-recalculate: any value change re-runs the affected steps (shared input → 1-3,
   body dimensions or step 2 → 2-3, step 3 → 3) once every field is valid, then a toast says the results were updated.
   Body dimension overrides are kept because step 1 is not re-run when the change came from step 1 itself. */
var wfAutoFrom=null,wfAutoTimer=0,wfAutoBusy=false;
var wfAutoStep=function(el){if(el.closest('.wf-shared'))return 0;const sec=el.closest('[id^="wf-step-"]');if(!sec)return null;
  if(el.closest('.wf-body-mirror'))return 1;const n=+sec.id.slice(8);if(el.matches('[data-wf-ver]'))return n-1;return n===1?1:n-1};
var wfAutoValid=()=>wfFieldsToCheck().every(el=>!wfFieldMsg(el));
var wfAutoRun=async function(){const from=wfAutoFrom;wfAutoFrom=null;if(from===null||page!=='workspace')return;
  if(wfAutoBusy){wfAutoFrom=from;clearTimeout(wfAutoTimer);wfAutoTimer=setTimeout(wfAutoRun,300);return}
  if(!wfAutoValid())return;wfAutoBusy=true;if(typeof captureWorkspace==='function')captureWorkspace();if(typeof captureCoordinates==='function')captureCoordinates();
  const a=document.activeElement,key=a&&a.matches&&a.matches('input,select')?(a.name?`[name="${a.name}"]`:a.dataset.mirror?`[data-mirror="${a.dataset.mirror}"]`:a.id?'#'+a.id:null):null,inMirror=!!a?.closest?.('.wf-body-mirror');
  const wait=()=>new Promise(r=>setTimeout(r,120));let ran=0;
  for(const [secId,btnId] of Object.entries(wfRunIds).slice(from)){const b=document.getElementById(secId)?.querySelector('.wf-sec-body #'+btnId);if(!b||b.disabled)continue;b.click();ran++;await wait()}
  if(key&&document.activeElement!==a){const t=[...document.querySelectorAll(key)].find(x=>!!x.closest('.wf-body-mirror')===inMirror&&x.getClientRects().length);t?.focus({preventScroll:true})}
  wfAutoBusy=false;if(ran&&typeof toast==='function')toast(localized('Values changed · results recalculated','數值已變更 · 結果已重新計算','数值已变更 · 结果已重新计算'))};
/* (2026-12-14, review Candace 18 (3)) a Shared input change no longer re-runs the steps by itself: once there are results, a yellow
   bar "Inputs changed" with Recalculate stays above the steps (sticky under the header) and the old results are dimmed until
   Calculate or Recalculate runs. Changes made inside a step still update that step right away. */
var wfStaleAll=function(){if(!document.querySelector('.wf-sec:not(.is-idle)'))return false;const flow=document.getElementById('wf-step-1')?.parentElement;if(!flow)return false;
  let bar=document.getElementById('wf-stale-all');if(!bar){bar=document.createElement('div');bar.id='wf-stale-all';bar.className='notice stale-notice wf-stale-all';bar.setAttribute('role','status');
    bar.innerHTML=`${icon('info',17)}<span>${localized('Inputs changed. The results below are from the previous values.','輸入已變更，下方是上一次的結果。','输入已变更，下方是上一次的结果。')}</span><button type="button" class="btn small primary" data-wf-stale-run>${localized('Recalculate','重新計算','重新计算')}</button>`}
  if(bar.parentElement!==flow||bar.nextElementSibling!==document.getElementById('wf-step-1'))document.getElementById('wf-step-1').before(bar);flow.classList.add('wf-is-stale');return true};
var wfClearStale=function(){document.getElementById('wf-stale-all')?.remove();document.querySelector('.wf-is-stale')?.classList.remove('wf-is-stale')};
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-wf-stale-run],[data-wf-run-all]');if(!t||page!=='workspace')return;
  if(t.matches('[data-wf-stale-run]')){e.preventDefault();document.querySelector('[data-wf-run-all]')?.click();return}
  if(typeof wfValidate==='function'&&!wfValidate())return;wfClearStale()},true);
['input','change'].forEach(t=>document.addEventListener(t,e=>{const el=e.target;if(page!=='workspace'||wfAutoBusy||!(el instanceof HTMLElement)||!el.matches('input,select'))return;
  const n=wfAutoStep(el);if(n===null||n<0)return;if(n===0&&wfStaleAll())return;wfAutoFrom=wfAutoFrom===null?n:Math.min(wfAutoFrom,n);clearTimeout(wfAutoTimer);wfAutoTimer=setTimeout(wfAutoRun,t==='change'&&el.tagName==='SELECT'?50:700)}));
/* (2026-12-08) Body dimensions typed by hand (step 1 or the Frame Configuration mirror) stay as overrides when steps 2-3
   re-run; they reset once a biker-profile field in Shared input changes, so a new rider gets fresh table values. */
var wfManualDims=new Set();
document.addEventListener('input',e=>{const el=e.target;if(page!=='workspace'||wfAutoBusy||!(el instanceof HTMLInputElement))return;
  const k=el.dataset.mirror||(el.closest('#wf-step-1')?el.name:'');if(k&&dims.some(([d])=>d===k)){wfManualDims.add(k);return}
  if(el.closest('.wf-shared')&&['heightMm','gender','shoeSize','shoeSizeSystem'].includes(el.name))wfManualDims.clear()},true);
document.addEventListener('change',e=>{const el=e.target;if(page==='workspace'&&el instanceof HTMLSelectElement&&el.closest('.wf-shared')&&['gender','shoeSizeSystem'].includes(el.name))wfManualDims.clear()},true);
var wfExecBase=executeWorkspaceAlgorithm;executeWorkspaceAlgorithm=function(kind){const run=wfExecBase.apply(this,arguments);
  if(kind==='body'&&run&&!run.error&&run.output?.results&&wfManualDims.size){run.output={...run.output,results:{...run.output.results}};
    wfManualDims.forEach(k=>{const v=Number(W.input[k]);if(W.input[k]!==''&&Number.isFinite(v))run.output.results[k]=v})}return run};
/* (2026-12-08) Demo-data disclaimers removed from the Workspace results (frame configuration note, compare pill and note) */
var wfCfgResultNoDemo=configResult;configResult=function(){return wfCfgResultNoDemo.apply(this,arguments).replace('<div class="result-note">所有數值皆為示範資料。此圖非依比例繪製，偏差規則與座標定義待確認。</div>','')};
var wfCmpResultNoDemo=comparisonResult;comparisonResult=function(){return wfCmpResultNoDemo.apply(this,arguments).replace('<span class="pill blue">固定示範結果</span>','').replace('原始規格另列。所有數值僅供流程展示。','原始規格另列。')};
/* (2026-12-08) Response Schema: every field is either returned by the API (request data, table lookups, algorithm
   output — read-only) or entered manually by an admin (editable). Existing fields are classified once: a field counts as
   API when the built-in contract defines it (or its parent), or when its source is a data path. New fields are manual. */
var ctApiPath=/^(request|algorithm\.output|frame|table)\.[\w.*\[\]]+$/;
var ctIsApiField=function(apiId,row){const def=contractDefaults.apis.find(a=>a.id===apiId),keys=(def?.response||[]).map(r=>r.key),root=String(row.key).split('.')[0].replace(/\[\]$/,'');
  return keys.includes(row.key)||keys.some(k=>k.split('.')[0].replace(/\[\]$/,'')===root)||ctApiPath.test(String(row.mapping||'').trim())};
var ctOriginInit=function(){let changed=false;if(!contractData.originScheme){contractData.apis.forEach(api=>(api.response||[]).forEach(r=>{r.origin=ctIsApiField(api.id,r)?'api':'manual'}));contractData.originScheme=1;changed=true}
  contractData.apis.forEach(api=>(api.response||[]).forEach(r=>{if(!r.origin){r.origin='manual';changed=true}}));if(changed)saveContract()};
ctOriginInit();
/* (2026-12-14, review Workspace 4, decided: required) gender is required in every API request, only male / female,
   no neutral fallback and no "Not specified". Saved contracts are updated once. */
(function ctGenderRequired(){if(contractData.genderRequired)return;contractData.genderRequired=1;
  for(const api of contractData.apis){for(const f of [...(api.request||[]),...Object.values(api.variants||{}).flatMap(v=>v.fields||[])])if(f.key==='gender'){f.requirement='required';f.description='male / female';f.options=['male','female']}
    for(const st of api.algorithmRequirements||[])for(const m of st.inputMappings||[])if(m.target==='gender'){m.required=true;if(m.fallback==='neutral')m.fallback='阻擋執行'}
    for(const m of api.mappings||[])if(m.target==='gender'&&m.fallback==='neutral')m.fallback='阻擋執行'}
  saveContract()})();
/* (2026-12-14, review API 3) demo data gets one Custom field, so the Built-in / Custom difference is visible */
(function ctDemoCustom(){if(contractData.demoCustom)return;const api=contractData.apis.find(a=>a.id==='body');contractData.demoCustom=1;
  if(api&&Array.isArray(api.response)&&!api.response.some(r=>r.origin==='manual'))api.response.push({key:'disclaimer',name:'結果說明',type:'string',requirement:'required',mapping:'固定文字：結果為估算值，請由專業 fitter 確認。',origin:'manual'});saveContract()})();
var ctTableOriginBase=contractTable;contractTable=function(rows,kind){if(kind!=='response')return ctTableOriginBase.apply(this,arguments);ctOriginInit();
  const t=document.createElement('template');t.innerHTML=ctTableOriginBase.apply(this,arguments);const trs=t.content.querySelectorAll('tbody>tr');
  rows.forEach((row,i)=>{const tr=trs[i];if(!tr)return;const api=row.origin==='api';tr.classList.add(api?'ct-origin-api':'ct-origin-manual');
    if(api){const b=tr.querySelector('[data-contract-edit]');if(b){const s=document.createElement('span');s.className='ct-readonly';s.textContent=localized('Read-only','唯讀','只读');b.replaceWith(s)}}});
  return t.innerHTML};
var ctEditOriginBase=editContractField;editContractField=function(kind,index){if(kind==='response'&&index!==undefined&&index!==''&&currentApi().response[Number(index)]?.origin==='api')return;return ctEditOriginBase.apply(this,arguments)};

/* API field nesting (2026-12-09). A field's identifier is its full path, as the existing schema already writes it:
   bodyDimensions.legLengthMm, recommendedSizes[].size. The dialog picks a Parent (Top level or any object / array
   field) plus the field's own name; the table indents children under their parent; JSON Preview nests by path. */
var ctListOf=function(kind){const api=currentApi();return kind==='variant'?api.variants[contractVariant].fields:api[kind]||[]};
var ctIsBox=function(f){return f&&(f.type==='object'||f.type==='array')&&!/\*$/.test(f.key)};
var ctParentOf=function(key,list){let best='';for(const f of list)if(ctIsBox(f)&&f.key!==key&&key.startsWith(f.key+'.')&&f.key.length>best.length)best=f.key;return best};
var ctLeaf=function(key,parent){return parent?key.slice(parent.length+1):key};
var ctNestEditBase=editContractField;
editContractField=function(kind,index){ctNestEditBase.apply(this,arguments);const f=document.querySelector('#studio-dialog-form');if(!f)return;const keyIn=f.querySelector('input[name=key]');if(!keyIn)return;
  const L=localized,list=ctListOf(kind),row=Number.isInteger(index)?list[index]:null,oldKey=row?.key||'',parent=row?ctParentOf(oldKey,list):'';
  /* a field cannot sit inside itself or inside one of its own children */
  /* Parent picks from object fields, listed by name; an existing array parent stays selectable so its children keep their place */
  const boxes=list.filter(x=>ctIsBox(x)&&(x.type==='object'||x.key===parent)&&x!==row&&!(oldKey&&x.key.startsWith(oldKey+'.')));
  const sel=`<label class="field"><span class="field-label">${L('Parent','上層欄位','上层字段')}</span><span class="ui-select-wrap"><select id="ct-parent" aria-label="${L('Parent','上層欄位','上层字段')}"><option value="">${L('Top level','最上層','最上层')}</option>${boxes.map(x=>`<option value="${esc(x.key)}" ${x.key===parent?'selected':''}>${esc(x.name||x.key)}</option>`).join('')}</select></span></label>`;
  keyIn.closest('.field').insertAdjacentHTML('afterend',sel);
  /* Data type comes first on this row, Parent second */
  const typeField=f.querySelector('select[name=type]')?.closest('label,.field'),parentField=f.querySelector('#ct-parent').closest('label');if(typeField)parentField.before(typeField);
  /* no "Applies when" or "Source / composition rule" inputs: their stored values ride along unchanged */
  ['condition','mapping'].forEach(n=>{const el=f.querySelector(`[name=${n}]`);if(!el)return;const h=document.createElement('input');h.type='hidden';h.name=n;h.value=el.value;(el.closest('.field,label')||el).replaceWith(h)});
  /* the visible input holds the field's own name; a hidden input carries the full path to the save */
  keyIn.removeAttribute('name');keyIn.value=ctLeaf(oldKey,parent);const hidden=document.createElement('input');hidden.type='hidden';hidden.name='key';keyIn.after(hidden);
  const ps=f.querySelector('#ct-parent');
  const sync=()=>{const leaf=keyIn.value.trim();hidden.value=ps.value&&leaf?ps.value+'.'+leaf:leaf};keyIn.addEventListener('input',sync);ps.addEventListener('change',sync);sync();
  /* renaming or moving an object / array moves its children with it */
  f.closest('.algo-dialog').addEventListener('submit',()=>{sync();const next=hidden.value;if(!row||!ctIsBox(row)||!oldKey||next===oldKey)return;
    setTimeout(()=>{const l=ctListOf(kind);if(!l.some(x=>x.key===next))return;for(const x of l)if(x.key.startsWith(oldKey+'.'))x.key=next+x.key.slice(oldKey.length);saveContract();render()},0)},true)};
var ctNestTableBase=contractTable;
contractTable=function(rows,kind){const html=ctNestTableBase.apply(this,arguments),t=document.createElement('template');t.innerHTML=html;const body=t.content.querySelector('tbody');if(!body)return html;
  const trs=[...body.children],depth=k=>{let d=0,p=ctParentOf(k,rows);while(p){d++;p=ctParentOf(p,rows)}return d};
  /* tree order: each child right after its parent (rows keep their own edit index) */
  const kids=new Map(),top=[];rows.forEach((r,i)=>{const p=ctParentOf(r.key,rows);if(p){const pi=rows.findIndex(x=>x.key===p);(kids.get(pi)||kids.set(pi,[]).get(pi)).push(i)}else top.push(i)});
  const order=[],walk=i=>{order.push(i);(kids.get(i)||[]).forEach(walk)};top.forEach(walk);
  order.forEach(i=>{const tr=trs[i];if(!tr)return;const d=depth(rows[i].key);if(d){tr.classList.add('ct-child');tr.style.setProperty('--ct-depth',d)}body.appendChild(tr)});
  /* Response Schema has no "Source / composition rule" column (2026-12-10) */
  if(kind==='response'){const L=localized;
    /* Return rule → Allow nullable: Conditionally returned = Yes, Always returned = No */
    const th3=t.content.querySelector('thead th:nth-child(3)');if(th3)th3.textContent=L('Allow nullable','允許空值','允许空值');
    trs.forEach((tr,i)=>{const td=tr.children[2];if(td&&rows[i])td.textContent=rows[i].requirement==='conditional'?'true':'false';
      const ro=tr.querySelector('.ct-readonly');if(ro)ro.firstChild.textContent=L('Built-in','內建','内置');
      if(ro&&!ro.querySelector('.info-tip'))ro.insertAdjacentHTML('beforeend',ctInfoTip(L('Built-in fields come from the API and can\'t be edited. Only custom fields have an Edit button.','內建欄位由 API 帶入，不能編輯，只有自訂欄位才有 Edit 按鈕。','内置字段由 API 带入，不能编辑，只有自定义字段才有 Edit 按钮。')));
      /* (2026-12-14, review API 3) custom (manually added) fields say so in the same column, before Edit */
      if(!ro&&rows[i]?.origin==='manual'){const last=tr.lastElementChild;if(last&&!last.querySelector('.ct-custom'))last.insertAdjacentHTML('afterbegin',`<span class="ct-custom">${L('Custom','自訂','自定义')}</span>`)}});t.content.querySelector('thead th:nth-child(4)')?.remove();body.querySelectorAll('td.definition-cell').forEach(td=>td.remove())}
  return t.innerHTML};
var ctNestPreviewBase=contractPreview;
contractPreview=function(api=currentApi()){const html=ctNestPreviewBase.apply(this,arguments),t=document.createElement('template');t.innerHTML=html;const pres=t.content.querySelectorAll('pre');if(pres.length<2)return html;
  let sample=[];try{sample=[...pres].map(p=>JSON.parse(p.textContent))}catch{return html}
  const blank={string:'',number:0,boolean:false,enum:'',array:[],object:{},mixed:null};
  const get=(o,segs)=>{for(const s of segs){if(o==null)return;const arr=s.endsWith('[]');o=o[arr?s.slice(0,-2):s];if(arr)o=Array.isArray(o)?o[0]:undefined}return o};
  const build=(fields,src)=>{const out={};for(const f of fields){if(/\*$/.test(f.key))continue;const segs=f.key.split('.');let o=out;
      segs.forEach((s,i)=>{const arr=s.endsWith('[]'),k=arr?s.slice(0,-2):s,last=i===segs.length-1;
        if(last){if(arr){if(!Array.isArray(o[k]))o[k]=Array.isArray(get(src,[k]))&&!fields.some(x=>x.key.startsWith(f.key+'.'))?get(src,[k]):[]}else if(!(k in o)){const v=get(src,segs);o[k]=v!==undefined?v:structuredClone(blank[f.type]??null)}return}
        if(arr){if(!Array.isArray(o[k]))o[k]=[];if(!o[k][0]||typeof o[k][0]!=='object')o[k][0]={};o=o[k][0]}else{if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={};o=o[k]}})}
    return out};
  const reqFields=[...(api.request||[]),...((api.variants&&api.variants[contractVariant]?.fields)||[])],resFields=api.response||[];
  if(reqFields.length)pres[0].textContent=JSON.stringify(build(reqFields,sample[0]),null,2);if(resFields.length)pres[1].textContent=JSON.stringify(build(resFields,sample[1]),null,2);
  return t.innerHTML};

/* (i) hint, same component as Equipment's info tip (dcf infoTip): dark one-sentence tooltip */
var ctInfoTip=function(text){return `<button type="button" class="info-tip" data-tip="${esc(text)}" aria-label="${esc(text)}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="M8 7.2v3.8" stroke-linecap="round"/><circle cx="8" cy="5" r=".6" fill="currentColor" stroke="none"/></svg></button>`};
/* Add / Edit API Field (response): Return rule radios → Allow nullable toggle, same switch as Add output */
var ctNullableEditBase=editContractField;
editContractField=function(kind,index){ctNullableEditBase.apply(this,arguments);if(kind!=='response')return;const f=document.querySelector('#studio-dialog-form');if(!f)return;
  const grp=f.querySelector('input[name=requirement]')?.closest('.ct-radio-field');if(!grp)return;const L=localized,on=f.querySelector('input[name=requirement]:checked')?.value==='conditional';
  const box=document.createElement('div');box.className='field al-switch-field';
  box.innerHTML=`<span class="field-label" id="ct-nullable-label">${L('Allow nullable','允許空值','允许空值')}</span><label class="al-switch"><input type="checkbox" role="switch" aria-labelledby="ct-nullable-label" ${on?'checked':''} onchange="this.form.requirement.value=this.checked?'conditional':'always'"><span class="al-switch-track" aria-hidden="true"></span></label><input type="hidden" name="requirement" value="${on?'conditional':'always'}">`;
  grp.replaceWith(box)};

/* delete an API field (with its children when it is an object / array) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-contract-delete]');if(!b)return;e.preventDefault();if(!ctEditable(ctVer(currentApi())))return;const [kind,idx]=b.dataset.contractDelete.split(':'),list=ctListOf(kind),row=list[Number(idx)];if(!row)return;
  const L=localized,kids=list.filter(x=>x.key.startsWith(row.key+'.'));
  studioDialog(L('Delete field','刪除欄位','删除字段'),`<div class="field wide"><p>${L('Delete','確定刪除','确定删除')} <strong>${esc(row.name)}</strong>${kids.length?L(` and its ${kids.length} child field${kids.length>1?'s':''}`,`及其下 ${kids.length} 個子欄位`,`及其下 ${kids.length} 个子字段`):''}?</p></div>`,()=>{
    const gone=new Set([row,...kids]);for(let i=list.length-1;i>=0;i--)if(gone.has(list[i]))list.splice(i,1);saveContract();render()})});

/* Edit API Field: Delete sits at the bottom-left of the dialog (only for an existing field on an editable version) */
var ctDeleteEditBase=editContractField;
editContractField=function(kind,index){ctDeleteEditBase.apply(this,arguments);const f=document.querySelector('#studio-dialog-form');if(!f||!Number.isInteger(index)||!ctEditable(ctVer(currentApi())))return;
  const row=f.querySelector('.action-row');if(!row||row.querySelector('[data-contract-delete]'))return;
  row.insertAdjacentHTML('afterbegin',`<button type="button" class="btn link danger ct-dialog-delete" data-contract-delete="${kind}:${index}">${localized('Delete','刪除','删除')}</button>`)};
/* Published (or retired) versions are read-only: never open the field editor there */
var ctLockEditBase=editContractField;
editContractField=function(){if(!ctEditable(ctVer(currentApi())))return;return ctLockEditBase.apply(this,arguments)};

/* The tab already names the section, so the card's own title (API Request Schema, Execution Source, API Response Schema,
   Contract Preview) is dropped; its description stays. Sub-section titles inside JSON Preview (h3) are kept. */
var ctNoTitleBase=contractPage;
contractPage=function(){const html=ctNoTitleBase.apply(this,arguments),t=document.createElement('template');t.innerHTML=html;
  t.content.querySelectorAll('section.contract-content>.card-head').forEach(h=>{const h2=h.querySelector(':scope>div>h2');if(!h2)return;h2.remove();h.classList.add('ct-head-notitle')});
  return t.innerHTML};
