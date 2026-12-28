// Keep the precision of each date. A year or month sorts before its finer entries.
// Only dated events and papers introduce their participants. A shared organization
// or topic cannot propagate its first date to every connected event.
function firstAppearances(){
  const dates=Object.fromEntries(ids.map(id=>[id,when(id)]));
  const datedEvents=new Set(collection);
  const earliest=list=>list.map(id=>dates[id]).filter(Boolean).sort()[0];
  for(const id of ids){
    if(!dates[id])dates[id]=earliest(relations[id].filter(e=>
      datedEvents.has(e.id)||(!e.incoming&&e.key==='source')).map(e=>e.id));
  }
  // The remaining metadata describes the Vend phases and Codex launch.
  for(const group of [['Claim'],['Topic','Party','Model']]){
    for(const id of ids)if(!dates[id]&&group.includes(type(id))){
      dates[id]=earliest(relations[id].map(e=>e.id));
    }
  }
  return dates;
}
const firstSeen=firstAppearances();
const todayKey=new Date().toLocaleDateString('sv-SE');
const firstYear=Number(when(collection[0]).slice(0,4));
function makeStops(end){
  const stops=collection.filter(id=>when(id)<=end).map(id=>({date:when(id),id}));
  const dated=new Set(stops.map(s=>s.date));
  for(const date of new Set(Object.values(firstSeen))){
    if(date&&date<=end&&!dated.has(date))stops.push({date});
  }
  const years=new Set(stops.map(s=>s.date.slice(0,4)));
  for(let y=firstYear;y<Number(end.slice(0,4));y++){
    if(!years.has(String(y)))stops.push({date:String(y)});
  }
  stops.sort((a,b)=>a.date.localeCompare(b.date));
  stops.push({date:end});
  return stops;
}
const stops=makeStops(todayKey),endIndex=stops.length-1;
let position=endIndex,playing=false,rate=1,deadline=0,steps=[],highlight=new Set();
function stopHistory(){
  playing=false;
  $('#timePlay').innerHTML=icon('play');
  $('#timePlay').setAttribute('aria-label',position===endIndex?'Replay from first milestone':'Play history');
}
function playHistory(){
  if(!steps.length)return;
  if(position===endIndex||position<steps[0])seek(steps[0]);
  playing=true;
  deadline=performance.now()+1450/rate;
  $('#timePlay').innerHTML=icon('pause');
  $('#timePlay').setAttribute('aria-label','Pause history');
}
function advanceHistory(now){
  if(!playing)return;
  if(chapter!==2||active||searchBox.open||$('#lesson').open){stopHistory();return;}
  if(now<deadline)return;
  seek(steps.find(i=>i>position)??endIndex);
  deadline=now+(stops[position].date<'2016'?1600:1000)/rate;
}
function atDate(date,id){
  const exact=id?stops.findIndex(s=>s.id===id):-1;
  return exact>=0?exact:Math.max(0,stops.findLastIndex(s=>s.date<=date));
}
function jump(index){
  stopHistory();
  seek(index);
}
function seek(index){
  position=index;
  if(index===endIndex)stopHistory();
  const {date}=stops[index];
  const current=steps.findLast(i=>i<=index);
  const id=stops[current]?.id;
  const isCurrent=id&&date===when(id)&&index!==endIndex;
  highlight=new Set(isCurrent?[id,...(records[id].involves||[]),...(records[id].documents||[])]:[]);
  const range=$('#timeRange');
  range.value=index;
  range.setAttribute('aria-valuetext',date+(isCurrent?' · '+title(id):''));
  $('#evolution').style.setProperty('--played',index/endIndex*100+'%');
  $('#asOf').textContent=date.slice(0,4);
  $('#asOf').title='Through '+date+' · '+$('#dateHelp').textContent;
  const b=$('#milestone');
  b.disabled=!id;
  const prefix=isCurrent?'':'Latest · ';
  b.querySelector('span').textContent=id?prefix+friendlyDate(id)+' · '+title(id):'No milestones yet';
  b.title=id?b.textContent:'';
  b.onclick=id?()=>read(id):null;
  $('#prevEvent').disabled=!steps.some(i=>i<index);
  $('#nextEvent').disabled=index===endIndex;
  $('#today').setAttribute('aria-pressed',index===endIndex);
  if(!playing)$('#timePlay').setAttribute('aria-label',index===endIndex?'Replay from first milestone':'Play history');
  updateSnapshot(date);
}
function refreshScale(){
  steps=stops.flatMap((s,i)=>s.id&&byId[s.id].inLens?[i]:[]);
  $('#ticks').innerHTML=steps.map(i=>{
    const id=stops[i].id;
    return '<i style="left:'+100*i/endIndex+'%;height:'+Math.min(21,5+relations[id].length*2)+'px;background:'+byId[id].color+'"></i>';
  }).join('');
  seek(position);
}
function setupEvolution(){
  const range=$('#timeRange');
  range.max=endIndex;
  range.title=$('#dateHelp').textContent;
  range.onpointerdown=stopHistory;
  range.oninput=()=>jump(Number(range.value));
  $('#years').innerHTML=[1966,1990,2010,2020,2023,2024,2025,2026].map(y=>{
    const i=stops.findIndex(s=>s.date.startsWith(y));
    return i<0?'':'<span style="left:'+100*i/endIndex+'%">'+y+'</span>';
  }).join('');
  $('#timePlay').onclick=()=>playing?stopHistory():playHistory();
  $('#speed').onclick=()=>{
    rate=rate===4?.5:rate*2;
    $('#speed').textContent=rate+'×';
    if(playing)deadline=performance.now()+1000/rate;
  };
  $('#today').onclick=()=>jump(endIndex);
  $('#prevEvent').onclick=()=>jump(steps.findLast(i=>i<position)??0);
  $('#nextEvent').onclick=()=>jump(steps.find(i=>i>position)??endIndex);
  $('#firstMatch').onclick=()=>jump(steps[0]);
  $('#watch').onclick=()=>{
    const first=$('#dates button')?.dataset.id;
    menu(false);dismiss();
    window.scrollTo({top:2*scrollSpan,behavior:'instant'});
    progress=2;
    const key=$('#periodType').value;
    setLens(key==='GPT-4 lifecycle'?key:'All records');
    jump(key==='Highlights'||!first?0:atDate(when(first),first));
    playHistory();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHistory();});
  stopHistory();
}
