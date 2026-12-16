/* (2026-12-16, review Candace 2) One toast for the whole site, in the Service Management style.
   Top centre, 12px under the header. Done = white with a green check; blocked or needs attention = yellow with a warning icon.
   4 seconds, 8 with a link, and it waits while the mouse is on it. Only one at a time: the main page and the Equipment / Audit
   shadow root each have their own #toast element, so showing one hides the other.
   The sentence always ends with a full stop, added here so every message gets it. */
window.DcfToast=(()=>{
const svg=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const OK=svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/>'),WARN=svg('<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.2M12 16.9v.1"/>');
/* messages that ask for something, or say why nothing happened */
const EN=/^(Please |Add at least|Can't |Unable |Enter |Field names |Step \d: )|\bcannot\b|on the default size/,ZH=/請|请|無法|无法|尚無|失敗|失败|不能|不得|必須|必须|已存在|最多|至少|預設尺寸|默认尺寸|^步[驟骤] \d：/;
const isWarn=t=>EN.test(t)||(!/^已/.test(t)&&ZH.test(t));
/* older messages are written in Chinese only. Those i18n.js cannot translate as a whole are listed here */
const FIXED={'Body Dimensions 已更新':'Body dimensions updated','Body Dimension 執行失敗':'Unable to calculate body dimensions','尚無 Body Dimension Table':'No body dimension table yet',
  '請先 Publish Body Dimension Algorithm':'Publish a body dimension algorithm first','請選擇有可用尺寸的車架':'Select a frame that has sizes','請先新增車架與可用尺寸':'Add a frame with sizes first',
  '無法儲存，請先匯出備份':'Unable to save. Export a backup first','儲存失敗，請先匯出資料備份。':'Unable to save. Export a backup first','已匯出 JSON 檔案':'JSON file exported','已載入示範結果':'Sample results loaded',
  '已新增 API，請依序設定 Request、Algorithm Requirements、Input Mapping 與 Response':'API added. Set up its request, algorithm requirements, input mapping and response',
  '請填寫必要欄位':'Please complete all required fields','此分類名稱已存在':'This category name already exists','圖片網址必須使用 http 或 https':'Image links must start with http or https','年份必須為整數':'Enter the year as a whole number',
  '已儲存掃描與 Email 通知設定':'Scan and email settings saved','Demo：正式版會直接開啟對應資料':'Demo: the live version opens the record directly','已指派 Algorithm':'Algorithm assigned','已移除指派':'Assignment removed','已更新 Body Dimension 全域預設':'Default body dimension algorithm updated'};
const en=t=>FIXED[t]||t.replace(/^已關閉 (.+)$/,'$1 closed').replace(/^(\d+) 台車架已整批更新$/,(m,n)=>n+(n==='1'?' frame':' frames')+' updated');
const lang=()=>localStorage.getItem('fitting-ui-language')||'en';
/* translated here, before the full stop is added, so the sentence never shows in Chinese first and never ends in two stops */
const words=t=>{if(lang()==='en')t=en(t);return (window.i18nConvert?window.i18nConvert(t):t).trim()};
let now=null,timer=0;
const hide=()=>{clearTimeout(timer);if(now)now.style.display='none';now=null};
const wait=ms=>{clearTimeout(timer);timer=setTimeout(hide,ms)};
function show(el,msg,link){hide();msg=String(msg).trim();const warn=isWarn(msg);msg=words(msg);
  el.className=warn?'is-warn':'is-ok';el.innerHTML=(warn?WARN:OK)+'<span class="toast-text"></span>';
  const text=el.querySelector('.toast-text');text.append(/[.。!！?？…]$/.test(msg)?msg:msg+(lang()==='en'?'.':'。'));
  if(link){const b=document.createElement('button');b.type='button';b.className='toast-link';b.textContent=link.label;b.onclick=()=>{hide();link.go()};text.append(' ',b)}
  const head=document.querySelector('#app .global-header');el.style.top=Math.max(0,Math.round(head?head.getBoundingClientRect().bottom:0))+12+'px';
  el.style.display='flex';now=el;
  el.onmouseenter=()=>clearTimeout(timer);el.onmouseleave=()=>{if(now===el)wait(2000)};wait(link?8000:4000)}
return {show,hide,isWarn}})();
