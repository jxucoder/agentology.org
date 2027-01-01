'use strict';
(()=>{
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const staticRoute=document.documentElement.dataset.route;
const routes=publicRoutes(patterns,profiles,courses);
const main=$('#content'), finder=$('#finder');
const symbols={
  menu:'M3 6h18M3 12h18M3 18h18',
  home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
  book:'M12 6Q8 3 2 5v14Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
  patterns:'M8 5h8M5 8v8M19 8v8M8 19h8 M2 2h6v6H2zM16 2h6v6h-6zM2 16h6v6H2zM16 16h6v6h-6z',
  agents:'M6 7h12q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 3-3zM12 7V3M10 3h4M8 12v3M16 12v3M1 12v3M23 12v3',
  compare:'M12 2v20M4 5h5v14H4zM15 5h5v14h-5z',
  parameters:'M12 3a9 9 0 1 0 9 9h-9zM15 2v7h7a9 9 0 0 0-7-7Z',
  scaling:'M3 3v17h18M6 16q10-1 13-13',
  benchmarks:'M7 21V10H3v11zM14 21V3h-4v18zM21 21V7h-4v14z',
  graveyard:'M5 19V10a7 7 0 0 1 14 0v9M3 19h18v3H3zM9 11h6M10 14h4',
  timeline:'M3 6h18M3 12h18M3 18h18M6 4v4M17 10v4M10 16v4',
  graph:'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 16l5-8m3-1 4 6m-2 4-8 2',
  archive:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  random:'M3 6h2q3 0 5 4m4 5q2 3 5 3h2m-3-3 3 3-3 3M3 18h2q3 0 7-6t7-6h2M18 3l3 3-3 3',
  bookmark:'M5 3h14v18l-7-5-7 5Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',out:'M6 18 18 6M6 6h12v12',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
  back:'m14 6-6 6 6 6',next:'m10 6 6 6-6 6',play:'M6 4v16l13-8Z',pause:'M8 5v14m8-14v14',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'
};
const icon=name=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const topics=Object.fromEntries(patterns.map(p=>[p.id,p]));
const agentIDs=Object.keys(profiles).sort((a,b)=>title(a).localeCompare(title(b)));
const pages={home:'Main page',start:'Getting started',patterns:'Agent patterns',emerging:'Emerging agents',agents:'Agent directory',compare:'Compare agents',
  parameters:'Model parameters',scaling:'Scaling laws',benchmarks:'Benchmarks',graph:'Knowledge graph',graveyard:'Graveyard',timeline:'Timeline',archive:'All records',about:'About Agentology',saved:'Reading list','color-system':'Color system'};
const groups=[
  ['',['home']],
  ['Learn',['learn','101','labs','resources']],
  ['Encyclopedia',['start','patterns','emerging','agents','compare']],
  ['Data',['parameters','scaling','benchmarks']],
  ['Archive',['graveyard','graph']],
  ['Outreach',['kids','school','classroom']],
  ['',['about']]
];
const names={learn:'layers','101':'book',labs:'play',resources:'archive',kids:'agents',school:'book',classroom:'agents',start:'book',emerging:'layers',about:'info'};
const href=path=>'#'+escape(path);
const link=(path,label=entries.get(path)?.name)=>`<a href="${href(path)}">${escape(label)}</a>`;
const rec=(id,label)=>link('record/'+id,label);
const ext=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${escape(url)}">${escape(label)} ${icon('out')}</a>`;
const container=(heading,body,extra='')=>`<section><div class="section-head"><h2>${heading}</h2>${extra}</div>${body}</section>`;
const more=(path,label)=>`<a class="more" href="#${path}">${label}${icon('arrow')}</a>`;
let timer,noticeTime,current,disposeLab;
function notice(msg){
  $('#toast').textContent=msg;clearTimeout(noticeTime);
  noticeTime=setTimeout(()=>$('#toast').textContent='',1800);
}
function load(key,def){
  try{return JSON.parse(localStorage.getItem('agentology-'+key))??def;}catch{return def;}
}
function store(key,value){
  try{localStorage.setItem('agentology-'+key,JSON.stringify(value));}
  catch{notice('Changes will last for this session.');}
}
const study=createLearning({topics,checks,load,store,icon,escape,link,more,notice});
Object.assign(pages,study.pages);
const library=[
  ...patterns.map(p=>({path:p.id,name:p.title,label:p.group,key:[p.summary,...p.aliases].join(' ')})),
  ...Object.entries(pages).map(([path,name])=>({path,name,label:'Encyclopedia',key:path})),
  ...ids.map(id=>({path:'record/'+id,name:title(id),label:type(id),key:[blurb(id),when(id),paperAffiliations[id]?.schools,profiles[id]?.domain,records[id].credit,records[id].scope].join(' ')}))
];
const entries=new Map(library.map(item=>[item.path,item]));
const saved=new Set(load('saved',[]).filter(savedItem));
for(const [key,options,initial] of [['sizes',['small','standard','large'],'standard'],['colors',['white','paper'],'white']]){
  const buttons=$$('#'+key+' button');
  function choose(value){
    document.documentElement.dataset[key]=value;
    if(key==='colors'&&current==='color-system')ColorGuide.refresh();
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',options[i]===value));
  }
  buttons.forEach((b,i)=>b.onclick=()=>{choose(options[i]);store(key,options[i]);});
  choose(load(key,initial));
}
$('#sidebar').innerHTML=groups.map(([name,items])=>`<div>${name?'<strong>'+name+'</strong>':''}${items.map(id=>
  `<a data-nav="${id}" href="#${id}">${icon(names[id]||id)}${pages[id]}</a>`).join('')}</div>`).join('');
$('#search').innerHTML=icon('search')+'<span>Search Agentology</span><kbd>⌘ K</kbd>';
$('#random').innerHTML=icon('random')+'<span>Random article</span>';
$('#saved-link').innerHTML=icon('bookmark');
$('#menu').innerHTML=icon('menu');
function toggleMenu(open){
  document.body.classList.toggle('menu-open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
  if(open)$('#sidebar a').focus();
}
$('#menu').onclick=()=>toggleMenu(!document.body.classList.contains('menu-open'));
$('#veil').onclick=()=>toggleMenu(false);
$('#sidebar').onclick=()=>toggleMenu(false);
$('.skip').onclick=e=>{e.preventDefault();main.focus();};
$('#random').onclick=()=>{
  const options=library.filter(i=>['Agent','Paper','Benchmark'].includes(i.label)||topics[i.path]).filter(i=>i.path!==current);
  location.hash=options[Math.floor(Math.random()*options.length)].path;
};
function row(item,details=''){
  return `<a class="item" href="#${item.path}"><span class="item-body"><b>${escape(item.name)}</b>${details?'<small>'+escape(details)+'</small>':''}</span><span class="category">${item.label}</span></a>`;
}
const input=$('#finder input');
function results(){
  const clean=s=>s.toLowerCase().replace(/[\s\-‑–—]/g,'');
  const q=clean(input.value.trim());
  const rank=i=>clean(i.name)===q||clean(i.path)===q?0:clean(i.name).startsWith(q)?1:clean(i.name).includes(q)?2:clean(i.path).includes(q)?3:clean(i.key).includes(q)?4:5;
  const hits=q?library.map(i=>[i,rank(i)]).filter(([,r])=>r<5).sort((a,b)=>a[1]-b[1]).map(([i])=>i):
    ['agent','proactive','react','record/claudius','record/gptFour','scaling','graveyard'].map(k=>entries.get(k));
  $('#results').innerHTML='<div class="results-label">'+(q?hits.length+' results':'Suggested reading')+'</div>'+
    (hits.map(i=>row(i)).join('')||'<p>Try a model name, a year or a pattern such as ReAct.</p>');
  $('#results').scrollTop=0;
}
$('#search').onclick=()=>{toggleMenu(false);input.value='';results();finder.showModal();input.focus();};
$('#finder button').onclick=()=>finder.close();
finder.onclick=e=>{if(e.target===finder||e.target.closest('a'))finder.close();};
input.oninput=results;
finder.onkeydown=e=>{
  const items=[input,...$$('#results a')],i=items.indexOf(e.target);
  if(e.isComposing||i<0)return;
  if(e.key==='Enter'&&!i)items[1]?.click();
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();items[Math.min(items.length-1,Math.max(0,i+(e.key==='ArrowDown'?1:-1)))].focus();
  }
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')toggleMenu(false);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();if(!finder.open)$('#search').click();
  }
});
// Miniatures share one drawing vocabulary with the lesson diagrams.
function sketch(id){
  const diagrams={
    react:['M14 24A21 17 0 0 1 54 20 M54 31A21 17 0 0 1 15 33 M46 17l9 5 1-9 M22 36l-9-5-1 9',[[14,26],[54,26]]],
    'plan-and-execute':['M11 26H26V10H55 M26 26H55 M26 26V42H55',[[11,26],[55,10],[55,26],[55,42]]],
    routing:['M10 26H27L53 9 M27 26H53 M27 26 53 43',[[27,26],[53,9],[53,26],[53,43]]],
    'orchestrator-workers':['M34 10V24H9V42M34 24H59V42M34 24V42',[[34,10],[9,42],[34,42],[59,42]]],
    reflection:['M10 32H58M48 32V17Q48 8 39 8H28Q20 8 20 17V26M15 21l5 6 5-6',[[34,32],[10,32],[58,32]]],
    'human-in-the-loop':['M6 31H62M34 21V11M27 15h14',[[34,31],[8,31],[60,31]]]
  };
  const [line,pts]=diagrams[id];
  return `<svg viewBox="0 0 68 52" aria-hidden="true"><path d="${line}"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i?4.3:5.8}"/>`).join('')}</svg>`;
}
function home(){
  const picks=[
    ['react','Choose the next action based on what just happened.'],
    ['plan-and-execute','Break a goal into steps and revise the plan as you go.'],
    ['orchestrator-workers','Divide a task among agents and combine their results.'],
    ['reflection','Review a first attempt before trying again.']
  ];
  const lead=`<div class="intro"><div><h1>Understand AI agents.</h1>
    <p>What makes an agent change its plan? Try a simulation or take a free course at your own pace.</p>
    <div class="intro-links">${more(study.resume('101'),study.action('101')+' Agentology 101')} ${link('start','Explore the encyclopedia')}</div></div>
    <canvas aria-hidden="true"></canvas><button class="motion"></button></div>`;
  const list=picks.map(([id,s])=>`<a href="#${id}" class="pick">${sketch(id)}<div><b>${escape(topics[id].title)}</b>${FlowLab.supports(id)?'<small class="flow-mark">'+icon('play')+'3D demo</small>':''}<span>${s}</span></div>${icon('next')}</a>`).join('');
  const spotlight=`<div class="spotlight"><a class="plated" href="#record/claudius" aria-label="Read about Claudius"></a>
    <h3>${rec('claudius','Claudius, the AI shopkeeper')}</h3>
    <p>Claudius could set prices in an office shop. People still had to restock the shelves. What happened when the shopkeeper got an AI manager?</p>
    ${more('record/claudius','Read the article')}</div>`;
  const questions=[
    ['Do agents remember a task after you close the window?','persistent'],
    ['Can an agent act before you ask?','proactive'],
    ['Can an agent improve its own ability to improve?','rsi']
  ];
  const data=[
    ['Why does a 671B model use only 37B parameters per token?','parameters'],
    ['Should you train a larger model or use more data?','scaling'],
    ['What counts as solving a coding task?','benchmarks'],
    ['When did GPT-4 actually retire?','graveyard']
  ];
  const links=items=>items.map(([q,id])=>`<a class="prompt" href="#${id}">${q}${icon('next')}</a>`).join('');
  return `<div class="home">${lead}${study.paths()}<div class="columns">
    <div>${container('Agent patterns',list,more('patterns','View all'))}
      ${container('Emerging agents',links(questions),more('emerging','View all'))}</div>
    <div>${container('Featured agent',spotlight,more('agents','Directory'))}
      ${container('From the archive',links(data))}</div>
    </div></div>`;
}
function listing(list){
  return list.map(id=>`<a class="guide" href="#${id}"><b>${escape(topics[id].title)}${FlowLab.supports(id)?'<small class="flow-mark">'+icon('play')+'3D demo</small>':''}</b><span>${escape(topics[id].summary)}</span>${icon('next')}</a>`).join('');
}
function syllabus(id){
  const group={start:'Foundations',patterns:'Patterns',emerging:'Emerging agents'}[id];
  const shown=new Set();
  const curated=ids=>{ids.forEach(k=>shown.add(k));return listing(ids);};
  const moreLessons=()=>{
    const rest=patterns.filter(p=>p.group===group&&!shown.has(p.id)).map(p=>p.id);
    return rest.length?'<h2>More lessons</h2>'+listing(rest):'';
  };
  if(id==='start')return `${study.prediction(0)}${more('101','Take the free introductory course')}<p class="lead">What turns a model’s answer into an action? Follow an agent from its first observation to the moment it needs your permission.</p>
    <h2>1. Learn the building blocks</h2>${curated(['agent','tool-use','memory'])}
    <h2>2. Trace a decision</h2>${curated(['react','plan-and-execute','human-in-the-loop'])}
    <h2>3. Test your understanding</h2>
    <p>Claudius chose prices at an office shop. Could it also commit the shop to buying more stock?</p>
    <details class="answer"><summary>Check your answer</summary><p>In the reported phase two setup, purchases required human approval. A system can have different levels of authority for different actions. See the ${rec('orders','permission record')} and ${rec('phase2','phase two report')}.</p></details>
    <p>Next, ${link('compare','compare two agents')} or look at ${link('emerging','what agents can change over time')}.</p>${moreLessons()}`;
  if(id==='emerging')return `<p class="lead">What survives between runs? Who initiates the next action? What can change about the agent itself?</p>
    <p>These terms describe overlapping properties. Imagine a coding agent watching a project. It might resume a failed job without being able to start one on its own.</p>
    <h2>Four ways its behavior can change</h2>
    ${curated(['persistent','proactive','self-evolving','rsi'])}
    <h2>Compare the same task</h2>
    <p>A test fails overnight. Look for evidence of each property separately.</p>
    <div class="table-wrap"><table><thead><tr><th>Property</th><th>What you would see</th></tr></thead><tbody>
    <tr><td>${link('persistent','Persistence')}</td><td>After a restart, the agent continues the same investigation from a saved checkpoint.</td></tr>
    <tr><td>${link('proactive','Proactivity')}</td><td>It notices a new failure and offers to investigate before a developer asks.</td></tr>
    <tr><td>${link('self-evolving','Self-evolution')}</td><td>It tests and adopts a better strategy for choosing tests on future projects.</td></tr>
    <tr><td>${link('rsi','RSI')}</td><td>It revises the method it uses to discover better strategies. Further rounds test whether the revised method itself improves.</td></tr></tbody></table></div>
    <p>These are illustrative scenarios. The individual articles distinguish research demonstrations from broader hypotheses.</p>${moreLessons()}`;
  return `<p class="lead">A design pattern is a reusable way to organize decisions, actions and checks. Start with the kind of problem you need to solve.</p>
    <h2>Choose and sequence actions</h2>${curated(['react','plan-and-execute','routing','prompt-chaining'])}
    <h2>Divide work and transfer control</h2>${curated(['parallelization','orchestrator-workers','supervisor','handoff'])}
    <h2>Review the result</h2>${curated(['reflection','evaluator-optimizer','debate','human-in-the-loop'])}
    <h2>Beyond one run</h2><p>How do agents remember, initiate work and learn over time? ${link('emerging','Explore emerging agents')}.</p>${moreLessons()}`;
}
function topicPage(p,n){
  const {id,steps}=p;
  const animated=FlowLab.supports(id);

  const [question,first,second]=checks[id];
  const extra=p.caseRecord?rec(p.caseRecord,'Consider a related case · '+title(p.caseRecord)):
    id==='rsi'?link('self-evolving','Compare RSI with self-evolution'):'';
  const cite=field=>(p.citations||[]).map((c,i)=>c.sections.includes(field)?
    '<button class="citation" data-source="'+i+'" aria-label="Go to source '+(i+1)+'">['+(i+1)+']</button>':'').join('');
  const scope=!n&&p.scopeNote?'<p>'+escape(p.scopeNote)+cite('scopeNote')+'</p>':'';
  const refs=p.refs.map(([label,url],i)=>{
    const c=p.citations?.[i];
    return '<li tabindex="-1">'+ext(url,label)+(c?' · '+escape(c.version)+' · '+escape(c.locator)+' · Accessed '+escape(c.accessed):'')+'</li>';
  }).join('');
  return `${n?study.lessonStart(p,n):'<p class="lead">'+escape(p.summary)+cite('summary')+'</p>'}
    ${study.tutor(p,n)}
    ${animated?'':scope}
    ${p.objective?'<p><strong>Learning goal</strong> · '+escape(p.objective)+'</p>':''}
    ${animated?FlowLab.markup(id,icon):''}
    ${Playgrounds.has(id)?Playgrounds.markup(id,ext):''}
    <h2>How it works</h2><p>${escape(p.example)}${cite('example')}</p>
    ${animated?FlowLab.explanation(id)+scope:`<div class="demonstration">
      <div class="sequence">${steps.map(([name],i)=>`<button data-step="${i}"><span>${i+1}</span>${escape(name)}</button>`).join('')}</div>
      <p id="eventText" aria-live="polite"></p>
      <div class="transport"><button id="demoPlay"></button><button id="prevStep" aria-label="Previous step">${icon('back')}</button>
      <span id="stepCount"></span><button id="nextStep" aria-label="Next step">${icon('next')}</button>
      <span class="muted">Illustrative example</span></div>
    </div>`}
    ${FlowExamples.has(id)?'<details class="flow-transcript"><summary>Full lesson steps</summary><ol>'+
      steps.map(([name,text])=>'<li><strong>'+escape(name)+'</strong> · '+escape(text)+'</li>').join('')+'</ol></details>':''}
    ${n==='101'?'<details class="deeper"><summary>Go deeper</summary>':''}
    ${n==='101'?'<h3>When to use it</h3>':'<h2>When to use it</h2>'}<p>${escape(p.fit)}${cite('fit')}</p>${n==='101'?'<h3>Limitations</h3>':'<h2>Limitations</h2>'}<p>${escape(p.limit)}${cite('limit')}</p>
    ${n==='101'?'</details>':''}
    <h2>Check your understanding</h2><p>${escape(question)}</p>
    <div class="options"><button>${escape(first)}</button><button>${escape(second)}</button></div>
    <p id="reason" aria-live="polite"></p>${study.onward(p,n)}
    ${study.transfer(id,n)}
    <h2>See also</h2><p>${p.related.map(id=>link(id)).join(' · ')}</p>${extra?'<p>'+extra+'</p>':''}
    <h2>References</h2><ol id="sources">${refs}</ol>`;
}
function bindTopic(p,n){
  study.bindTutor(p,n);
  if(Playgrounds.has(p.id))Playgrounds.bind($('.pg'),p.id);
  $$('.citation').forEach(b=>b.onclick=()=>$$('#sources li')[Number(b.dataset.source)].focus());
  const hint=study.quizHint(p.id,n);
  let attempted=false;
  $$('.options button').forEach((button,i)=>button.onclick=()=>{
    const [,,,answer,reason]=checks[p.id];
    if(hint&&!attempted){
      attempted=true;
      if(i!==answer){
        siteMetrics.quiz?.(false);
        $('#reason').textContent='Take another look. '+hint;
        return;
      }
    }
    $$('.options button').forEach((b,j)=>{
      b.classList.toggle('right',j===answer);b.classList.toggle('wrong',j===i&&i!==answer);
    });
    siteMetrics.quiz?.(i===answer);
    if(i===answer)study.mark(p,n);
    $('#reason').textContent=(i===answer?'Correct. ':'Take another look. ')+reason;
  });
  if(FlowLab.supports(p.id)){disposeLab=FlowLab.mount(p.id,icon);return;}
  let step=0;
  const len=p.steps.length;
  function update(i,running=false){
    clearTimeout(timer);step=i;
    const playing=running&&step<len-1;
    $$('.sequence button').forEach((b,j)=>{
      b.classList.toggle('done',j<step);
      b.setAttribute('aria-current',j===step?'step':'false');
    });
    $('#eventText').textContent=p.steps[i][1];
    $('#stepCount').textContent=(step+1)+' / '+len;
    $('#prevStep').disabled=!step;
    $('#nextStep').disabled=step===len-1;
    $('#demoPlay').innerHTML=playing?icon('pause')+'Pause':icon('play')+(step===len-1?'Replay':'Play');
    timer=playing?setTimeout(()=>update(step+1,true),Math.max(3300,p.steps[i][1].length*52)):null;
  }
  $$('.sequence button').forEach((b,i)=>b.onclick=()=>update(i));
  $('#demoPlay').onclick=()=>update(step===len-1?0:step,!timer);
  $('#prevStep').onclick=()=>update(step-1);
  $('#nextStep').onclick=()=>update(step+1);
  update(0);
}
function directory(agentOnly){
  return `<p class="lead">${agentOnly?'Explore '+agentIDs.length+' systems, from early robots and conversational programs to coding and research agents.':'Browse the underlying records, including papers, model releases, individual claims and their sources.'}</p>
    ${agentOnly?more('compare','Compare two agents'):more('timeline','Browse by date')}
    <div class="filter"><input id="filterText" aria-label="Filter by name or keyword" type="search" placeholder="Filter by name or keyword">
    <select id="filterType" aria-label="Filter collection"><option value="">${agentOnly?'All fields':'All types'}</option></select></div>
    <div id="matchCount" class="muted"></div><div id="matches"></div>`;
}
function bindDirectory(agentOnly,arg){
  const pool=agentOnly?agentIDs:[...ids].sort((a,b)=>title(a).localeCompare(title(b)));
  const group=id=>agentOnly?profiles[id].domain:type(id);
  const select=$('#filterType'),term=$('#filterText');
  for(const k of [...new Set(pool.map(group))].sort())select.add(new Option(k,k,false,k===arg));
  function paint(){
    const q=term.value.trim().toLowerCase();
    const filtered=pool.filter(id=>(!select.value||select.value===group(id))&&
      [title(id),blurb(id),when(id),group(id),profiles[id]?.task].join(' ').toLowerCase().includes(q));
    $('#matchCount').textContent=filtered.length+' of '+pool.length+(agentOnly?' agents':' records');
    $('#matches').innerHTML=filtered.map(id=>row({...entries.get('record/'+id),label:group(id)},agentOnly?profiles[id].task:friendlyDate(id))).join('')||'<p>No matches. Try a different term or clear the filter.</p>';
  }
  term.oninput=paint;select.onchange=paint;paint();
}
const eventsOf=id=>collection.filter(key=>relations[id].some(e=>e.id===key));
function comparison([a,b]){
  const first=agentIDs.includes(a)?a:'codex',second=agentIDs.includes(b)&&b!==first?b:first==='code'?'sw':'code';
  const choose=(id,i)=>`<select aria-label="Agent ${i}" id="choice${i}">${agentIDs.map(k=>`<option value="${k}" ${id===k?'selected':''}>${title(k)}</option>`).join('')}</select>`;
  return `<p class="lead">Compare two systems through their tasks, the decisions they make and the evidence available for each.</p>
    <div class="pair">${choose(first,1)}${choose(second,2)}</div>
    <div id="differences"></div>
    <h2>Suggested comparisons</h2>
    <ul><li>${link('compare/claudius/cash','Claudius and Seymour Cash')} · Who ran the store and who set the objectives?</li>
    <li>${link('compare/operatorBot/deepResearch','Operator and deep research')} · Acting on a website versus gathering evidence.</li>
    <li>${link('compare/elizaBot/chatgpt','ELIZA and ChatGPT')} · Two generations of dialogue.</li></ul>`;
}
function bindComparison(){
  const pair=[$('#choice1'),$('#choice2')];
  function update(){
    const keys=pair.map(el=>el.value);
    pair.forEach((el,i)=>Array.from(el.options).forEach(o=>o.disabled=o.value===keys[1-i]));
    const fields=[
      ['Agent',id=>rec(id)],['Field',id=>profiles[id].domain],['Task',id=>profiles[id].task],
      ['Documented example',id=>blurb(id)],
      ['First appearance in this archive',id=>{const e=eventsOf(id)[0];return rec(e,friendlyDate(e)+' · '+title(e));}],
      ['Question to investigate',id=>profiles[id].question],['Concept to study',id=>link(profiles[id].guide)]
    ];
    $('#differences').innerHTML=fields.map(([heading,cell])=>`<div class="contrast"><strong>${heading}</strong>${keys.map(id=>'<div>'+cell(id)+'</div>').join('')}</div>`).join('')+
      '<p class="muted">Dates refer to this collection. Study links suggest concepts to explore and make no claim about private implementations.</p>';
  }
  pair.forEach(el=>el.onchange=()=>{
    const hash='compare/'+pair.map(s=>s.value).join('/');
    history.replaceState(null,'','#'+hash);current=hash;update();syncSave();
  });
  update();
}
function record(id){
  const r=records[id],profile=profiles[id];
  const events=eventsOf(id),src=sources(id);
  const data=['kind','scope','role','occurredOn','period','publishedOn','publicationYear','granularity','mode','operation','tool','credit','predicate','value','status','stance','locator'];
  const affiliation=paperAffiliations[id];
  const fields=data.filter(k=>r[k]).map(k=>`<dt>${human(k)}</dt><dd>${escape(r[k].join(', '))}</dd>`).join('');
  const links=relations[id].filter(e=>!events.includes(e.id)&&(e.key!=='source'||e.incoming));
  const story=id==='claudius'?`<h2>Who ran the shop?</h2><p>Claudius could ${rec('pricing','set prices')}. Employees at Andon Labs ${rec('stock','restocked the shelves')}. During phase two a second agent, ${rec('cash')}, set objectives. A person still had to ${rec('orders','approve purchases')}.</p>
    <p>The first shop ${rec('result','lost money')}. Weekly margins ${rec('trend','improved in the second phase')}, but the tools, models and management all changed. The reports cannot isolate the effect of adding an AI manager.</p>`:'';
  const intro=type(id)==='Source'&&blurb(id)==='Primary source for .'?'This source documents the linked archive records.':blurb(id);
  return `<p class="lead">${escape(intro)}</p>
    ${profile?`<p>${profile.domain} · ${link('compare/'+id+'/'+(id==='codex'?'code':id==='claudius'?'cash':'codex'),'Compare agents')}</p>`:''}
    ${story}
    ${profile?`<h2>What to look for</h2><p><strong>Task</strong> · ${profile.task}.</p><p>${profile.question}</p><p>Related lesson · ${link(profile.guide)}</p>`:''}
    ${fields?'<dl class="facts">'+fields+'</dl>':''}
    ${affiliation?`<h2>University affiliations</h2><p>${affiliation.schools.map(escape).join(' · ')}</p><p>${ext(affiliation.source,'Author list · p. 1')}</p>`:''}
    <p class="graph-link"><a href="#graph/${id}">${icon('graph')} Locate in graph</a>
    ${collection.includes(id)?`<a href="#graph/at/${id}">Replay from this date</a>`:''}</p>
    ${events.length?'<h2>In the archive</h2>'+events.map(e=>row(entries.get('record/'+e),friendlyDate(e))).join(''):''}
    ${links.length?'<h2>Related records</h2>'+links.map(e=>row(entries.get('record/'+e.id))).join(''):''}
    ${src.length?'<h2>Sources</h2><ol>'+src.map(i=>'<li>'+ext(records[i].url[0],title(i))+' <span class="muted">'+sourceLabel(i)+'</span></li>').join('')+'</ol>':''}`;
}
function about(){
  return `<p class="lead">Agentology helps everyone understand how AI agents work and preserves the history of their development. Our courses are free and self-paced.</p>
  <p>Start with ${link('101')}, explore the ${link('labs','interactive labs')} or bring a ${link('classroom','classroom activity')} to school. Every lesson offers a prompt you can copy into an assistant of your choice.</p>
  <h2>Reading a lesson</h2><p>Each ${link('patterns','pattern')} explains a decision through a worked example, a use case and a limitation. The play controls step through authored examples. They do not run a live model. Study links invite you to compare ideas with published cases.</p>
  <h2>Reading the evidence</h2><p>The ${link('agents','directory')} includes historical precursors and modern agents. The ${link('timeline','timeline')} follows published events. Each record links to the surrounding evidence when available. A product announcement documents what its publisher reported. It does not establish independent replication.</p>
  <p>Dates with limited precision retain their original year or month. Records accumulate from their first documented appearance. A retirement applies only to the named channel or version. Coverage is curated and updated by hand.</p>
  <h2>What a link means</h2>
  <p>Related lessons explain nearby concepts. A link to a case invites comparison. To establish how a system was built, check the evidence for that system and version. The interactive examples illustrate decisions and cannot establish a product’s performance.</p>
  <h2>Site analytics</h2><p>Agentology counts daily views of public pages, first completions in a saved course and tutor prompt copies. A Cloudflare Worker stores totals by day, page and event. We do not store visitor IDs, IP addresses, search terms, answers or prompt content in the analytics database. The counter uses no cookies and respects Global Privacy Control and Do Not Track.</p>
  <h2>Data and methods</h2><p>The archive stores events, roles, claims and sources separately. Explore the <a href="#graph">knowledge graph</a> or download the underlying RDF files.</p>
  <ul><li><a href="ontology/core.ttl" download>Ontology</a></li><li><a href="ontology/lessons.nt" download>Lesson concepts (SKOS)</a></li><li><a href="ontology/examples.ttl" download>Case studies</a></li><li><a href="ontology/history.ttl" download>Historical records</a></li></ul>
  <p>Course progress, reading lists and display preferences are saved in this browser. See the ${link('color-system','color system')} for the role, status and graph legends.</p>`;
}
function savedItem(path){
  const pair=path.split('/');
  if(study.route(pair[0],pair[1]))return {name:topics[pair[0]].title,label:'Agentology '+pair[1],path};
  if(pair.length===3&&pair[0]==='compare'&&pair.slice(1).every(id=>agentIDs.includes(id)))return {name:title(pair[1])+' and '+title(pair[2]),label:'Comparison',path};
  return entries.get(path);
}
function syncSave(){
  const button=$('#save');
  if(!button)return;
  const has=saved.has(current);
  button.setAttribute('aria-pressed',String(has));
  button.innerHTML=icon('bookmark')+(has?'Saved':'Save');
  button.onclick=()=>{
    if(has)saved.delete(current);else saved.add(current);
    store('saved',[...saved]);syncSave();notice(has?'Removed from reading list':'Added to reading list');
  };
}
function mountIntro(intro){
  const canvas=intro.querySelector('canvas'),button=intro.querySelector('button.motion');
  const field=createField(canvas,matchMedia('(max-width:740px)').matches,mobiusSurface),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mouse={x:-1e4,y:-1e4,nx:0,ny:0,power:0};
  let paused=reduce.matches,visible=true,frame,last=0,t=0;
  function draw(now){
    const dt=last?Math.min(.07,(now-last)/1000):0;
    if(dt>0&&dt<.033){frame=requestAnimationFrame(draw);return;}
    last=now;
    t+=dt*.32;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2);
    const center={x:w*.51,y:h*(w<560?.39:.51)},radius=w*.49;
    const near=mouse.inside&&!paused;
    mouse.power=mix(mouse.power,near?1:0,dt*7);
    mouse.nx=mix(mouse.nx,near?(mouse.x-center.x)/radius:0,dt*5);
    mouse.ny=mix(mouse.ny,near?(mouse.y-center.y)/h:0,dt*5);
    field.paint({w,h,dpr,t,dt,mouse,center,radius,progress:0});
    if(!paused&&visible)frame=requestAnimationFrame(draw);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    button.innerHTML=icon(paused?'play':'pause');
    button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    if(visible)frame=requestAnimationFrame(draw);
  }
  const resize=new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    sync();
  });
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  observer.observe(intro);resize.observe(canvas);
  button.onclick=()=>{paused=!paused;sync();};
  intro.onpointermove=e=>{
    const box=canvas.getBoundingClientRect();
    mouse.x=e.clientX-box.left;mouse.y=e.clientY-box.top;mouse.inside=true;
  };
  intro.onpointerleave=()=>{mouse.inside=false;};
  function preference(){paused=reduce.matches;sync();}
  reduce.addEventListener('change',preference);
  return ()=>{
    cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
    canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
    reduce.removeEventListener('change',preference);
  };
}
function render(){
  disposeLab?.();disposeLab=null;
  clearTimeout(timer);toggleMenu(false);finder.close();
  current=location.hash.slice(1)||staticRoute||'home';
  if(staticRoute&&routes.has(current)&&location.hash){
    location.replace(routes.get(current));
    return;
  }
  const [key,arg,arg2]=current.split('/');
  const topic=Object.hasOwn(topics,key)?topics[key]:null;
  const node=key==='record'&&ids.includes(arg);
  main.classList.toggle('graph-view',key==='graph');
  if(!node&&!topic&&!Object.hasOwn(pages,key)){location.replace('#home');return;}
  const course=topic&&study.route(key,arg);
  const name=course?courses[course].lessons.find(([id])=>id===key)[1]:node?title(arg):topic?topic.title:pages[key];
  const category=node?type(arg):topic?topic.group:'';
  const parent=course||(node?(type(arg)==='Agent'?'agents':'archive'):topic?({'Foundations':'start','Patterns':'patterns','Emerging agents':'emerging'})[topic.group]:key);
  const activeNav=['201','301'].includes(parent)?'learn':parent;
  $$('#sidebar a').forEach(a=>{if(a.dataset.nav===activeNav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(current!==staticRoute)document.title=key==='home'?'Agentology — The AI agent encyclopedia':name+' — Agentology';
  let content,bind;
  if(key==='graph'){
    let target='graph';
    if(ids.includes(arg))target='record/'+arg;
    else if(arg==='at'&&ids.includes(arg2))target='at/'+arg2;
    else if(['evolution','gpt-4'].includes(arg))target=arg;
    main.innerHTML=`<iframe src="kinetic/?embed=1&v=9#${target}" title="Knowledge graph" allowfullscreen></iframe>`;
  }
  else if(key==='home'){
    main.innerHTML=home();
    disposeLab=mountIntro($('.intro'));
  }
  else{
    if(key==='labs'){
      const id=Playgrounds.has(arg)?arg:'react';
      content=Playgrounds.markup(id,ext,true)+'<h2>All simulations</h2>'+study.page(key);
      bind=()=>Playgrounds.bind($('.pg'),id);
    }
    else if(topic){content=topicPage(topic,course);bind=()=>bindTopic(topic,course);}
    else if(Object.hasOwn(study.pages,key)){content=study.page(key);bind=()=>study.bind(key,render);}
    else if(node)content=record(arg);
    else if(['start','patterns','emerging'].includes(key)){content=syllabus(key);if(key==='start')bind=study.bindPrediction;}
    else if(key==='agents'||key==='archive'){content=directory(key==='agents');bind=()=>bindDirectory(key==='agents',arg);}
    else if(key==='compare'){content=comparison([arg,arg2]);bind=bindComparison;}
    else if(['parameters','scaling','benchmarks'].includes(key)){content=metricsPage(key);bind=()=>bindMetrics(key);}
    else if(['graveyard','timeline'].includes(key)){content=historyPage(key);bind=()=>bindHistory(key);}
    else if(key==='about')content=about();
    else if(key==='color-system'){content=ColorGuide.markup();bind=()=>ColorGuide.bind(notice);}
    else content='<p>Articles you save in this browser appear here.</p>'+([...saved].reverse().map(savedItem).filter(Boolean).map(i=>row(i)).join('')||more('start','Browse the introductory lessons'));
    const crumb=course?link(course)+' / '+link(key,'Full article'):Object.hasOwn(courses,key)?link('learn'):topic||node?link(parent)+(node?' / '+category:''):link('home','Encyclopedia');
    main.innerHTML=`<div class="article-grid"><article>
      <div class="overline"><span>${crumb}</span>${key!=='saved'?'<button id="save"></button>':''}</div>
      <h1>${escape(name)}</h1>${content}</article><aside id="outline" aria-label="On this page"></aside></div>`;
    bind?.();syncSave();
    const sections=$$('article h2');
    if(sections.length>1){
      $('#outline').innerHTML='<strong>On this page</strong>'+sections.map((s,i)=>'<button data-to="'+i+'">'+s.textContent+'</button>').join('');
      $$('#outline button').forEach((b,i)=>b.onclick=()=>sections[i].scrollIntoView({block:'start'}));
    }
  }
  if(key!=='graph')main.insertAdjacentHTML('beforeend',`<footer><span>${link('about')} · ${link('color-system')}</span><span>${link('archive','All records ('+ids.length+')')} · ${link('timeline',collection.length+' milestones')}</span></footer>`);
  siteMetrics.page(routes.get(current)||(['graph','compare','graveyard','timeline','archive','parameters','scaling','benchmarks'].includes(key)?'/'+key+'/':null));
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
if(staticRoute){
  function cleanLinks(root){
    for(const a of root.querySelectorAll('a[href^="#"]')){
      const path=routes.get(a.getAttribute('href').slice(1));
      if(path)a.setAttribute('href',path);
    }
  }
  cleanLinks(document);
  new MutationObserver(changes=>{
    for(const parent of new Set(changes.map(c=>c.target))){
      if(parent.nodeType===1&&parent.querySelector('a[href^="#"]'))cleanLinks(parent);
    }
  }).observe(document.body,{childList:true,subtree:true});
}
window.addEventListener('hashchange',render);
render();
})();
