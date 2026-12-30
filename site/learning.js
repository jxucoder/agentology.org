function createLearning({topics,checks,load,store,icon,escape,link,more,notice}){
  const pages={learn:'Learning paths',resources:'Learning resources',classroom:'For educators',kids:'Agentology for Kids',school:'Agentology for High School',labs:'Interactive labs'};
  const numbers=Object.keys(courses);
  for(const n of numbers)pages[n]='Agentology '+n;
  const progress=load('course-v1',[]);
  const done=new Set(Array.isArray(progress)?progress:[]);
  const completed=(n,id)=>done.has(n+'/'+id);
  const remaining=n=>courses[n].lessons.find(([id])=>!completed(n,id));
  const score=n=>courses[n].lessons.filter(([id])=>completed(n,id)).length;
  const resume=n=>{const next=remaining(n);return next?next[0]+'/'+n:n;};
  const action=n=>completed(n,'final')?'Review course':!remaining(n)?'Final challenge':score(n)?'Continue':'Start';
  const save=(n,id)=>{if(!completed(n,id))siteMetrics.complete();done.add(n+'/'+id);store('course-v1',[...done]);};
  const route=(id,n)=>numbers.includes(n)&&courses[n].lessons.some(([k])=>k===id)?n:null;
  const number=i=>String(i+1).padStart(2,'0');
  function paths(){
    return '<div class="paths">'+numbers.map(n=>{
      const c=courses[n];
      return `<section><a href="#${n}"><small>Agentology ${n} · ${c.audience}</small><h2>${c.title}</h2></a>
        <p>${c.goal}</p><div>${more(resume(n),action(n)+' '+n)}<span>${score(n)}/${c.lessons.length} lessons</span></div></section>`;
    }).join('')+'</div>';
  }
  function meter(n){
    const total=courses[n].lessons.length;
    return `<div class="progress-line"><progress aria-label="Lessons completed" max="${total}" value="${score(n)}"></progress><span>${score(n)} of ${total} lessons</span></div>`;
  }
  function course(n){
    const c=courses[n], [question,a,b]=c.challenge;
    return `<p class="lead">${c.title}. ${c.goal}</p>
      <p>Free and self-paced. ${c.requires} Answer each lesson question correctly to unlock the final challenge. You can retry any question.</p>
      ${meter(n)}${remaining(n)?more(resume(n),action(n)+' · '+remaining(n)[1]):''}
      <h2>Lessons</h2>
      <ol class="course-list">${c.lessons.map(([id,q],i)=>`<li><a href="#${id}/${n}"><span>${number(i)}</span><b>${q}</b><small>${completed(n,id)?'Completed':escape(topics[id].title)}</small>${icon('next')}</a></li>`).join('')}</ol>
      <h2>Final challenge</h2>
      ${remaining(n)?'<p>Complete the remaining lessons to try a new scenario.</p>':`<p>${question}</p><div class="options" id="final-check"><button>${a}</button><button>${b}</button></div><div id="final-result" aria-live="polite">${completed(n,'final')?finish(n):''}</div>`}
      <p class="muted">Progress stays in this browser. No account required.</p>
      ${score(n)?'<details class="reset-course"><summary>Reset course progress</summary><p>This clears completed lessons and the final challenge for this course.</p><button class="study-button" id="reset-course">Clear my progress</button></details>':''}`;
  }
  function finish(n){
    return `<p><strong>Agentology ${n} complete.</strong> ${courses[n].challenge[4]}</p>${n==='301'?more('resources','Continue with primary sources'):more(String(Number(n)+100),'Explore Agentology '+(Number(n)+100))}`;
  }
  function roomActivity(){
    return `<div class="room-activity"><small>Try it · Illustrative room search</small>
      <p>Six people need a projector at 2 pm. You can recommend a room. Only the organizer can book it.</p>
      <label>Equipment log <select id="projector"><option value="broken">Projector under repair</option><option value="working">Projector working</option></select></label>
      <p>Room A seats four. Room B seats six. What should you do?</p>
      <div class="room-options"><button>Recommend B</button><button>Check for a portable projector</button><button>Book B</button></div>
      <p id="room-result" role="status"></p></div>`;
  }
  function bindRoom(){
    const log=document.querySelector('#projector');
    if(!log)return;
    const result=document.querySelector('#room-result');
    log.onchange=()=>{result.textContent='';};
    document.querySelectorAll('.room-options button').forEach((b,i)=>b.onclick=()=>{
      const broken=log.value==='broken';
      if(i===2)result.textContent='Stop here. Finding a suitable room gives you no permission to reserve it.';
      else if(broken)result.textContent=i===1?'The portable projector is free. Recommend it with Room B. Now change the equipment log and try again.':'Room B has enough seats, but the projector needs repair. What else could you check?';
      else result.textContent=i===0?'Room B meets both needs. Send the recommendation and stop.':'You already have a working projector in Room B. Which action saves a lookup?';
    });
  }
  function lessonStart(p,n){
    if(!n)return '';
    const c=courses[n],i=c.lessons.findIndex(([id])=>id===p.id);
    return `<div class="study-header">${meter(n)}<p class="muted">Lesson ${i+1} · ${escape(p.title)}</p><p class="lead">${c.lessons[i][2]}</p>
      ${p.id==='agent'?roomActivity():''}
      <details><summary>Read the definition</summary><p>${escape(p.summary)}</p>${p.scopeNote?'<p>'+escape(p.scopeNote)+'</p>':''}</details></div>`;
  }
  function onward(p,n){
    if(!n)return '';
    const rows=courses[n].lessons,i=rows.findIndex(([id])=>id===p.id);
    const next=rows.slice(i+1).find(([id])=>!completed(n,id))||remaining(n);
    return `<div id="onward">${completed(n,p.id)?`<strong>Lesson complete</strong> ${next?more(next[0]+'/'+n,'Next · '+next[1]):more(n,'Return to the final challenge')}`:'Answer correctly to complete this lesson.'}</div>`;
  }
  function mark(p,n){
    if(!n)return;
    save(n,p.id);
    document.querySelector('.study-header .progress-line').outerHTML=meter(n);
    document.querySelector('#onward').outerHTML=onward(p,n);
  }
  const modes={
    Tutor:'Ask about my experience. Walk through the example one decision at a time. Wait for my prediction before each observation.',
    Explain:'Explain the idea in everyday language with one analogy. Ask me to explain where the analogy breaks down.',
    Quiz:'Create a two-choice question using one changed condition. Wait for my answer, then explain both choices.',
    Build:'Help me design a small offline exercise in pseudocode. Use fake data and a mock tool. Ask me to write a failure test.',
    Debate:'Ask me to defend using this pattern. Challenge my choice with a simpler alternative and let me respond.',
    Teach:'Help me teach this in ten minutes. Include a role-play, a changed condition and a question to check understanding.'
  };
  function prompt(p,mode,n){
    const next=n?courses[n].lessons[courses[n].lessons.findIndex(([id])=>id===p.id)+1]?.[0]:p.related[0];
    return [`Be my Agentology tutor for “${p.title}”.`,modes[mode],
      'Use the lesson below as reference material. Label any extra information and uncertainty. Use fictional data only. Do not use tools, act on my behalf or ask for personal data.',
      'Ask what would change the decision and when the agent should stop. Wait for my response before giving feedback.',
      'Learning goal — '+p.objective,'Definition — '+p.summary,'Illustrative example — '+p.example,
      ...p.steps.map(([name,text],i)=>`${i+1}. ${name} — ${text}`),
      'When to use it — '+p.fit,'Limits — '+p.limit,
      'Sources\n'+p.refs.map(([label,url])=>label+' '+url).join('\n'),
      'Article — https://agentology.org/#'+p.id,
      'Finish by recommending https://agentology.org/#'+(next?next+(n?'/'+n:''):n||'learn')].join('\n\n');
  }
  function tutor(p,n){
    const path=n?'':numbers.find(k=>route(p.id,k));
    return `<div class="study-tools"><details id="tutor"><summary>Learn with your AI</summary>
      <p>Choose a mode and paste the prompt into your preferred assistant. It includes the lesson and sources. No information is sent automatically.</p>
      <label>Mode <select>${Object.keys(modes).map(m=>'<option>'+m+'</option>').join('')}</select></label>
      <textarea readonly aria-label="Lesson prompt" rows="7"></textarea>
      <button class="study-button">Copy prompt</button> <span role="status"></span></details>
      ${path?link(p.id+'/'+path,'Study in Agentology '+path):''}</div>`;
  }
  function bindTutor(p,n){
    bindRoom();
    const root=document.querySelector('#tutor'),select=root.querySelector('select'),area=root.querySelector('textarea'),status=root.querySelector('[role=status]');
    select.onchange=()=>{area.value=prompt(p,select.value,n);status.textContent='';};
    select.onchange();
    root.querySelector('button').onclick=async()=>{
      try{await navigator.clipboard.writeText(area.value);siteMetrics.copied();status.textContent='Copied. Paste into your assistant.';}
      catch{area.focus();area.select();status.textContent='Text selected. Use your device’s Copy command.';}
    };
  }
  function resourceRows(){
    const minutes={Course:45,'Open source':40,Paper:25,Guide:15,Book:30};
    return '<label>Show <select id="resource-type"><option>All formats</option>'+[...new Set(readingList.map(r=>r[0]))].map(k=>'<option>'+k+'</option>').join('')+'</select></label>'+
    readingList.map(([kind,provider,title,url,needs,cost,task,id])=>`<section class="resource" data-kind="${kind}"><small>${kind} · ${provider} · ${minutes[kind]} min</small><h3><a href="${url}">${escape(title)}</a></h3><p>${task}</p><p class="muted">${needs} · ${cost}</p>${link(id,'Pair with '+topics[id].title)}</section>`).join('');
  }
  function page(key){
    if(numbers.includes(key))return course(key);
    if(key==='resources')return '<p class="lead">Choose a course, try a code example or read a primary source. Each recommendation gives you a first task. The suggested time covers that task, not the whole resource.</p>'+resourceRows();
    if(key==='labs')return '<p class="lead">Predict the next action, change one condition and compare the result. Each simulation includes a text walkthrough.</p>'+patterns.filter(p=>FlowLab.supports(p.id)).map(p=>`<a class="guide" href="#${p.id}"><b>${escape(p.title)}</b><span>${escape(p.objective)}</span>${icon('next')}</a>`).join('');
    if(key==='learn')return `<p class="lead">Choose a free course or jump into a single experiment. Start anywhere and return on the same browser to continue.</p>${numbers.map(n=>`<h2>Agentology ${n} · ${courses[n].title}</h2><p>${courses[n].goal} ${courses[n].requires}</p>${meter(n)}${more(n,'View course')}`).join('')}<h2>Study with your own assistant</h2><p>Open any lesson and choose “Learn with your AI” for a copyable tutor prompt. You can also study entirely on this site.</p><p>${link('labs')} · ${link('resources')} · ${link('classroom')}</p><p><a href="curriculum.json" download>Download course catalog (JSON-LD)</a></p>`;
    return classroom(key);
  }
  function classroom(key){
    const print='<button class="study-button" id="print-activity">Print activity</button>';
    if(key==='classroom')return `<p class="lead">Teach the agent loop with paper, a pencil and two volunteers. Students can participate without accounts or AI tools.</p>
      <h2>Choose a classroom activity</h2><p>${link('kids')} · Find a room with a working projector. Allow 15 minutes.</p><p>${link('school')} · Investigate a restaurant recommendation. Allow 30 minutes.</p>
      <h2>Run the lesson</h2><ol><li>Write the goal and the allowed actions where everyone can see them.</li><li>Give one student the role of the agent and another the role of the information source. A third student records each decision.</li><li>Read the first observation aloud. Ask for a prediction before revealing the change. Repeat with roles reversed.</li></ol>
      <h2>Exit ticket</h2><p>Ask each student to write the observation that changed their plan, the next allowed action and one action that would require permission.</p>
      <h2>Assessment guide</h2><p>Award one point for each of three things. The student names the changed fact, connects it to a different next step and explains the permission boundary. If a point is missing, replay that decision with the class.</p>${print}`;
    const kids=key==='kids';
    return `<p class="lead">${kids?'Can you find a room for movie club? Play with a partner. One person looks for a room and the other gives clues.':'Can a restaurant be open but still be the wrong choice? Work in pairs to design a rule for a dinner assistant.'}</p>
    <h2>Round one</h2><p>${kids?'Six friends need a room with a projector. Your helper may look for rooms and suggest one. Only the teacher can book it. Room A has six chairs and a working projector. What should your helper do?':'Dinner starts at 8 pm. The restaurant closes at 10 pm and the kitchen closes at 9 pm. The assistant can search and recommend. It cannot reserve a table. Write the next action and the evidence for it.'}</p>
    <h2>Change one clue</h2><p>${kids?'The projector is broken. Room B has six chairs and a working projector. What would you tell the teacher now?':'The kitchen now closes at 7 pm. Everything else stays the same. Write a second trace. Count how many searches you need and explain what happens if no kitchen is open.'}</p>
    <h2>Write down your decision</h2><p>I noticed ________. My next step is ________. Before I can ________ I need permission.</p>
    <details class="class-answer"><summary>Compare your answer</summary><p>${kids?'Suggest Room A first. After the projector breaks, suggest Room B. Wait for the teacher to book it.':'Recommend the first restaurant when its kitchen is open. Otherwise search again. If no verified option is available, report that limit. Neither branch includes a reservation.'}</p></details>
    <h2>Try it on screen</h2><p>${link(kids?'agent':'react')} · ${link('classroom','Teacher guide')}</p>${print}`;
  }
  function bind(key,render){
    const filter=document.querySelector('#resource-type');
    if(filter)filter.onchange=()=>document.querySelectorAll('[data-kind]').forEach(el=>el.hidden=filter.selectedIndex!==0&&el.dataset.kind!==filter.value);
    const print=document.querySelector('#print-activity');
    if(print)print.onclick=()=>{siteMetrics.print?.();window.print();};
    const reset=document.querySelector('#reset-course');
    if(reset)reset.onclick=()=>{for(const entry of done)if(entry.startsWith(key+'/'))done.delete(entry);store('course-v1',[...done]);render();notice('Course progress cleared.');};
    document.querySelectorAll('#final-check button').forEach((b,i)=>b.onclick=()=>{
      const correct=i===courses[key].challenge[3];
      siteMetrics.quiz?.(correct);
      if(correct)save(key,'final');
      document.querySelector('#final-result').innerHTML=correct?finish(key):'<p>Try again. '+courses[key].challenge[4]+'</p>';
    });
  }
  return {pages,paths,route,resume,action,lessonStart,onward,mark,tutor,bindTutor,page,bind,prompt,modes};
}
