/* (2026-12-29) Demo data for the Audit Center, for both versions. The four empty values behind its critical issues are saved as
   filled once someone tries the page, and then there is nothing left to try. So when none of the four is open any more, the next
   time the page is opened they are empty again. A run that is half done is left as it is.
   ?restart=1 brings all four back at any time.
   Runs before every other script: both apps read the same stored data after this. */
(()=>{
  const CELLS=[['AUD-001','FR-001','XS','Stack'],['AUD-006','FR-001','XS','Reach'],['AUD-007','FR-002','XL','Head Tube Angle'],['AUD-009','FR-004','S','Stack']];
  const DB='fitting-workspace-preview-v1',ISSUES='fitting-audit-lab-v1',Q=new URLSearchParams(location.search),all=Q.has('restart');
  try{
    const db=JSON.parse(localStorage.getItem(DB)),issues=JSON.parse(localStorage.getItem(ISSUES));
    /* first visit: the demo data is made with the four values empty */
    if(!db||!Array.isArray(db.frames)||!Array.isArray(issues))return;
    const list=CELLS.map(([issue,id,size,name])=>{const f=db.frames.find(x=>x.id===id),g=f&&(f.bikeGeometry||[]).find(x=>x.size===size);
      return g&&{x:issues.find(i=>i.id===issue),f,v:(g.fields||[]).find(v=>v.name===name)}}).filter(Boolean);
    const open=c=>c.x&&c.x.status==='open'&&c.f.appVisibility!=='hidden'&&!String(c.v?.value??'').trim();
    if(!list.length||!all&&list.some(open))return;
    for(const {x,f,v} of list){if(v)v.value='';f.appVisibility='visible';if(x){x.status='open';delete x.auto;delete x.closedAt}}
    localStorage.setItem(DB,JSON.stringify(db));localStorage.setItem(ISSUES,JSON.stringify(issues));
  }catch(e){console.warn('demo reset',e)}
  /* version B takes the parameter off itself, after it has emptied the other values filled in there */
  if(all&&Q.get('audit')!=='b'){Q.delete('restart');history.replaceState(history.state,'',location.pathname+(String(Q)?'?'+Q:'')+location.hash)}
})();
