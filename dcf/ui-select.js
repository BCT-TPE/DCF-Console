/* 2026-11-27 Custom dropdown for every <select> (Service Management Dropdown spec).
   The native <select> stays in the DOM (hidden, under the button) so forms, required checks and existing change handlers keep working.
   Menu opens in a fixed layer on <body>, flips up when there is no room below, follows the button on scroll.
   Keyboard: ↑ ↓ Home End move, Enter / Space choose, Esc / Tab close. Search row appears when there are more than 8 options. */
(()=>{
const chevron='<svg class="ui-select-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
const check='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
let open=null,uid=0;

function label(select){const o=select.options[select.selectedIndex];return o?o.textContent:''}
function sync(wrap){const select=wrap.querySelector('select'),button=wrap.querySelector('.ui-select');button.querySelector('.ui-select-text').textContent=label(select);button.disabled=select.disabled;button.classList.toggle('placeholder',!select.value)}

function enhance(select){
  if(select.dataset.uiSelect||select.multiple||select.size>1)return;
  select.dataset.uiSelect='1';
  const wrap=document.createElement('span');
  wrap.className='ui-select-wrap '+select.className;
  if(select.getAttribute('style'))wrap.setAttribute('style',select.getAttribute('style'));
  const button=document.createElement('button');
  button.type='button';button.className='ui-select';
  button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
  const lab=select.labels?.[0],name=select.getAttribute('aria-label')||(lab?[...lab.childNodes].filter(n=>n!==select&&!(n.nodeType===1&&n.querySelector?.('select'))&&n.nodeName!=='SELECT').map(n=>n.textContent).join('').replace('*','').trim():'');
  if(name)button.setAttribute('aria-label',name);
  button.innerHTML='<span class="ui-select-text"></span>'+chevron;
  select.parentNode.insertBefore(wrap,select);
  wrap.append(select,button);
  select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  if(select.id){const l=document.querySelector(`label[for="${CSS.escape(select.id)}"]`);if(l)l.addEventListener('click',e=>{e.preventDefault();button.focus()})}
  sync(wrap);
  select.addEventListener('change',()=>sync(wrap));
  select.addEventListener('invalid',()=>{button.classList.add('invalid');button.focus()});
  button.addEventListener('click',()=>open&&open.wrap===wrap?close(true):show(wrap));
  button.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();if(!open)show(wrap)}});
}

function show(wrap){
  close(false);
  const select=wrap.querySelector('select'),button=wrap.querySelector('.ui-select');
  const items=[...select.options].map((o,i)=>({i,text:o.textContent,disabled:o.disabled,selected:i===select.selectedIndex}));
  const menu=document.createElement('div');
  menu.className='ui-select-menu';menu.id='ui-select-menu-'+(++uid);
  menu.innerHTML=(items.length>8?'<div class="ui-select-search"><input type="text" placeholder="搜尋" aria-label="搜尋選項"></div>':'')+'<ul role="listbox"></ul>';
  document.body.append(menu);
  button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',menu.id);button.classList.remove('invalid');
  open={wrap,menu,items,active:Math.max(0,select.selectedIndex),query:'',mouse:false};
  renderList();place();
  const search=menu.querySelector('input');
  const sel=menu.querySelector('[aria-selected="true"]'),ul=menu.querySelector('ul');if(sel)ul.scrollTop=sel.offsetTop-ul.offsetTop-(ul.clientHeight-sel.offsetHeight)/2;
  if(search){search.focus();search.addEventListener('input',()=>{open.query=search.value.trim().toLowerCase();open.active=visible()[0]?.i??-1;renderList()});search.addEventListener('keydown',keys)}
  else{menu.tabIndex=-1;menu.focus({preventScroll:true});menu.addEventListener('keydown',keys)}
  menu.addEventListener('mousemove',e=>{const li=e.target.closest('li[data-i]');if(!li)return;open.mouse=true;menu.querySelectorAll('li.kbd').forEach(x=>x.classList.remove('kbd'))});
  menu.addEventListener('mousedown',e=>e.preventDefault());
  menu.addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li&&!li.classList.contains('disabled'))choose(+li.dataset.i)});
}
function visible(){return open.items.filter(x=>!open.query||x.text.toLowerCase().includes(open.query))}
function renderList(){
  const list=visible(),ul=open.menu.querySelector('ul');
  ul.innerHTML=list.length?list.map(x=>`<li role="option" data-i="${x.i}" aria-selected="${x.selected}" class="${x.disabled?'disabled':''} ${x.i===open.active&&!open.mouse?'kbd':''}" ${x.disabled?'aria-disabled="true"':''}><span></span>${x.selected?check:''}</li>`).join(''):'<li class="ui-select-empty">沒有符合的選項</li>';
  list.forEach(x=>{ul.querySelector(`li[data-i="${x.i}"] span`).textContent=x.text});
}
function place(){
  if(!open)return;
  const r=open.wrap.querySelector('.ui-select').getBoundingClientRect(),m=open.menu;
  m.style.minWidth=r.width+'px';m.style.left=Math.min(r.left,innerWidth-m.offsetWidth-8)+'px';
  const below=innerHeight-r.bottom-8,above=r.top-8,h=m.offsetHeight;
  if(h>below&&above>below){m.style.top='';m.style.bottom=(innerHeight-r.top+4)+'px';m.classList.add('up')}
  else{m.style.bottom='';m.style.top=(r.bottom+4)+'px';m.classList.remove('up')}
  if(r.bottom<0||r.top>innerHeight)close(false);
}
function keys(e){
  const list=visible().filter(x=>!x.disabled),pos=list.findIndex(x=>x.i===open.active);
  const move=to=>{if(!list.length)return;open.mouse=false;open.active=list[Math.max(0,Math.min(list.length-1,to))].i;renderList();open.menu.querySelector('li.kbd')?.scrollIntoView({block:'nearest'})};
  if(e.key==='ArrowDown'){e.preventDefault();move(pos+1)}
  else if(e.key==='ArrowUp'){e.preventDefault();move(pos-1)}
  else if(e.key==='Home'){e.preventDefault();move(0)}
  else if(e.key==='End'){e.preventDefault();move(list.length-1)}
  else if(e.key==='Enter'||(e.key===' '&&e.target.tagName!=='INPUT')){e.preventDefault();if(open.active>=0)choose(open.active)}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
  else if(e.key==='Tab')close(false);
}
function choose(i){
  const select=open.wrap.querySelector('select'),changed=select.selectedIndex!==i;
  select.selectedIndex=i;
  close(true);
  if(changed){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))}
}
function close(refocus){
  if(!open)return;
  const {wrap,menu}=open,button=wrap.querySelector('.ui-select');
  menu.remove();open=null;
  if(button.isConnected){button.setAttribute('aria-expanded','false');sync(wrap);if(refocus)button.focus()}
}

document.addEventListener('mousedown',e=>{if(open&&!open.menu.contains(e.target)&&!open.wrap.contains(e.target))close(false)},true);
addEventListener('scroll',place,true);addEventListener('resize',place);
const run=()=>document.querySelectorAll('select:not([data-ui-select])').forEach(enhance);
new MutationObserver(()=>{run();if(open&&!open.wrap.isConnected)close(false)}).observe(document.body,{childList:true,subtree:true});
run();
})();
