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
let position=endIndex,playing=false,rate=8,deadline=0,steps=[],highlight=new Set();
// A continuous clock compresses quiet decades while keeping recent dates distinct.
// Equal dates enter together. The range still maps to the original archive stops.
let cinema=false,filmTime=0,filmStamp=0,filmFade=1;
function filmDate(date){
  const start=Number(date.slice(0,4));
  const fraction=(Date.parse(date)-Date.UTC(start,0))/(Date.UTC(start+1,0)-Date.UTC(start,0));
  const year=start+fraction;
  return (Math.min(year,2010)-firstYear)*.2+
    Math.max(0,Math.min(year,2020)-2010)*.62+Math.max(0,year-2020)*2.3;
}
const timings=stops.map(s=>filmDate(s.date));
function advanceFilm(now){
  const start=steps[0],finish=timings[endIndex]+3;
  filmTime+=Math.min(.1,(now-filmStamp)/1000)*rate;
  filmStamp=now;
  if(filmTime>=finish)filmTime=timings[start];
  filmFade=reduce.matches?1:smooth((finish-filmTime)/1.6);
  let index=position;
  if(index===endIndex||timings[index]>filmTime)index=start;
  while(index<endIndex-1&&timings[index+1]<=filmTime)index++;
  if(index!==position)seek(index);
  const next=timings[index+1],span=next-timings[index];
  const cursor=index+(span>0?clamp((filmTime-timings[index])/span):0);
  $('#timeRange').value=cursor;
  $('#evolution').style.setProperty('--played',cursor/endIndex*100+'%');
}
function stopHistory(){
  $('#graph').classList.remove('filming');
  cinema=false;filmFade=1;
  $('#film').setAttribute('aria-pressed','false');
  $('#timeRange').value=position;
  $('#evolution').style.setProperty('--played',position/endIndex*100+'%');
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
  if(cinema){advanceFilm(now);return;}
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
// Crossfade only the changed text. The live value updates immediately.
function playbackText(el,value){
  const old=el.lastChild?.textContent;
  if(old===value)return;
  el.textContent=value;
  if(!playing||reduce.matches||!old||!el.offsetWidth)return;
  const duration=cinema?Math.min(210,760/rate):Math.min(240,600/rate);
  const outgoing=document.createElement('span');
  outgoing.ariaHidden='true';
  outgoing.textContent=old;
  outgoing.className='outgoing';
  const current=document.createElement('span');
  current.textContent=value;
  el.replaceChildren(outgoing,current);
  const options={duration,easing:'ease-out'};
  outgoing.animate({opacity:[1,0]},options).onfinish=()=>outgoing.remove();
  current.animate({opacity:[0,1]},options);
}
function seek(index){
  position=index;
  if(index===endIndex)stopHistory();
  const {date}=stops[index];
  const current=steps.findLast(i=>i<=index);
  const id=stops[current]?.id;
  const isCurrent=id&&date===when(id)&&index!==endIndex;
  highlight=new Set(isCurrent&&!cinema?[id,...(records[id].involves||[]),...(records[id].documents||[])]:[]);
  const range=$('#timeRange');
  range.value=index;
  range.setAttribute('aria-valuetext',date+(isCurrent?' · '+title(id):''));
  $('#evolution').style.setProperty('--played',index/endIndex*100+'%');
  playbackText($('#asOf'),date.slice(0,4));
  playbackText($('#filmYear span'),date.slice(0,4));
  $('#asOf').title='Through '+date+' · '+$('#dateHelp').textContent;
  const b=$('#milestone');
  b.disabled=!id;
  const prefix=isCurrent?'':'Latest · ';
  playbackText(b.querySelector('span'),id?prefix+friendlyDate(id)+' · '+title(id):'No milestones yet');
  b.title=id?b.querySelector('span').lastChild.textContent:'';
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
  range.step='any';
  range.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    jump(clamp(position+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1),0,endIndex));
  };
  $('#film').onclick=()=>{
    if(cinema){stopHistory();return;}
    if(!steps.length)return;
    const start=position===endIndex||position<steps[0]?steps[0]:position;
    playHistory();
    cinema=true;filmTime=timings[start];filmStamp=performance.now();
    $('#film').setAttribute('aria-pressed','true');
    $('#graph').classList.add('filming');
    highlight.clear();
  };
  range.title=$('#dateHelp').textContent;
  range.onpointerdown=stopHistory;
  range.oninput=()=>jump(Math.round(Number(range.value)));
  $('#years').innerHTML=[1966,1990,2010,2020,2023,2024,2025,2026].map(y=>{
    const i=stops.findIndex(s=>s.date.startsWith(y));
    return i<0?'':'<span style="left:'+100*i/endIndex+'%">'+y+'</span>';
  }).join('');
  $('#timePlay').onclick=()=>playing?stopHistory():playHistory();
  $('#speed').onclick=()=>{
    rate=rate===8?.5:rate*2;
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
