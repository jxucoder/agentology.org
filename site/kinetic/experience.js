'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icon=(name,css='')=>`<svg class="${css}"><use href="#${name}"/></svg>`;
const field=$('#field'),edges=$('#edges'),ctx=edges.getContext('2d');
const stage=$('#stage'),searchBox=$('#searchBox'),panel=$('#record');
const sections=$$('main section'), compact=matchMedia('(max-width:740px), (max-aspect-ratio:4/5)');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const particles=createField(field,compact.matches);
let graphTop,graphBottom,w,h,dpr,mobile,radius,center,scrollSpan,progress=0,chapter=0;
let active=null,hover=null,form=0,paused=reduce.matches,drag=null;
let t=0,previous=0,stack=[],filter='',lastFocus;
const mouse={x:-9999,y:-9999,nx:0,ny:0,power:0,inside:false};
const selectTimeline=setupTimeline();
setupEvolution();
setupNetwork();
$('#learn').onclick=()=>lesson();
$('#lessonLink').onclick=()=>lesson();
$('#lesson .dismiss').onclick=()=>$('#lesson').close();
$('#lesson').onclick=e=>{if(e.target===$('#lesson'))$('#lesson').close();};
function resize(){
  layoutChanged=true;
  w=stage.clientWidth;h=stage.clientHeight;mobile=compact.matches&&h>540;
  if(active)showConnections(active);
  graphTop=mobile?(h>640?181:141):h<541?88:Math.max(154,h*.11+78);
  graphBottom=$('#evolution').offsetTop-(h<=540?10:53);
  scrollSpan=$('.scrollTrack>div').offsetHeight;
  dpr=min(window.devicePixelRatio||1,2);
  for(const c of [field,edges]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  center={x:w*.733,y:h*.478};
  radius=min(w*.248,h*.407);
  if(mobile){
    const top=$('.introText').offsetTop+$('.introText').offsetHeight;
    const bottom=$('.formSwitch').offsetTop;
    center={x:w*.5,y:(top+bottom)*.5};
    radius=min(w*.424,(bottom-top)*.519);
  }
}
function updateUI(){
  chapter=Math.round(progress);
  const opacity=[1-smooth(progress*1.7),1-smooth(abs(progress-1)*1.85),smooth((progress-1.4)/.6)];
  sections.forEach((s,i)=>{
    s.style.opacity=opacity[i];
    s.inert=opacity[i]<.05;

  });
  $('.introText').style.transform=`translateY(${mobile?0:-50}%) translateY(${-min(1,progress)*h*.16}px)`;
  $('#timeline').style.transform=`translateY(${(1-progress)*h*.12}px)`;
  $$('nav button').forEach((button,i)=>button.setAttribute('aria-current',i===chapter));
  $('#progress b').textContent='0'+(chapter+1);
  $('#line div').style.width=(progress+1)*100/3+'%';
  $('#hint span').textContent=['Scroll to explore','Scroll to graph','Back to top'][chapter];
  $('#hint svg').style.transform=chapter===2?'rotate(-90deg)':'rotate(90deg)';
  stage.classList.toggle('atGraph',chapter===2);
  field.classList.toggle('grab',chapter===2);
  if(chapter!==2){hover=null;field.classList.remove('picking');}
}
let uiProgress=-1,wasActive=false;
function frame(now){
  const dt=min(.05,(now-previous)*.001);previous=now;
  if(!paused)t+=dt;
  const dest=clamp(window.scrollY/scrollSpan,0,2);
  progress=reduce.matches?dest:mix(progress,dest,1-Math.exp(-dt*12));
  if(abs(progress-dest)<.001)progress=dest;
  if(progress!==uiProgress){updateUI();uiProgress=progress;}
  mouse.power=mix(mouse.power,(mouse.inside&&!paused)?1:0,dt*7);
  mouse.nx=mix(mouse.nx,mouse.inside&&!paused?clamp((mouse.x-center.x)/radius,-1,1):0,dt*5);
  mouse.ny=mix(mouse.ny,mouse.inside&&!paused?clamp((mouse.y-center.y)/radius,-1,1):0,dt*5);
  advanceHistory(now);
  if(progress>1)project(dt);
  if(wasActive!==Boolean(active)){
    wasActive=Boolean(active);
    stage.classList.toggle('reading',wasActive);
  }
  particles.paint({w,h,dpr,mobile,t,dt,progress,mouse,center,radius,nodes});
  ctx.clearRect(0,0,w,h);
  if(progress>1.4&&$('#connections').hidden)drawGraph(smooth((progress-1.4)/.6));
  requestAnimationFrame(frame);
}
function formLabel(){
  $('#figure').innerHTML=`<b>Fig. 0${form+1}</b> / ${['Organism','Continuum','Bloom'][form]}`;
  $('#motion').innerHTML=icon(paused?'play':'pause');
  $('#motion').setAttribute('aria-label',paused?'Play motion':'Pause motion');
}
function switchForm(dir){
  form=(form+dir+3)%3;particles.change(form,paused||reduce.matches);formLabel();
}
$('#motion').onclick=()=>{paused=!paused;formLabel();};
$('#previousForm').onclick=()=>switchForm(-1);
$('#nextForm').onclick=()=>switchForm(1);
function menu(show){
  $('nav').classList.toggle('visible',show);
  $('#menu').setAttribute('aria-expanded',show);
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('visible'));
function go(i){
  menu(false);dismiss();
  window.scrollTo({top:i*scrollSpan,behavior:reduce.matches?'instant':'smooth'});
}
$$('[data-to]').forEach(b=>b.onclick=()=>go(+b.dataset.to));
$('#hint').onclick=()=>go((chapter+1)%3);
field.onpointermove=e=>{
  mouse.x=e.clientX;mouse.y=e.clientY;
  mouse.inside=chapter===0&&Math.hypot(mouse.x-center.x,mouse.y-center.y)<radius*1.15;
  field.classList.toggle('form',mouse.inside);
  if(chapter===2&&!drag){
    hover=pickNode(mouse.x,mouse.y);
    field.classList.toggle('picking',Boolean(hover));
  }
  if(drag&&chapter===2){
    layoutChanged=true;hover=null;
    if(drag.pan){panX=drag.panX+e.clientX-drag.x;panY=drag.panY+e.clientY-drag.y;return;}
    yaw=drag.yaw+(e.clientX-drag.x)*.007;
    pitch=clamp(drag.pitch-(e.clientY-drag.y)*.006,-1.4,1.4);
  }
};
field.onpointerdown=e=>{
  menu(false);
  drag={x:e.clientX,y:e.clientY,yaw,pitch,pan:e.shiftKey||magnify>1,panX,panY};
  field.setPointerCapture(e.pointerId);
};
field.onpointerup=e=>{
  if(drag&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6){
    if(chapter===0&&Math.hypot(e.clientX-center.x,e.clientY-center.y)<radius*1.12)switchForm(1);
    else if(chapter===2){
      const selection=pickNode(e.clientX,e.clientY);
      if(selection)read(selection);
      else dismiss();
    }else if(active)dismiss();
  }
  drag=null;
  if(e.pointerType==='touch')mouse.inside=false;
};
field.onpointercancel=()=>drag=null;
field.onpointerleave=()=>{mouse.inside=false;hover=null;field.classList.remove('picking');};
const [plus,minus,reset]=$$('#zoom button');
plus.onclick=()=>magnify=min(magnify*1.4,5);
minus.onclick=()=>{magnify=max(magnify/1.4,.58);if(magnify<=1)panX=panY=0;};
reset.onclick=()=>{dismiss();resetCamera();};
function dismiss(){
  if(!active)return;
  showConnections(null);
  panel.inert=true;stack=[];active=null;hover=null;
  if(lastFocus)lastFocus.focus({preventScroll:true});
}
function row(id,label){
  return `<button class="link" data-id="${id}"><span><small>${label}</small>${title(id)}</span>${icon('arrow')}</button>`;
}
function read(id,back=false){
  stopHistory();
  if(firstSeen[id]>stops[position].date)jump(atDate(firstSeen[id],id));
  if(active&&!back&&active!==id)stack.push(active);
  if(!active)lastFocus=searchBox.open?$('.find'):document.activeElement;
  active=id;hover=null;
  if(searchBox.open)searchBox.close();
  if($('#lesson').open)$('#lesson').close();
  if(!byId[id].show&&!currentEdges.some(e=>e.record===id))setLens('All records');
  showConnections(id);
  $('#history').style.visibility=stack.length?'visible':'hidden';
  const affiliations=paperAffiliations[id];
  const mark=entityMarks[id];
  const r=records[id],fields=['kind','scope','role','granularity','period','occurredOn','publishedOn','publicationYear','credit','operation','mode','predicate','value','status','stance','locator'];
  const data=fields.filter(k=>r[k]).map(k=>`<dt>${human(k)}</dt><dd>${k==='locator'?r[k][0]:human(r[k][0])}</dd>`).join('');
  const linked=relations[id].filter(e=>(e.key!=='source'||e.incoming)&&!(type(id)==='Party'&&type(e.id)==='Source'))
    .sort((a,b)=>(when(a.id)||'z').localeCompare(when(b.id)||'z'));
  const names={involves:'Related event',documents:'Paper',organization:'Organization',mentionsBenchmark:'Benchmark reference'};
  const linkRows=linked.map(e=>{
    const day=friendlyDate(e.id);
    const rel=e.incoming?(e.key==='organization'?'Event':names[e.key]||human(e.key)):human(e.key);
    return row(e.id,[day,day?kind(e.id):type(e.id),day?'':rel].filter(Boolean).join(' · '));
  }).join('');
  const company=type(id)==='Party'&&relations[id].some(e=>isModelEvent(e.id)&&!isExit(e.id));
  const lessonIndex=[['gptFour','omni'],['verifiedB','sweB','paper_swebench'],['claudius','phase1','phase2','sonnet37']].findIndex(set=>set.includes(id));
  const original=sources(id).map(key=>`<a class="link" target="_blank" rel="noopener noreferrer" href="${records[key].url[0]}"><span><small>${sourceLabel(key)}</small>${title(key)}</span>${icon('arrow','out')}</a>`).join('');
  $('#reading').innerHTML=`<div class="eyebrow"><i></i>${type(id)}</div><h2>${mark?'<img class="org-mark" alt="" src="marks/'+mark+'">':''}${title(id)}</h2><p>${blurb(id)}</p>
    ${affiliations?`<div class="affiliations"><h3>University affiliations</h3>
      ${affiliations.schools.map(s=>'<button class="school">'+s+'</button>').join('')}
      <a href="${affiliations.source}" target="_blank" rel="noopener noreferrer">Author list · p. 1 ↗</a></div>`:''}
    <dl>${data}${byId[id].show?'<dt>PageRank</dt><dd>'+(byId[id].rank*visible.length).toFixed(2)+'× the visible average</dd>':''}
    ${byId[id].activity?'<dt>New links</dt><dd>'+byId[id].activity.before+' → '+byId[id].activity.now+' · Previous vs latest 12 months, excluding notices and retirements</dd>':''}</dl>
    ${chapter!==2?`<button class="primary" id="fly">${icon('net')} Locate in graph</button>`:''}
    ${collection.includes(id)?'<button id="snapshot">View graph at '+friendlyDate(id)+' →</button>':''}
    <a class="wiki-link" href="../#record/${id}">Read encyclopedia entry →</a>
    ${company?'<button id="companyView">Browse model releases →</button>':''}
    ${id==='gptFour'?'<button id="lifeView">View the GPT-4 timeline →</button>':''}
    ${lessonIndex<0?'':'<button id="relatedLesson">Mini lesson · '+lessons[lessonIndex].name+' ↗</button>'}
    ${linked.length?'<h3>Linked records · full history</h3>'+linkRows:''}
    ${original?'<h3>Original sources</h3>'+original:''}`;
  if($('#snapshot'))$('#snapshot').onclick=()=>{
    go(2);setLens('All records');jump(atDate(when(id),id));
  };
  if($('#companyView'))$('#companyView').onclick=()=>{
    selectTimeline('Model debuts & updates');$('#company').value=id;$('#company').onchange();go(1);
  };
  if($('#lifeView'))$('#lifeView').onclick=()=>{go(1);selectTimeline('GPT-4 lifecycle');};
  if($('#relatedLesson'))$('#relatedLesson').onclick=()=>lesson(lessonIndex);
  $$('#reading .school').forEach(button=>button.onclick=()=>{
    search();$('#searchBox input').value=button.textContent;category(groups.indexOf('Paper'));
  });
  if($('#fly'))$('#fly').onclick=()=>{
    window.scrollTo({top:2*scrollSpan,behavior:reduce.matches?'instant':'smooth'});
    $('#fly').remove();
  };
  panel.inert=false;$('#reading').scrollTop=0;
  panel.querySelector('.dismiss').focus({preventScroll:true});
}
$('#history').onclick=()=>read(stack.pop(),true);
$('aside .dismiss').onclick=dismiss;
$('dialog .dismiss').onclick=()=>searchBox.close();
searchBox.onclick=e=>{if(e.target===searchBox)searchBox.close();};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-id]');
  if(b)read(b.dataset.id);
});
function results(){
  const phrase=$('#searchBox input').value.trim().toLowerCase();
  const hits=ids.filter(id=>(!filter||filter===type(id))&&
    [title(id),desc(id),type(id),paperAffiliations[id]?.schools,...Object.values(records[id]).flat(),...relations[id].map(e=>title(e.id))].join(' ').toLowerCase().includes(phrase));
  const score=id=>Number(title(id).toLowerCase()===phrase)*10+Number(title(id).toLowerCase().startsWith(phrase))*2+Number(features.includes(id));
  hits.sort((a,b)=>score(b)-score(a)||title(a).localeCompare(title(b)));
  $('#results').innerHTML=hits.map(id=>{
    const schools=paperAffiliations[id]?.schools;
    if(!schools)return row(id,type(id));
    const school=schools.find(s=>s.toLowerCase().includes(phrase))||schools[0];
    return row(id,'Paper · '+school+(schools.length>1?' +'+(schools.length-1):''));
  }).join('')||'<p>No records match this search.</p>';
  $('#results').scrollTop=0;
}
const groups=['',...new Set(['Agent','Model','Benchmark','Paper','Event','Party','Observation',...ids.map(type)])];
$('#categories').innerHTML=groups.map(g=>`<button>${g||'All'}</button>`).join('');
function category(i){
  filter=groups[i];$$('#categories button').forEach((b,j)=>b.classList.toggle('chosen',i===j));results();
}
$$('#categories button').forEach((b,i)=>b.onclick=()=>category(i));
function search(){
  menu(false);$('#searchBox input').value='';category(0);$('#categories').scrollLeft=0;searchBox.showModal();$('#searchBox input').focus();
}
$('.find').onclick=search;
$('#searchBox input').oninput=results;
$('#searchBox input').onkeydown=e=>{
  if(e.isComposing)return;
  const first=$('#results button');
  if(!first)return;
  if(e.key==='Enter'){e.preventDefault();read(first.dataset.id);}
  if(e.key==='ArrowDown'){e.preventDefault();first.focus();}
};
document.addEventListener('keydown',e=>{
  if($('#lesson').open||e.target.tagName==='SELECT')return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return;}
  if(searchBox.open||e.target.id==='timeRange')return;
  if(e.key==='Escape'){menu(false);dismiss();return;}
  if(active)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();go(clamp(chapter+(e.key==='ArrowDown'?1:-1),0,2));
  }
  if(chapter===0&&['ArrowLeft','ArrowRight'].includes(e.key))switchForm(e.key==='ArrowRight'?1:-1);
});
window.addEventListener('resize',()=>{resize();uiProgress=-1;});
document.fonts.ready.then(resize);
resize();formLabel();
function deepLink(){
  const target=location.hash.slice(1);
  const [mode,id]=target.split('/');
  if(['record','at'].includes(mode)&&ids.includes(id)){
    dismiss();setLens('All records');
    window.scrollTo({top:scrollSpan*2,behavior:'instant'});
    progress=chapter=2;
    jump(mode==='at'?atDate(firstSeen[id],id):endIndex);
    if(mode==='record')read(id);
    else playHistory();
    return;
  }
  if(target==='learn'){lesson();return;}
  if(!['graph','film','evolution','timeline','gpt-4','models'].includes(target))return;
  if($('#lesson').open)$('#lesson').close();
  dismiss();
  const network=['graph','film','evolution','gpt-4'].includes(target);
  if(network){
    setLens(target==='gpt-4'?'GPT-4 lifecycle':'All records');
    jump(target==='evolution'?0:endIndex);
  }
  else selectTimeline(target==='models'?'Model debuts & updates':'All milestones');
  window.scrollTo({top:scrollSpan*(network?2:1),behavior:'instant'});
  if(target==='film'&&!reduce.matches){
    progress=chapter=2;
    $('#film').click();
  }
}
window.addEventListener('hashchange',deepLink);
deepLink();
progress=window.scrollY/scrollSpan;
requestAnimationFrame(frame);
