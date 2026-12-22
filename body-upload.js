/* (2026-12-08) Rules Library · Body Dimension: each region/gender table can be filled from a CSV that follows the
   downloadable template, and edited in the page afterwards. Uploaded or edited tables are kept in localStorage
   (key body-dimension-uploads); USA keeps the built-in Human Geo sample until something replaces it. */
/* (2026-12-18, review Ease of use 14) under each workbook code, the name Workspace uses for it (names still to be confirmed with DCF) */
const BDT_NAMES={'Forearm_L.':['Forearm length','前臂長'],'UpperArm_L.':['Upper arm length','上臂長'],'BackA_L.':['Back A length','背長 A'],'BackB_L.':['Back B length','背長 B'],'BackC_L.':['Back C length','背長 C'],'Back_A.':['Back angle','背部角度'],'Thigh_L.':['Femur length','大腿長'],'Leg_L.':['Leg length','腿長'],'Ankle_L.':['Ankle length','腳踝長'],'Foot_L.':['Foot length','足長'],'Knee_R':['Knee height','膝高'],'Head_L':['Head length','頭長']};
const bdtTh=h=>{const n=BDT_NAMES[h];return n?`<th><span class="bdt-code">${h}</span><span class="bdt-name">${releaseText(n[0],n[1])}</span></th>`:`<th>${h}</th>`};
const BDT_HEADERS=['Height (cm)','Forearm_L.','UpperArm_L.','BackA_L.','BackB_L.','BackC_L.','Back_A.','Thigh_L.','Leg_L.','Ankle_L.','Foot_L.','h','Knee_R','Inseam','Head_L'];
const BDT_KEY='body-dimension-uploads';
let bdtStore=(()=>{try{return JSON.parse(localStorage.getItem(BDT_KEY))||{}}catch{return {}}})();
let bdtEdit=null,bdtIssues=null;
const bdtSave=()=>localStorage.setItem(BDT_KEY,JSON.stringify(bdtStore));
const bdtKey=()=>`${bodyRegion39}:${bodyGender39}`;
const bdtName=()=>`${bodyRegion39} · ${releaseText(bodyGender39==='male'?'Male':'Female',bodyGender39==='male'?'男性':'女性')}`;
const bdtSample=()=>bodyRegion39==='USA'?humanGeoUSA.filter(r=>r.gender===bodyGender39).map(r=>r.values.slice()):[];
const bdtRows=()=>bdtStore[bdtKey()]?.rows||bdtSample();
const bdtDate=iso=>new Date(iso).toLocaleDateString(localized('en-US','zh-TW','zh-CN'),{year:'numeric',month:'short',day:'numeric'});
/* (2026-12-21 review Ease of use 4) versions, like Size Charts and Algorithms: what is shown here is Published (read-only).
   Duplicate makes a Draft; Edit and Upload CSV change the Draft only; Publish lists what changed and replaces the Published
   version. Workspace and the API keep using the Published one. One Draft per region and gender. */
const BDT_DRAFT_KEY='body-dimension-drafts';
let bdtDrafts=(()=>{try{return JSON.parse(localStorage.getItem(BDT_DRAFT_KEY))||{}}catch{return {}}})(),bdtView={};
const bdtDraftSave=()=>localStorage.setItem(BDT_DRAFT_KEY,JSON.stringify(bdtDrafts));
const bdtHasPub=k=>!!(bdtStore[k]?.rows?.length||(k.startsWith('USA:')&&humanGeoUSA.length));
const bdtPubVer=k=>bdtStore[k]?.version||'v1.0';
const bdtNextVer=k=>{if(!bdtHasPub(k))return 'v1.0';const p=bdtPubVer(k).replace(/^v/i,'').split('.').map(Number);return 'v'+(p[0]||1)+'.'+((p[1]||0)+1)};
const bdtOnDraft=()=>!!bdtDrafts[bdtKey()]&&bdtView[bdtKey()]!=='pub';
const bdtShown=()=>bdtOnDraft()?bdtDrafts[bdtKey()].rows:bdtRows();
/* what the Draft changes, by height */
function bdtChanges(key){const d=bdtDrafts[key];if(!d)return null;const pub=bdtRows(),by=rows=>new Map(rows.map(r=>[Number(r[0]),r])),a=by(pub),b=by(d.rows),cells=[];let added=0,removed=0;
  for(const [h,r] of b){const o=a.get(h);if(!o){added++;continue}BDT_HEADERS.forEach((n,i)=>{if(i&&String(o[i]??'')!==String(r[i]??''))cells.push([h,n,o[i]??'—',r[i]??'—'])})}
  for(const h of a.keys())if(!b.has(h))removed++;return {cells,added,removed}}

function bdtParseCSV(text){const rows=[];let row=[],cell='',q=false;text=text.replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c;continue}
    if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
  if(cell!==''||row.length){row.push(cell);rows.push(row)}
  return rows.filter(r=>r.some(v=>v.trim()!==''))}

/* checks a table; returns {rows, problems:[{row,col,msg}]}; row/col are 0-based data positions */
function bdtCheck(raw){const problems=[],rows=[],seen=new Map();
  raw.forEach((r,ri)=>{const vals=BDT_HEADERS.map((h,ci)=>{const t=String(r[ci]??'').trim();if(t==='')return null;const n=Number(t);if(!Number.isFinite(n)){problems.push({row:ri,col:ci,msg:releaseText(`${h} is not a number.`,`${h} 不是數字。`)});return t}if(n<0)problems.push({row:ri,col:ci,msg:releaseText(`${h} can’t be negative.`,`${h} 不能是負數。`)});return n});
    const h=vals[0];if(h===null)problems.push({row:ri,col:0,msg:releaseText('Height is required.','Height 為必填。')});
    else if(typeof h==='number'){if(seen.has(h))problems.push({row:ri,col:0,msg:releaseText(`Height ${h} appears more than once.`,`Height ${h} 重複。`)});else seen.set(h,ri)}
    rows.push(vals)});
  return {rows,problems}}

function bdtTemplate(){const csv=BDT_HEADERS.map(h=>/[",]/.test(h)?`"${h.replace(/"/g,'""')}"`:h).join(',')+'\r\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}));a.download='body-dimension-template.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

function bdtIssueText(list){return list.slice(0,5).map(p=>`<li>${releaseText(`Row ${p.row+1}`,`第 ${p.row+1} 列`)}: ${esc(p.msg)}</li>`).join('')+(list.length>5?`<li>${releaseText(`and ${list.length-5} more`,`還有 ${list.length-5} 個問題`)}</li>`:'')}

function bdtUpload(file){if(!file)return;const key=bdtKey(),name=bdtName();
  if(!/\.csv$/i.test(file.name)){bdtIssues={title:releaseText('Choose a .csv file','請選擇 .csv 檔案'),html:''};render();return}
  const fr=new FileReader();fr.onload=()=>{const all=bdtParseCSV(String(fr.result));
    if(!all.length){bdtIssues={title:releaseText(`${file.name} is empty`,`${file.name} 沒有內容`),html:''};render();return}
    const head=all[0].map(h=>h.trim().toLowerCase()),want=BDT_HEADERS.map(h=>h.toLowerCase());
    if(head.length!==want.length||head.some((h,i)=>h!==want[i])){const missing=BDT_HEADERS.filter(h=>!head.includes(h.toLowerCase())),extra=all[0].map(h=>h.trim()).filter(h=>h&&!want.includes(h.toLowerCase()));
      bdtIssues={title:releaseText('The columns don’t match the template','欄位與範本不符'),html:`${missing.length?`<li>${releaseText('Missing','缺少')}: ${missing.map(esc).join(', ')}</li>`:''}${extra.length?`<li>${releaseText('Not in the template','範本沒有的欄位')}: ${extra.map(esc).join(', ')}</li>`:''}${!missing.length&&!extra.length?`<li>${releaseText('Keep the columns in the same order as the template.','請依範本的欄位順序排列。')}</li>`:''}`};render();return}
    const body=all.slice(1);if(!body.length){bdtIssues={title:releaseText(`${file.name} has no data rows`,`${file.name} 沒有資料列`),html:''};render();return}
    const {rows,problems}=bdtCheck(body);
    if(problems.length){bdtIssues={title:releaseText(`${file.name} wasn’t uploaded · ${problems.length} problem${problems.length>1?'s':''} found`,`${file.name} 未上傳 · 發現 ${problems.length} 個問題`),html:bdtIssueText(problems.map(p=>({...p,row:p.row+1})))};render();return}
    const apply=()=>{bdtDrafts[key]={rows:rows.sort((a,b)=>a[0]-b[0]),fileName:file.name,updatedISO:new Date().toISOString()};bdtDraftSave();bdtView[key]='draft';bdtIssues=null;bdtEdit=null;render();toast(releaseText(`${rows.length} row${rows.length>1?'s':''} uploaded to the draft of ${name}`,`已上傳 ${rows.length} 列至 ${name} 的草稿`))};
    const cur=bdtDrafts[key]?bdtDrafts[key].rows:[];if(!cur.length)return apply();
    studioDialog(releaseText(`Replace the draft of ${name}?`,`取代 ${name} 的草稿？`),`<p class="ct-confirm">${releaseText(`The ${rows.length} row${rows.length>1?'s':''} in ${esc(file.name)} replace the current ${cur.length} row${cur.length>1?'s':''}.`,`${esc(file.name)} 的 ${rows.length} 列會取代目前的 ${cur.length} 列。`)}</p>`,apply)};
  fr.readAsText(file)}

function bdtCell(v,ri,ci){if(!bdtEdit)return `<td>${ci===0?'<strong>':''}${v??'—'}${ci===0?'</strong>':''}</td>`;
  return `<td><input class="bdt-input" type="text" inputmode="decimal" value="${v??''}" data-bdt-cell="${ri}:${ci}" aria-label="${releaseText(`Row ${ri+1}, ${BDT_HEADERS[ci]}`,`第 ${ri+1} 列，${BDT_HEADERS[ci]}`)}"></td>`}

bodyDimensionTablesPage=function(){const regions=['USA','Asia'],key=bdtKey(),stored=bdtStore[key],editing=bdtEdit&&bdtEdit.key===key;if(bdtEdit&&!editing)bdtEdit=null;
  const onDraft=bdtOnDraft(),draft=bdtDrafts[key],hasPub=bdtHasPub(key),rows=editing?bdtEdit.rows:bdtShown(),sample=!stored&&!onDraft&&rows.length,lock=editing?'disabled':'';
  const pill=onDraft?`<span class="pill ct-ver-tag">${bdtNextVer(key)}</span>${ctStatusPill('Draft')}`:hasPub?`<span class="pill ct-ver-tag">${bdtPubVer(key)}</span>${ctStatusPill('Published')}`:`<span class="pill">${releaseText('Awaiting data','待提供資料')}</span>`;
  const source=onDraft?`${draft.fileName?esc(draft.fileName):releaseText('Copied from the published version','複製自已發布版本')} · ${releaseText('Updated','更新於')} ${bdtDate(draft.updatedISO)}${draft.edited?releaseText(' · edited',' · 已編輯'):''}`:stored?`${stored.fileName?esc(stored.fileName):releaseText('Edited in this page','於此頁編輯')} · ${releaseText('Updated','更新於')} ${bdtDate(stored.updatedISO)}${stored.edited&&stored.fileName?releaseText(' · edited',' · 已編輯'):''}`:sample?'Human Geo (People size 2020)':'';
  const headActions=editing?`<button type="button" class="btn" data-bdt-add>${icon('plus',16)}${releaseText('Add row','新增列')}</button><span class="bdt-divider" aria-hidden="true"></span><button type="button" class="btn" data-bdt-cancel>${releaseText('Cancel','取消')}</button><button type="button" class="btn primary" data-bdt-save>${releaseText('Save','儲存')}</button>`
    :onDraft?`<button type="button" class="btn link bdt-remove" data-bdt-deldraft>${releaseText('Delete draft','刪除草稿')}</button><button type="button" class="btn" data-bdt-edit>${releaseText('Edit','編輯')}</button><button type="button" class="btn primary" data-bdt-publish>${releaseText('Publish','發布')}</button>`
    :(hasPub&&!draft?`<button type="button" class="btn" data-bdt-dup>${releaseText('Duplicate','複製')}</button>`:'');
  const dis=editing?' disabled':'';
  const actions=`<button type="button" class="btn" data-bdt-template${dis}>${releaseText('Download template','下載範本')}</button><label class="btn primary bdt-upload${editing?' is-disabled':''}"${editing?' aria-disabled="true"':''}>${releaseText('Upload CSV','上傳 CSV')}<input type="file" accept=".csv,text/csv" data-bdt-file hidden${dis}></label>`;
  const issues=bdtIssues?`<div class="notice bdt-issues" role="alert">${icon('info',17)}<div><strong>${esc(bdtIssues.title)}</strong>${bdtIssues.html?`<ul>${bdtIssues.html}</ul>`:''}</div><button type="button" class="icon-btn" data-bdt-dismiss aria-label="${releaseText('Dismiss','關閉')}">×</button></div>`:'';
  const remove=false&&stored&&!editing?`<button type="button" class="btn link bdt-remove" data-bdt-remove>${bodyRegion39==='USA'?releaseText('Restore sample data','還原樣本資料'):releaseText('Remove data','移除資料')}</button>`:'';
  return header('身體尺寸對照表',releaseText('Look up body dimensions by region, gender, and height.','依地區、性別與身高查詢身體尺寸。'))+`<section class="card${editing?' bdt-editing':''}"><div class="body-filter39"><div class="body-filter-group39"><span class="body-filter-label39">${releaseText('Region','地區')}</span><div class="seg39" role="group" aria-label="${releaseText('Region','地區')}">${regions.map(region=>`<button type="button" data-body39="${region}:${bodyGender39}" class="${bodyRegion39===region?'active':''}" aria-pressed="${bodyRegion39===region}" ${lock}>${region}</button>`).join('')}</div></div><div class="body-filter-group39"><span class="body-filter-label39">${releaseText('Gender','性別')}</span><div class="seg39" role="group" aria-label="${releaseText('Gender','性別')}">${['male','female'].map(g=>`<button type="button" data-body39="${bodyRegion39}:${g}" class="${bodyGender39===g?'active':''}" aria-pressed="${bodyGender39===g}" ${lock}>${releaseText(g==='male'?'Male':'Female',g==='male'?'男性':'女性')}</button>`).join('')}</div></div>${draft&&hasPub?`<div class="body-filter-group39"><span class="body-filter-label39">${releaseText('Version','版本')}</span><div class="seg39" role="group" aria-label="${releaseText('Version','版本')}">${[['pub',`${bdtPubVer(key)} · ${releaseText('Published','已發布')}`],['draft',`${bdtNextVer(key)} · ${releaseText('Draft','草稿')}`]].map(([v,t])=>`<button type="button" data-bdt-view="${v}" class="${(v==='draft')===onDraft?'active':''}" aria-pressed="${(v==='draft')===onDraft}" ${lock}>${t}</button>`).join('')}</div></div>`:''}${actions?`<div class="action-row bdt-actions">${actions}</div>`:''}</div>
  <div class="card-head"><div><div class="lookup-title-line"><h2>${bdtName()}</h2>${pill}</div><p class="sub">${rows.length} ${releaseText(rows.length===1?'row':'rows','列')}${source?' · '+source:''}${remove?' · ':''}${remove}</p></div>${headActions?`<div class="action-row bdt-actions">${headActions}</div>`:''}</div>${issues}
  ${rows.length?`<div class="table-wrap body-data39"><table><thead><tr>${BDT_HEADERS.map(bdtTh).join('')}${editing?`<th><span class="sr-only">${releaseText('Delete','刪除')}</span></th>`:''}</tr></thead><tbody>${rows.map((row,ri)=>`<tr>${BDT_HEADERS.map((h,ci)=>bdtCell(row[ci],ri,ci)).join('')}${editing?`<td><button type="button" class="icon-btn bdt-del" data-bdt-del="${ri}" aria-label="${releaseText(`Delete row ${ri+1}`,`刪除第 ${ri+1} 列`)}">×</button></td>`:''}</tr>`).join('')}</tbody></table></div><p class="body-source39">${releaseText('Measurement units other than Height require confirmation.','Height 以 cm 顯示，其餘欄位單位待確認。')}</p>`
  :empty(releaseText('No data yet','尚無資料'),releaseText('Download the template, fill it in, then upload the CSV.','下載範本填寫後，再上傳 CSV。'),'body')}</section>`};

function bdtSaveEdit(){const {rows,problems}=bdtCheck(bdtEdit.rows.map(r=>r.map(v=>v??'')));
  document.querySelectorAll('[data-bdt-cell]').forEach(i=>i.removeAttribute('aria-invalid'));
  if(!rows.length){bdtIssues={title:releaseText('Add at least one row before saving','請至少保留一列再儲存'),html:''};render();return}
  if(problems.length){bdtIssues={title:releaseText(`Not saved · ${problems.length} problem${problems.length>1?'s':''} found`,`未儲存 · 發現 ${problems.length} 個問題`),html:bdtIssueText(problems)};render();
    problems.forEach(p=>document.querySelector(`[data-bdt-cell="${p.row}:${p.col}"]`)?.setAttribute('aria-invalid','true'));document.querySelector('[data-bdt-cell][aria-invalid]')?.focus();return}
  const key=bdtEdit.key,prev=bdtDrafts[key];bdtDrafts[key]={rows:rows.sort((a,b)=>a[0]-b[0]),fileName:prev?.fileName||null,updatedISO:new Date().toISOString(),edited:true};bdtDraftSave();bdtEdit=null;bdtIssues=null;render();toast(releaseText(`Draft of ${bdtName()} saved`,`已儲存 ${bdtName()} 的草稿`))}

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||page!=='bodyTables')return;
  if(t.hasAttribute('data-bdt-template'))bdtTemplate();
  else if(t.hasAttribute('data-bdt-dup')){const key=bdtKey();bdtDrafts[key]={rows:bdtRows().map(r=>r.slice()),fileName:null,updatedISO:new Date().toISOString()};bdtDraftSave();bdtView[key]='draft';render();toast(releaseText('Draft created','已建立草稿'))}
  else if(t.dataset.bdtView){bdtView[bdtKey()]=t.dataset.bdtView;render()}
  else if(t.hasAttribute('data-bdt-deldraft')){const key=bdtKey();studioDialog(releaseText(`Delete the draft of ${bdtName()}?`,`刪除 ${bdtName()} 的草稿？`),`<p class="ct-confirm">${releaseText('This draft and its changes will be removed. This cannot be undone.','這份草稿和它的修改都會被移除，無法復原。')}</p>`,()=>{delete bdtDrafts[key];bdtDraftSave();bdtView[key]='pub'});ctDangerBtn()}
  else if(t.hasAttribute('data-bdt-publish')){const key=bdtKey(),next=bdtNextVer(key),had=bdtHasPub(key),old=bdtPubVer(key),c=bdtChanges(key),name=bdtName(),used=key.startsWith(BDT_API_REGION+':');/* only the USA tables are used by Workspace and the API */
    const sum=[c.cells.length?releaseText(`${c.cells.length} ${c.cells.length===1?'value':'values'} changed`,`${c.cells.length} 個數值改了`):'',c.added?releaseText(`${c.added} ${c.added===1?'row':'rows'} added`,`新增 ${c.added} 列`):'',c.removed?releaseText(`${c.removed} ${c.removed===1?'row':'rows'} removed`,`移除 ${c.removed} 列`):''].filter(Boolean);
    const list=had?(sum.length?`<div class="rv-changes"><p class="rv-changes-title">${releaseText(`Changes from ${old}`,`和 ${old} 相比的修改`)}: ${sum.join(releaseText(', ','、'))}</p>${c.cells.length?`<div class="table-wrap"><table class="range-table"><thead><tr><th>${releaseText('Height (cm)','身高（cm）')}</th><th>${releaseText('Value','欄位')}</th><th>${esc(old)}</th><th>${releaseText('Draft','草稿')}</th></tr></thead><tbody>${c.cells.slice(0,8).map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td><strong>${esc(r[3])}</strong></td></tr>`).join('')}</tbody></table></div>${c.cells.length>8?`<p class="sub">${releaseText(`and ${c.cells.length-8} more`,`還有 ${c.cells.length-8} 個`)}</p>`:''}`:''}</div>`:`<p class="ct-confirm rv-changes-none">${releaseText(`No numbers changed from ${old}.`,`和 ${old} 相比沒有改數字。`)}</p>`):'';
    studioDialog(releaseText(`Publish ${name}?`,`發布 ${name}？`),`<p class="ct-confirm">${had?releaseText(`The draft will be published as ${next} and replace ${old}.${used?` Workspace and the API switch to ${next}.`:''} After that ${next} can no longer be edited.`,`草稿會發布為 ${next} 並取代 ${old}${used?`，Workspace 和 API 會改用 ${next}`:''}。發布後 ${next} 就無法再編輯。`):releaseText(`The draft will be published as ${next} and become available to use. After that it can no longer be edited.`,`草稿會發布為 ${next}，發布後即可使用，之後就無法再編輯。`)}</p>${list}`,()=>{
      const d=bdtDrafts[key];bdtStore[key]={rows:d.rows,fileName:d.fileName||null,updatedISO:new Date().toISOString(),edited:!!d.edited,version:next};bdtSave();delete bdtDrafts[key];bdtDraftSave();bdtView[key]='pub';if(used)bdtTableChanged();toast(releaseText(`${name} ${next} published`,`已發布 ${name} ${next}`))});
    const b=document.querySelector('#studio-dialog-form button[type=submit]');if(b)b.textContent=releaseText(`Publish ${next}`,`發布 ${next}`)}
  else if(t.hasAttribute('data-bdt-edit')){bdtEdit={key:bdtKey(),rows:bdtShown().map(r=>BDT_HEADERS.map((h,i)=>r[i]??null))};bdtIssues=null;render();document.querySelector('[data-bdt-cell]')?.focus()}
  else if(t.hasAttribute('data-bdt-cancel')){bdtEdit=null;bdtIssues=null;render()}
  else if(t.hasAttribute('data-bdt-save'))bdtSaveEdit();
  else if(t.hasAttribute('data-bdt-add')&&bdtEdit){bdtEdit.rows.push(BDT_HEADERS.map(()=>null));render();const ins=document.querySelectorAll(`[data-bdt-cell^="${bdtEdit.rows.length-1}:"]`);ins[0]?.focus();ins[0]?.scrollIntoView({block:'center'})}
  else if(t.dataset.bdtDel!==undefined&&bdtEdit){bdtEdit.rows.splice(+t.dataset.bdtDel,1);render()}
  else if(t.hasAttribute('data-bdt-dismiss')){bdtIssues=null;render()}
  else if(t.hasAttribute('data-bdt-remove')){const key=bdtKey(),usa=bodyRegion39==='USA';studioDialog(usa?releaseText(`Restore the sample data for ${bdtName()}?`,`還原 ${bdtName()} 的樣本資料？`):releaseText(`Delete the data for ${bdtName()}?`,`刪除 ${bdtName()} 的資料？`),`<p class="ct-confirm">${usa?releaseText('The uploaded and edited rows are removed and the Human Geo sample is shown again.','上傳與編輯過的資料會被移除，改回顯示 Human Geo 樣本。'):releaseText('The uploaded and edited rows will be removed. This cannot be undone.','上傳與編輯過的資料會被移除，無法復原。')}</p>`,()=>{delete bdtStore[key];bdtSave();bdtIssues=null});if(!usa)ctDangerBtn()}
  else if(t.dataset.body39){bdtIssues=null}},true);
document.addEventListener('input',e=>{const el=e.target;if(!bdtEdit||!el.dataset||!el.dataset.bdtCell)return;const [r,c]=el.dataset.bdtCell.split(':').map(Number);const t=el.value.trim();bdtEdit.rows[r][c]=t===''?null:(Number.isFinite(Number(t))?Number(t):t);el.removeAttribute('aria-invalid')});
document.addEventListener('change',e=>{const el=e.target;if(el.matches&&el.matches('[data-bdt-file]')){bdtUpload(el.files[0]);el.value=''}});

/* (2026-12-22 review Rules 1) Workspace step 1 and the API page read the Published table, and name it: "USA · Male · v1.1".
   The API request has no region, so the USA tables are the ones in use. Leg length is the Inseam column (the size charts compare
   it with their inseam range), torso is Back A + B + C, arm is upper arm + forearm. The table has no shoulder column, so shoulder
   width stays an estimate from the height, and foot length comes from the shoe size. Heights between two rows are interpolated.
   The column mapping is still to be confirmed with DCF. */
const BDT_API_REGION='USA';
const bdtGenderName=g=>releaseText(g==='female'?'Female':'Male',g==='female'?'女性':'男性');
const bdtPubRows=g=>{const s=bdtStore[`${BDT_API_REGION}:${g}`]?.rows;return s?.length?s:humanGeoUSA.filter(r=>r.gender===g).map(r=>r.values)};
function bdtLookup(gender,heightMm){const g=gender==='female'?'female':'male',cm=heightMm/10,rows=bdtPubRows(g).filter(r=>typeof r[0]==='number').sort((a,b)=>a[0]-b[0]);
  let lo=rows[0],hi=rows[rows.length-1],nearest=null;
  if(cm<=lo[0]){if(cm<lo[0])nearest=lo[0];hi=lo}else if(cm>=hi[0]){if(cm>hi[0])nearest=hi[0];lo=hi}
  else{hi=rows.find(r=>r[0]>=cm);lo=rows.filter(r=>r[0]<=cm).pop()}
  const t=hi[0]===lo[0]?0:(cm-lo[0])/(hi[0]-lo[0]);
  /* sum of columns; null when one of them is empty */
  const sum=(...names)=>{let n=0;for(const h of names){const i=BDT_HEADERS.indexOf(h),a=lo[i],b=hi[i];if(typeof a!=='number'||typeof b!=='number')return null;n+=a+(b-a)*t}return Math.round(n)};
  return {name:`${BDT_API_REGION} · ${bdtGenderName(g)}`,version:bdtPubVer(`${BDT_API_REGION}:${g}`),cm,nearest,values:{legLengthMm:sum('Inseam'),femurLengthMm:sum('Thigh_L.'),torsoLengthMm:sum('BackA_L.','BackB_L.','BackC_L.'),armLengthMm:sum('UpperArm_L.','Forearm_L.'),lowerArmLengthMm:sum('Forearm_L.')}}}
const bdtRunBase=bodyTableRun;
bodyTableRun=function(){const run=bdtRunBase.apply(this,arguments),t=bdtLookup(W.input.gender,Number(W.input.heightMm)||1750);
  run.algorithm.name=t.name;run.version.label=t.version;run.nearest=t.nearest;run.cm=t.cm;
  for(const [k,v] of Object.entries(t.values))if(v!==null)run.output.results[k]=v;return run};
const bdtRunStatusBase=runBodyDimension;
runBodyDimension=function(){const r=bdtRunStatusBase.apply(this,arguments),run=W.bodyRun,p=document.querySelector('#dimension-status');
  if(p&&run&&!run.error&&run.nearest)p.append(' '+releaseText(`The table has no row for ${run.cm} cm, so the ${run.nearest} cm row is used.`,`表裡沒有 ${run.cm} cm，改用 ${run.nearest} cm 那一列。`));return r};
/* a new Published table: results from the old one are cleared, values typed by hand stay */
const bdtTableChanged=()=>{W.bodyRun=W.suggest=W.snapshot=null;for(const k of Object.keys(W.estimated)){delete W.input[k];delete W.estimated[k]}};
/* API page: Execution names both tables, JSON Preview shows what the table returns for the sample rider */
const bdtExecBase=contractExecutionSource;
contractExecutionSource=function(api){const h=bdtExecBase.apply(this,arguments);if(api.id!=='body')return h;
  return h.replace('<small>Male and Female datasets</small>',`<small>${['male','female'].map(g=>`${BDT_API_REGION} · ${bdtGenderName(g)} · ${bdtPubVer(`${BDT_API_REGION}:${g}`)}`).join(' / ')}</small>`)};
const bdtPreviewBase=contractPreview;
contractPreview=function(api=currentApi()){let h=bdtPreviewBase.apply(this,arguments);if(api.id!=='body')return h;const t=bdtLookup('male',1750),v=t.values;
  for(const [k,n] of [['inseamMm',v.legLengthMm],['torsoLengthMm',v.torsoLengthMm],['armLengthMm',v.armLengthMm]])if(n!==null)h=h.replace(new RegExp(`((?:"|&quot;)${k}(?:"|&quot;): )\\d+`),`$1${n}`);
  return h.replace('Body Dimension Table lookup',`${t.name} · ${t.version}`)};
