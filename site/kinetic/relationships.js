// A dated projection of the catalog. An event can support several connections,
// but the event and its source stay available as evidence, never as endpoints.
const entityIds=ids.filter(id=>['Agent','Model','Party','Paper','Benchmark'].includes(type(id))&&id!=='editor');
const entities=new Set(entityIds);
const eventVerbs={Release:'released',Preview:'previewed',Announcement:'announced',
  Retirement:'retired',Notice:'issued notice for',Report:'reported on'};
function projectRelationships(){
  const result=[];
  function add(from,to,verb,record){
    if(!entities.has(from)||!entities.has(to)||from===to)return;
    const date=when(record);
    result.push({from,to,verb,record,date});
  }
  for(const id of ids){
    const r=records[id];
    if(type(id)==='Paper'){
      for(const target of r.documents||[])add(id,target,'documents',id);
      for(const org of r.organization||[])add(id,org,'lists organization',id);
    }
    if(type(id)!=='Event')continue;
    const products=(r.involves||[]).filter(k=>['Agent','Model'].includes(type(k)));
    // A co-mention does not establish who released or retired each product.
    for(const org of r.organization||[]){
      for(const product of products){
        const verb=products.length===1&&r.organization.length===1&&
          !(product==='warp'&&title(id).includes('Oz'))?eventVerbs[kind(id)]:null;
        add(org,product,verb||('linked via '+kind(id).toLowerCase()),id);
      }
      for(const benchmark of r.mentionsBenchmark||[])add(org,benchmark,'mentioned',id);
    }
  }
  return result.sort((a,b)=>a.date.localeCompare(b.date)||a.record.localeCompare(b.record));
}
const entityEdges=projectRelationships();
function activityAt(date,edges){
  const counts=new Map();
  function yearAgo(years){
    const d=new Date(date);
    d.setUTCFullYear(d.getUTCFullYear()-years);
    return d.toISOString().slice(0,10);
  }
  const recent=yearAgo(1),prior=yearAgo(2);
  for(const edge of edges){
    if(edge.date<=prior||edge.date>date||isExit(edge.record))continue;
    for(const id of [edge.from,edge.to]){
      if(!['Agent','Model'].includes(type(id)))continue;
      if(!counts.has(id))counts.set(id,{now:0,before:0});
      counts.get(id)[edge.date>recent?'now':'before']++;
    }
  }
  return counts;
}

// A node opens a dated fan of its links. Each verb opens the supporting
// record, while the endpoint button follows the relationship.
function showConnections(id){
  const root=$('#connections');
  root.hidden=true;
  root.replaceChildren();
  if(!id||life)return;
  const evidence=!entities.has(id);
  const rows=currentEdges.filter(e=>evidence?e.record===id:e.from===id||e.to===id);
  if(!rows.length)return;
  const hub=evidence?rows[0].from:id;
  const incoming=rows.filter(e=>e.to===hub),outgoing=rows.filter(e=>e.from===hub);
  let selected=incoming.length&&!outgoing.length?'in':outgoing.length&&!incoming.length?'out':'both';
  let page=0;
  root.hidden=false;
  root.innerHTML='<div class="edge-tabs"></div><div class="fan"></div><div class="edge-pages"><button aria-label="Earlier links">←</button><span></span><button aria-label="Later links">→</button></div>';
  const tabs=root.querySelector('.edge-tabs'),fan=root.querySelector('.fan');
  const [prev,next]=root.querySelectorAll('.edge-pages button');
  const groups={both:rows,in:incoming,out:outgoing};
  const labels={both:'All',in:'Incoming',out:'Outgoing'};
  for(const [key,list] of Object.entries(groups)){
    const button=document.createElement('button');
    button.textContent=labels[key]+' '+list.length;
    button.disabled=!list.length;
    button.onclick=()=>{selected=key;page=0;render();};
    tabs.append(button);
  }
  function render(){
    const list=groups[selected];
    const limit=Math.max(1,Math.min(8,Math.floor(fan.clientHeight/(mobile?54:78))));
    page=Math.min(page,Math.floor((list.length-1)/limit));
    const start=page*limit,slice=list.slice(start,start+limit);
    [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(groups)[i]===selected));
    prev.disabled=!page;next.disabled=start+limit>=list.length;
    root.querySelector('.edge-pages span').textContent=(start+1)+'–'+(start+slice.length)+' of '+list.length+' · Oldest first';
    const mark=entityMarks[hub];
    fan.innerHTML='<button class="hub"><span></span></button><svg class="branches" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>';
    const center=fan.querySelector('.hub');
    center.querySelector('span').textContent=byId[hub].text;
    if(mark)center.insertAdjacentHTML('afterbegin','<img alt="" src="marks/'+mark+'">');
    else center.insertAdjacentHTML('afterbegin','<i class="'+type(hub)+'" style="background:'+byId[hub].color+'"></i>');
    if(evidence)center.dataset.id=hub;
    else {center.onclick=dismiss;center.title='Return to graph';}
    const svg=fan.querySelector('svg');
    slice.forEach((edge,i)=>{
      const inbound=edge.to===hub,other=inbound?edge.from:edge.to;
      const y=50+(i-(slice.length-1)/2)*100/Math.max(slice.length,Math.min(4,limit));
      const tone=isExit(edge.record)?palette.Exit:byId[other].color;
      svg.insertAdjacentHTML('beforeend','<path vector-effect="non-scaling-stroke" stroke="'+tone+'" d="M 0 50 C 25 50 16 '+y+' 55 '+y+' L 100 '+y+'"/>');
      const row=document.createElement('div');
      row.className='edge-row';row.style.top=y+'%';row.style.setProperty('--edge',tone);
      const verb=document.createElement('button'),endpoint=document.createElement('button');
      verb.className='edge-verb';verb.dataset.id=edge.record;
      verb.textContent=(inbound?'← ':'')+edge.verb+(inbound?'':' →');
      verb.title=title(edge.record);
      const date=document.createElement('small');
      date.textContent=when(edge.record)||edge.date;
      verb.prepend(date);
      verb.setAttribute('aria-label',title(edge.from)+' '+edge.verb+' '+title(edge.to)+' · '+date.textContent+' · View evidence');
      endpoint.className='endpoint';endpoint.dataset.id=other;
      endpoint.textContent=byId[other].text;endpoint.title=title(other);
      if(entityMarks[other])endpoint.insertAdjacentHTML('afterbegin','<img alt="" src="marks/'+entityMarks[other]+'">');
      else endpoint.insertAdjacentHTML('afterbegin','<i class="'+type(other)+'"></i>');
      row.append(verb,endpoint);fan.append(row);
    });
  }
  prev.onclick=()=>{page--;render();};
  next.onclick=()=>{page++;render();};
  render();
}
