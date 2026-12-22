/* (2026-12-21, review 會議 1) Rules Library · Algorithms · Formula: an AI button in the formula box.
   - Write a new formula: type or say what to change, in your own words. The suggestion is shown first, with the new part in
     green, and only "Replace formula" puts it in the box (Undo in the toast).
   - Explain this formula: the formula in numbered steps, with a yellow line when something looks wrong.
   - Units are checked with the formula's own Valid check, without AI.
   - (2026-12-21 review Rules 1–3) Waiting looks like AI: "Writing formula…", "Checking units…", a grey block where the formula
     goes, and Stop. Explain reads the formula, shows it whole, then adds the steps one by one. The popover keeps its height.
     "Edit request" goes back to the sentence; closing keeps a half-typed sentence until another formula is open.
   This prototype has no AI service: requests are read by simple rules (percent, add / subtract, round to, never below / above,
   multiply / divide), enough to show the flow. Example sentences are placeholders to confirm with PM. */
(function(){
const L=(en,tw,cn=tw)=>localized(en,tw,cn);
const isEn=()=>(localStorage.getItem('fitting-ui-language')||'en')==='en';
const svg=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SPARK=svg('<path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7-5.6-1.9L10.1 9z"/><path d="M19 3v3M17.5 4.5h3"/>'),
  MIC=svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
  UP=svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),CLOSE=svg('<path d="m6 6 12 12M18 6 6 18"/>',16);

/* ---------- names ---------- */
const params=()=>allParams();
const enName=p=>{const t=window.i18nConvert?window.i18nConvert(p.name):p.name;if(t!==p.name)return t;return p.id.split('.').pop().replace(/(Mm|Deg)$/,'').replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())};
const capName=id=>{const n=nameOf(id);return isEn()?n.replace(/^[a-z]/,c=>c.toUpperCase()):n};
const nameOf=id=>{if(id.startsWith('output.')){const o=currentConfig().outputs.find(x=>'output.'+x.key===id);return o?(isEn()&&window.i18nConvert?window.i18nConvert(o.name):o.name):id}
  const p=params().find(x=>x.id===id);if(!p)return id;return isEn()?enName(p).replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()):p.name};
const unitOfParam=id=>{const p=params().find(x=>x.id===id);const u=p&&String(p.unit||'').trim();return u==='mm'||u==='°'?u:null};

/* ---------- unit check (part of Valid, no AI) ---------- */
const unitErr=(a,b)=>Error(L(`Units don't match: ${a} and ${b}`,`單位不一致：${a} 和 ${b}`,`单位不一致：${a} 和 ${b}`));
function unitOf(n){
  if(n.type==='literal')return null;
  if(n.type==='ref')return n.name.startsWith('output.')?null:unitOfParam(n.name);
  if(n.type==='unary')return unitOf(n.right);
  if(n.type==='binary'){const a=unitOf(n.left),b=unitOf(n.right);
    if(n.op==='+'||n.op==='-'||/^[<>=!]=?$/.test(n.op)){if(a&&b&&a!==b)throw unitErr(a,b);return /^[<>=!]/.test(n.op)?null:a||b}
    if(n.op==='*')return a&&b?null:a||b;if(n.op==='/')return b?null:a;return null}
  if(n.type==='call'){const u=n.args.map(unitOf);
    if(['sin','cos','tan'].includes(n.name)){if(u[0]==='mm')throw Error(L(`${n.name}() needs an angle in degrees, not mm`,`${n.name}() 要用角度（°），不是 mm`,`${n.name}() 要用角度（°），不是 mm`));return null}
    if(['asin','acos','atan','atan2'].includes(n.name))return '°';
    if(['abs','round'].includes(n.name))return u[0];
    if(['min','max'].includes(n.name)){if(u[0]&&u[1]&&u[0]!==u[1])throw unitErr(u[0],u[1]);return u[0]||u[1]}
    if(n.name==='if'){if(u[1]&&u[2]&&u[1]!==u[2])throw unitErr(u[1],u[2]);return u[1]||u[2]}
    if(n.name==='shoeSizeToFootLengthMm')return 'mm';return null}
  return null}
const checkUnits=expr=>{try{unitOf(parseExpression(expr));return ''}catch(e){return e.message}};
/* the formula's own Valid check: a unit error shows the same way as a syntax error */
const baseFeedback=updateExpressionFeedback;
updateExpressionFeedback=function(){const r=baseFeedback.apply(this,arguments);const area=$('#expression-editor'),box=$('#expression-feedback');
  if(area&&box&&!area.getAttribute('aria-invalid')){const msg=checkUnits(area.value);if(msg){$('#expression-status')&&($('#expression-status').innerHTML='');
    box.innerHTML=`<p class="wf-field-error" id="expression-error" role="alert">${esc(msg)}.</p>`;area.setAttribute('aria-invalid','true');area.setAttribute('aria-describedby','expression-error')}}
  return r};

/* ---------- formula text and plain-language phrases ---------- */
const PREC={'+':5,'-':5,'*':6,'/':6,'^':7};
function text(n,parent){if(n.type==='literal')return typeof n.value==='string'?JSON.stringify(n.value):String(n.value);if(n.type==='ref')return n.name;
  if(n.type==='unary')return n.op+text(n.right,PREC['*']);
  if(n.type==='call')return `${n.name}(${n.args.map(a=>text(a)).join(', ')})`;
  const p=PREC[n.op]||3,s=`${text(n.left,p)} ${n.op} ${text(n.right,p+1)}`;return parent&&parent>p?`(${s})`:s}
const B=s=>`<strong>${esc(s)}</strong>`;
const OPW={'+':()=>L('plus','加','加'),'-':()=>L('minus','減','减'),'*':()=>'×','/':()=>'÷','^':()=>'^'};
function say(n,parent){if(n.type==='literal')return esc(String(n.value));if(n.type==='ref')return B(nameOf(n.name));
  if(n.type==='unary')return n.op==='-'?L(`minus ${say(n.right,9)}`,`負的 ${say(n.right,9)}`):say(n.right,9);
  if(n.type==='call'){const a=n.args.map(x=>say(x));
    switch(n.name){case 'abs':return L(`the absolute value of ${a[0]}`,`${a[0]} 的絕對值`);case 'round':return L(`${a[0]} rounded`,`${a[0]} 四捨五入`);
      case 'sqrt':return L(`the square root of ${a[0]}`,`${a[0]} 的平方根`);case 'cos':return L(`the cosine of ${a[0]}`,`${a[0]} 的 cos`);case 'sin':return L(`the sine of ${a[0]}`,`${a[0]} 的 sin`);case 'tan':return L(`the tangent of ${a[0]}`,`${a[0]} 的 tan`);
      case 'min':return L(`the smaller of ${a[0]} and ${a[1]}`,`${a[0]} 和 ${a[1]} 較小的`);case 'max':return L(`the larger of ${a[0]} and ${a[1]}`,`${a[0]} 和 ${a[1]} 較大的`);
      case 'pow':return L(`${a[0]} to the power of ${a[1]}`,`${a[0]} 的 ${a[1]} 次方`);
      case 'shoeSizeToFootLengthMm':return L(`the foot length from ${a.join(', ')}`,`由 ${a.join('、')} 換算的腳長`);
      default:return `${esc(n.name)}(${a.join(', ')})`}}
  if(n.type==='binary'){const p=PREC[n.op]||3,s=`${say(n.left,p)} ${(OPW[n.op]||(()=>esc(n.op)))()} ${say(n.right,p+1)}`;return parent&&parent>p?`(${s})`:s}
  return ''}
const leaf=n=>n.type==='literal'||n.type==='ref';
const simple=n=>leaf(n)||(n.type==='call'&&n.args.every(leaf))||(n.type==='binary'&&(leaf(n.left)||simple(n.left)&&n.left.type!=='binary')&&(leaf(n.right)||simple(n.right)&&n.right.type!=='binary'));
const opStep=(op,r)=>({'-':L(`Subtract ${say(r)}.`,`減掉 ${say(r)}。`),'+':L(`Add ${say(r)}.`,`加上 ${say(r)}。`),'*':L(`Multiply by ${say(r)}.`,`乘以 ${say(r)}。`),'/':L(`Divide by ${say(r)}.`,`除以 ${say(r)}。`)})[op]||L(`Compare it with ${say(r)} (${esc(op)}).`,`和 ${say(r)} 比較（${esc(op)}）。`);
function steps(n){
  if(simple(n))return [L(`Take ${say(n)}.`,`取 ${say(n)}。`)];
  if(n.type==='unary')return [...steps(n.right),L('Make it negative.','改成負數。')];
  if(n.type==='binary'){if(!simple(n.left)||simple(n.right))return [...steps(n.left),opStep(n.op,n.right)];
    const s=steps(n.right);s.push(n.op==='+'?L(`Add ${say(n.left)}.`,`加上 ${say(n.left)}。`):n.op==='*'?L(`Multiply by ${say(n.left)}.`,`乘以 ${say(n.left)}。`):n.op==='-'?L(`Subtract it from ${say(n.left)}.`,`用 ${say(n.left)} 減掉它。`):L(`Divide ${say(n.left)} by it.`,`用 ${say(n.left)} 除以它。`));return s}
  if(n.type==='call'){const a=n.args;
    if((n.name==='max'||n.name==='min')&&a.some(x=>x.type==='literal')&&a.some(x=>!leaf(x))){const lit=a.find(x=>x.type==='literal'),x=a.find(y=>!leaf(y));
      return [...steps(x),n.name==='max'?L(`If the result is below ${say(lit)}, use ${say(lit)}.`,`結果小於 ${say(lit)} 時，用 ${say(lit)}。`):L(`If the result is above ${say(lit)}, use ${say(lit)}.`,`結果大於 ${say(lit)} 時，用 ${say(lit)}。`)]}
    if(a.length===1){const f={abs:L('Use the absolute value, so the result is never negative.','取絕對值，結果不會是負數。'),round:L('Round to the nearest whole number.','四捨五入到整數。'),sqrt:L('Take the square root.','開平方根。'),
      cos:L('Take the cosine of it.','取 cos。'),sin:L('Take the sine of it.','取 sin。'),tan:L('Take the tangent of it.','取 tan。')}[n.name]||L(`Apply ${esc(n.name)}().`,`套用 ${esc(n.name)}()。`);return [...steps(a[0]),f]}
    if(n.name==='if')return [L(`If ${say(a[0])}, use ${say(a[1])}. Otherwise use ${say(a[2])}.`,`如果 ${say(a[0])}，用 ${say(a[1])}，否則用 ${say(a[2])}。`)];
    return [L(`Use ${say(n)}.`,`用 ${say(n)}。`)]}
  return [esc(text(n))]}
const refs=n=>[...new Set(references(n))];

/* ---------- write: requests read by simple rules ---------- */
const fmt=x=>String(Number(x.toFixed(4)));
function findRef(q){let best=null;for(const p of params()){const keys=[p.name,enName(p),p.id.split('.').pop().replace(/(Mm|Deg)$/,'').replace(/([A-Z])/g,' $1')].map(k=>String(k).toLowerCase().trim()).filter(k=>k.length>1);
  for(const k of keys)if(q.includes(k)&&(!best||k.length>best.k.length))best={k,id:p.id}}return best&&best.id}
const wrap=(e,p)=>{try{const n=parseExpression(e);return n.type==='binary'&&(PREC[n.op]||3)<p?`(${e})`:e}catch(_){return `(${e})`}};
function write(prompt,expr){const q=' '+prompt.toLowerCase().replace(/\s+/g,' ')+' ';const cur=String(expr||'').trim();
  const sub=/subtract|minus|\bless\b|reduce|take away|deduct|減|扣|少/.test(q),add=/\badd\b|plus|increase|\bmore\b|加/.test(q);
  const num=(q.match(/(-?\d+(?:\.\d+)?)/)||[])[1];const ref=findRef(q);
  /* round to N */
  let m=q.match(/round(?:ed)?(?: it)?(?: to)?(?: the nearest)? (\d+(?:\.\d+)?)|四捨五入(?:到)? ?(\d+(?:\.\d+)?)/);
  if(m||/\bround\b|四捨五入/.test(q)){if(!cur)return null;const n=Number(m?m[1]||m[2]:1);return n===1?`round(${cur})`:`round(${wrap(cur,6)} / ${fmt(n)}) * ${fmt(n)}`}
  /* never below / above N */
  if(num!==undefined&&/never (?:go )?below|at least|no less than|minimum|不要?小於|不低於|至少|最少/.test(q)&&cur)return `max(${fmt(+num)}, ${cur})`;
  if(num!==undefined&&/never (?:go )?above|at most|no more than|maximum|不要?大於|不超過|最多/.test(q)&&cur)return `min(${fmt(+num)}, ${cur})`;
  /* N % */
  m=q.match(/(\d+(?:\.\d+)?)\s*%/);
  if(m&&(sub||add)){const f=fmt(+m[1]/100);if(ref)return cur?`${cur} ${sub?'-':'+'} ${ref} * ${f}`:`${ref} * ${f}`;if(!cur)return null;return `${wrap(cur,6)} * ${fmt(1+(sub?-1:1)*m[1]/100)}`}
  /* multiply / divide */
  m=q.match(/(?:multiply(?: it)? by|times|乘以?) ?(\d+(?:\.\d+)?)/);if(m&&cur)return `${wrap(cur,6)} * ${fmt(+m[1])}`;
  m=q.match(/(?:divide(?: it)? by|除以) ?(\d+(?:\.\d+)?)/);if(m&&cur)return `${wrap(cur,6)} / ${fmt(+m[1])}`;
  /* add / subtract a measurement or a number */
  if((sub||add)&&ref)return cur?`${cur} ${sub?'-':'+'} ${ref}`:ref;
  if((sub||add)&&num!==undefined&&cur)return `${cur} ${sub?'-':'+'} ${fmt(Math.abs(+num))}`;
  return null}
/* the new part, for the green mark: what is left between the shared start and the shared end */
function diff(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;
  return esc(b.slice(0,i))+(b.slice(i,b.length-j)?`<mark class="al-ai-new">${esc(b.slice(i,b.length-j))}</mark>`:'')+esc(b.slice(b.length-j))}
window.FormulaDiff=diff;/* also used by the algorithm Publish dialog (rules-versions.js) */
function check(expr){let tree;try{tree=parseExpression(expr)}catch(e){return {err:window.i18nConvert?window.i18nConvert(e.message):e.message}}
  for(const r of references(tree))if(!r.startsWith('output.')&&!params().some(p=>p.id===r))return {err:L(`Parameter not found: ${r}`,`找不到參數：${r}`)};
  const u=checkUnits(expr);return u?{err:u,tree}:{tree}}

/* ---------- the button and the popover ---------- */
const EX=()=>[L('Subtract 10% of the femur length','減掉大腿長的 10%','减掉大腿长的 10%'),L('Round to 5 mm','四捨五入到 5 mm','四舍五入到 5 mm'),L('Never below 0','不要小於 0','不要小于 0')];
let pop=null,btn=null,rec=null,timers=[],kept=null;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
const stopTimers=()=>{timers.forEach(clearTimeout);timers=[]};
const editorValue=()=>$('#expression-editor')?.value||'';
/* a half-typed sentence stays while the same formula is open */
const keep=()=>{const ta=pop&&pop.querySelector('#al-ai-text');if(ta)kept=ta.value.trim()?{text:ta.value,expr:editorValue()}:null};
function close(focus){keep();stopTimers();if(rec){try{rec.stop()}catch(_){}rec=null}pop&&pop.remove();pop=null;if(btn){btn.setAttribute('aria-expanded','false');if(focus)btn.focus()}}
function open(view,data){const wrapEl=document.querySelector('.al-formula');if(!wrapEl)return;close();pop=document.createElement('div');pop.className='al-ai-pop';pop.setAttribute('role','dialog');wrapEl.append(pop);btn?.setAttribute('aria-expanded','true');
  (view==='explain'?drawExplain:view==='result'?drawResult:drawWrite)(data||{})}
const head=t=>`<div class="al-ai-head"><strong id="al-ai-title">${t}</strong><button type="button" class="icon-btn" data-ai-close aria-label="${L('Close','關閉','关闭')}">${CLOSE}</button></div>`;
/* the formula sits inside a scrolling panel that would cut the popover off: it is placed on the page, above the AI button,
   or below it when there is no room above */
function place(){if(!pop||!btn)return;const b=btn.getBoundingClientRect(),box=btn.parentElement.getBoundingClientRect(),w=Math.min(440,box.width-24);
  pop.style.width=w+'px';pop.style.left=Math.max(8,box.right-12-w)+'px';const h=pop.offsetHeight,top=(document.querySelector('#app .global-header')?.getBoundingClientRect().bottom||0)+8;
  pop.style.top=(b.top-12-h>=top?b.top-12-h:b.bottom+12)+'px'}
function bindClose(){place();pop.setAttribute('aria-labelledby','al-ai-title');pop.querySelector('[data-ai-close]')?.addEventListener('click',()=>close(true))}
function drawWrite(d){stopTimers();pop.classList.remove('is-waiting');pop.style.minHeight='';const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;if(d.text===undefined&&kept&&kept.expr===editorValue())d={...d,text:kept.text};kept=null;
  pop.innerHTML=`${head(L('Write a new formula','寫一個新公式','写一个新公式'))}<p class="al-ai-sub">${L('Type or say what you need in your own words. AI turns it into a formula.','用自己的話打字或說出要算什麼，AI 會寫成公式。','用自己的话打字或说出要算什么，AI 会写成公式。')}</p>
    <div class="al-ai-ask"><textarea id="al-ai-text" rows="3" aria-label="${L('What should the formula do?','公式要算什麼？','公式要算什么？')}" placeholder="${esc(L('e.g. Subtract 10% of the femur length from the result','例如：結果再減掉大腿長的 10%','例如：结果再减掉大腿长的 10%'))}">${esc(d.text||'')}</textarea>
      <div class="al-ai-ask-acts">${Rec?`<button type="button" class="icon-btn" data-ai-mic aria-label="${L('Say it','用說的','用说的')}" aria-pressed="false">${MIC}</button>`:''}<button type="button" class="al-ai-send" data-ai-send aria-label="${L('Write formula','寫出公式','写出公式')}">${UP}</button></div></div>
    ${d.err?`<p class="wf-field-error" role="alert">${esc(d.err)}</p>`:''}
    <div class="al-ai-examples">${EX().map(x=>`<button type="button" class="btn small" data-ai-ex>${esc(x)}</button>`).join('')}</div>
    <div class="al-ai-foot"><span>${L('Not sure what this formula does?','不確定這個公式在算什麼？','不确定这个公式在算什么？')}</span><button type="button" class="btn small" data-ai-explain>${L('Explain this formula','說明這個公式','说明这个公式')}</button></div>`;
  bindClose();const ta=pop.querySelector('#al-ai-text'),send=pop.querySelector('[data-ai-send]');
  const sync=()=>{send.disabled=!ta.value.trim()};sync();ta.addEventListener('input',sync);
  const go=()=>{const t=ta.value.trim();if(!t)return;const cur=$('#expression-editor')?.value||'';const next=write(t,cur);
    if(!next||next.trim()===cur.trim())return drawWrite({text:t,err:L("Couldn't turn this into a formula. Name the value and the change, like the examples below.",'無法寫成公式。請寫出要用哪個數值、怎麼改，可參考下方範例。','无法写成公式。请写出要用哪个数值、怎么改，可参考下方范例。')});
    drawWriting({text:t,next,cur})};
  send.onclick=go;ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();go()}});
  pop.querySelectorAll('[data-ai-ex]').forEach(b=>b.onclick=()=>{ta.value=b.textContent;sync();ta.focus()});
  pop.querySelector('[data-ai-explain]').onclick=()=>{keep();drawExplain({})};
  const mic=pop.querySelector('[data-ai-mic]');if(mic)mic.onclick=()=>{if(rec){rec.stop();return}rec=new Rec();rec.lang=isEn()?'en-US':'zh-TW';rec.interimResults=true;
    mic.setAttribute('aria-pressed','true');mic.classList.add('is-on');const base=ta.value?ta.value.trim()+' ':'';
    rec.onresult=e=>{ta.value=base+[...e.results].map(r=>r[0].transcript).join('');sync()};rec.onend=rec.onerror=()=>{rec=null;mic.setAttribute('aria-pressed','false');mic.classList.remove('is-on')};try{rec.start()}catch(_){rec=null}};
  ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}
const formulaBlock=(label,code,extra='')=>`<div class="al-ai-label"><span>${label}</span>${extra}</div><pre class="al-ai-code">${code}</pre>`;
function drawExplain(){stopTimers();pop.classList.remove('is-waiting');pop.style.minHeight='';const area=$('#expression-editor'),expr=area?area.value:'',c=check(expr);
  let body='';if(!c.tree)body=`<p class="wf-field-error" role="alert">${esc(c.err)}</p>`;
  else{const s=steps(c.tree),warn=c.err||(!refs(c.tree).length?L('This formula uses no inputs, so it always gives the same result.','這個公式沒有用到任何輸入，結果永遠一樣。','这个公式没有用到任何输入，结果永远一样。'):'');
    body=`<ol class="al-ai-steps">${s.map(x=>`<li class="al-ai-pending">${x}</li>`).join('')}</ol>${warn?`<div class="notice warning al-ai-warn al-ai-pending" role="status">${icon('info',17)}<div>${esc(warn)}</div></div>`:''}`}
  pop.innerHTML=`${head(L('Explain this formula','說明這個公式','说明这个公式'))}<div class="al-ai-result">${formulaBlock(L('Formula','公式','公式'),esc(expr),c.tree?`<span class="al-ai-status" role="status"><span class="al-ai-star">${SPARK}</span>${L('Reading formula…','正在讀公式…','正在读公式…')}</span>`:'')}</div>${body}${readOnly()?'':`<button type="button" class="go-link al-ai-change" data-ai-change>${L('Change this formula','修改這個公式','修改这个公式')}${icon('arrow',16)}</button>`}`;
  bindClose();pop.querySelector('[data-ai-change]')?.addEventListener('click',()=>drawWrite({}));pop.querySelector('[data-ai-close]').focus();
  /* the steps come in one by one, then the warning; their space is kept from the start, so the popover does not grow */
  const items=[...pop.querySelectorAll('.al-ai-steps li,.al-ai-warn')],status=pop.querySelector('.al-ai-status');if(!items.length)return;
  const show=el=>{el.classList.remove('al-ai-pending');if(!calm())el.classList.add('al-ai-rise')};
  if(calm()){items.forEach(show);status?.remove();return}
  items.forEach((el,i)=>later(()=>{show(el);if(i===items.length-1)status?.remove()},500+i*350))}
/* waiting for AI: the sentence as the title, the formula's place in grey, Stop goes back to the sentence */
function drawWriting(d){stopTimers();
  /* same height as the result it turns into: draw the result once to measure it */
  drawResult(d);const h=pop.offsetHeight;pop.classList.add('is-waiting');pop.style.minHeight=h+'px';
  pop.innerHTML=`${head(esc(d.text))}<div class="al-ai-result">${formulaBlock(`<span class="al-ai-status" role="status"><span class="al-ai-star">${SPARK}</span><span data-ai-step>${L('Writing formula…','正在寫公式…','正在写公式…')}</span></span>`,'','').replace('<pre class="al-ai-code"></pre>','<div class="al-ai-code al-ai-wait" aria-hidden="true"><i></i><i></i></div>')}<p class="al-ai-uses al-ai-wait-line" aria-hidden="true"><i></i></p></div>
    <div class="al-ai-acts"><button type="button" class="btn" data-ai-stop>${L('Stop','停止','停止')}</button></div>`;
  bindClose();const stop=pop.querySelector('[data-ai-stop]');stop.onclick=()=>drawWrite({text:d.text});stop.focus();
  later(()=>{const st=pop&&pop.querySelector('[data-ai-step]');if(st)st.textContent=L('Checking units…','正在檢查單位…','正在检查单位…')},1000);
  later(()=>drawResult({...d,fresh:true}),1800)}
function drawResult(d){stopTimers();pop.classList.remove('is-waiting');pop.style.minHeight='';const c=check(d.next),used=c.tree?refs(c.tree):[],before=(()=>{try{return refs(parseExpression(d.cur))}catch(_){return []}})();
  pop.innerHTML=`${head(esc(d.text))}<div class="al-ai-result${d.fresh&&!calm()?' al-ai-rise':''}">${formulaBlock(L('Suggested formula','建議的公式','建议的公式'),diff(d.cur,d.next),c.err?'':`<span class="syntax-ok">✓ ${L('Valid','語法正確','语法正确')}</span>`)}
    ${c.err?`<p class="wf-field-error" id="al-ai-err">${esc(c.err)}</p>`:''}
    ${used.length?`<p class="al-ai-uses">${L('Uses: ','使用：','使用：')}${used.map(r=>before.includes(r)?esc(capName(r)):`<strong>${esc(capName(r))}</strong>`).join(' · ')}</p>`:''}</div>
    <div class="al-ai-acts"><button type="button" class="go-link al-ai-edit" data-ai-edit>${L('Edit request','修改需求','修改需求')}</button><button type="button" class="btn" data-ai-keep>${L('Keep current','保留原本的','保留原本的')}</button><button type="button" class="btn primary" data-ai-replace>${L('Replace formula','取代公式','取代公式')}</button></div>`;
  bindClose();pop.querySelector('[data-ai-keep]').onclick=()=>close(true);
  pop.querySelector('[data-ai-edit]').onclick=()=>drawWrite({text:d.text});
  /* the main button is never disabled: with a problem it marks the formula and says what is wrong */
  pop.querySelector('[data-ai-replace]').onclick=()=>{if(c.err){const code=pop.querySelector('pre.al-ai-code'),e=pop.querySelector('#al-ai-err');code.classList.add('is-invalid');if(e){e.setAttribute('role','alert');e.textContent=e.textContent}pop.querySelector('[data-ai-edit]').focus();return}
    const old=d.cur;kept=null;set(d.next);close(true);
    DcfToast.show($('#toast'),L('Formula replaced','已取代公式','已取代公式'),{label:L('Undo','復原','复原'),go:()=>{set(old);DcfToast.show($('#toast'),L('Change undone','已復原','已复原'))}})};
  pop.querySelector(c.err?'[data-ai-edit]':'[data-ai-replace]').focus()}
function set(v){const a=$('#expression-editor');if(!a)return;a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}))}

/* the round AI button sits in the formula box's bottom-right corner; the arrow inside the popover is the one that sends */
function addButton(){const w=document.querySelector('.al-formula');if(!w||w.querySelector('.al-ai-btn'))return;
  btn=document.createElement('button');btn.type='button';btn.className='al-ai-btn';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-label',readOnly()?L('Explain this formula with AI','用 AI 說明這個公式','用 AI 说明这个公式'):L('Write or explain the formula with AI','用 AI 寫或說明公式','用 AI 写或说明公式'));btn.innerHTML=SPARK;
  btn.onclick=()=>pop?close(true):open(readOnly()?'explain':'write');w.append(btn);w.classList.add('has-ai')}
const baseBind=bindAlgorithm;bindAlgorithm=function(){const r=baseBind.apply(this,arguments);pop=null;addButton();return r};
addEventListener('scroll',()=>pop&&place(),true);addEventListener('resize',()=>pop&&place());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){e.stopPropagation();close(true)}},true);
document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!(btn&&btn.contains(e.target)))close()});
})();
