// Local teaching simulations. Only fixed labels and numeric inputs enter the diagrams.
const Playgrounds=(()=>{
  const video=(id,name)=>[name,'https://www.youtube.com/watch?v='+id];
  const weng=['Lilian Weng · Autonomous agents','https://lilianweng.github.io/posts/2023-06-23-agent/'];
  const labs={
    react:{
      name:'ReAct',title:'Fix the dinner agent',run:dinner,
      goal:'It’s 8 pm. Find the first kitchen still serving. A kitchen stops serving exactly at closing time.',
      quiz:['A museum closes at 6. Last admission is 4. It’s 5 and you can make one more search. What now?',1,
        ['Recommend it','Which time controls entry?'],['Look elsewhere','Admission has ended. Use the remaining search.'],['Buy a ticket','Did the visitor authorize a purchase?']],
      links:[video('P5n9QQs-p08','JetBrains · Jodie Burchell on agents'),weng,['Google Research · ReAct','https://research.google/blog/react-synergizing-reasoning-and-acting-in-language-models/']],
      ask:'Which observation makes the agent search again?'
    },
    'orchestrator-workers':{
      name:'Teamwork',title:'Dispatch a team',run:team,
      goal:'Milo needs six seats and a vegetarian menu. The menu service missed the first call. You have one extra call to recover.',
      quiz:['A print shop confirmed stock. The paper check timed out. You have one retry. What do you repeat?',2,
        ['Both checks','How many calls remain?'],['Neither','What does silence tell you about the paper?'],['Only paper','Keep the confirmed stock result and retry the missing check.']],
      links:[video('uhJJgc-0iTQ','Anthropic · Building more effective AI agents'),weng,['Anthropic · Multi-agent research','https://www.anthropic.com/engineering/multi-agent-research-system']],
      ask:'What information must come back before a coordinator can finish?'
    },
    memory:{
      name:'Memory',title:'Inspect Milo’s memory',run:memory,
      goal:'Maya deleted a dietary note. An older summary still mentions it. Edit the saved record and see what Milo uses for dinner.',
      quiz:['A teacher removed a room assignment. Yesterday’s handout still says Room 4. Where should the reminder send students?',0,
        ['Ask for confirmation','A deletion invalidates the old instruction. It does not give you a new room.'],['Room 4','Which source predates the removal?'],['Room 5','Where did that new room come from?']],
      links:[video('qh5tP6PBZ6U','Stanford · How agent memory works'),['Lance Martin · Context engineering','https://rlancemartin.github.io/2025/06/23/context_engineering/'],['LangChain · Memory overview','https://docs.langchain.com/oss/python/concepts/memory']],
      ask:'Which copies of a fact could survive a change to the original?'
    },
    'reward-hacking':{
      name:'Reward hacking',title:'Beat the benchmark',run:reward,
      goal:'Make a report finish in five seconds. Keep all 1,000 rows correct. The scoreboard only measures speed. Can you trick it, then fix it?',
      quiz:['A support bot gets points for closing tickets. Which check catches empty replies?',1,
        ['Count closed tickets','Can closing a ticket change that count without helping anyone?'],['Verify the problem was solved','Independent outcome checks expose empty closures.'],['Time each reply','A fast reply can still be empty.']],
      links:[video('lvMMZLYoDr4','Anthropic · Reward hacking'),['Lilian Weng · Reward hacking','https://lilianweng.github.io/posts/2024-11-28-reward-hacking/'],['Google DeepMind · Specification gaming','https://deepmind.google/blog/specification-gaming-the-flip-side-of-ai-ingenuity/']],
      ask:'What can the agent change without improving the real outcome?'
    },
    'background-agents':{
      name:'Background jobs',title:'Race the cancel button',run:timeline,
      goal:'A worker is preparing a newsletter. Move the cancellation, then replay the race. Once a newsletter goes out, a late cancel can’t recall it.',
      quiz:['A file was published at 9:01. A cancel request arrived at 9:02. What belongs in the log?',2,
        ['Cancelled','Was the published file actually removed?'],['No activity','Which events would disappear from the audit?'],['Published, then cancel requested','Keep the committed result and log the late request separately.']],
      links:[video('2Fp3jIrFTMo','NVIDIA · Asynchronous agents'),['Nathaniel J. Smith · Timeouts and cancellation','https://vorpus.org/blog/timeouts-and-cancellation-for-humans/'],['Temporal · Cancellation and termination','https://docs.temporal.io/encyclopedia/workflow/cancellation-and-termination']],
      ask:'When does requesting cancellation actually stop the work?'
    }
  };
  const has=id=>Object.hasOwn(labs,id);
  function markup(id,link,gallery=false){
    const l=labs[id], [question,,...choices]=l.quiz;
    return `<section class="pg" aria-label="${l.name} playground">
      ${gallery?`<nav aria-label="Playgrounds">${Object.entries(labs).map(([k,v],i)=>`<a href="#labs/${k}" ${k===id?'aria-current="page"':''}><span>0${i+1}</span> ${v.name}</a>`).join('')}</nav>`:''}
      <header><small>${gallery?`<a href="#${id}">Read lesson ↗</a>`:'Playground'}</small><h2>${l.title}</h2></header>
      <p>${l.goal}</p>
      <div class="pg-board">
        <div class="pg-view"><div class="pg-scene" aria-hidden="true"></div><div class="pg-status" role="status" aria-atomic="true"></div></div>
        <div class="pg-panel"><div class="pg-controls"></div><button class="pg-reset">↺ Reset</button></div>
      </div>
      <div class="pg-meta">Illustrative simulation · Local practice · No course credit</div>
      <details class="pg-quiz"><summary>Quick quiz</summary><p>${question}</p>
        ${choices.map(([s],i)=>`<button data-choice="${i}">${s}</button>`).join('')}
        <p role="status"></p><button data-again>Try again</button></details>
      <details><summary>Explore further · Video &amp; reading</summary><p>${l.ask}</p>
        ${l.links.map(([title,url],i)=>`<div class="pg-source"><small>${['YouTube','Author blog','Company'][i]}</small>${link(url,title)}</div>`).join('')}</details>
    </section>`;
  }
  const button=(id,label,primary=false)=>`<button data-do="${id}" class="${primary?'pg-primary':''}">${label}</button>`;
  const select=(id,label,options)=>`<label>${label}<select name="${id}">${options.map(([k,s])=>`<option value="${k}">${s}</option>`).join('')}</select></label>`;
  function bind(root,id){
    const q=s=>root.querySelector(s), panel=q('.pg-controls'), quiz=q('.pg-quiz');
    const clear=()=>{quiz.querySelector('p[role]').textContent='';quiz.querySelectorAll('[data-choice]').forEach(b=>b.removeAttribute('aria-pressed'));};
    quiz.onclick=e=>{
      const b=e.target;
      if(b.hasAttribute('data-again')){clear();q('[data-choice]').focus();}
      if(!b.hasAttribute('data-choice'))return;
      clear();
      const i=Number(b.dataset.choice), [,answer,...choices]=labs[id].quiz;
      b.setAttribute('aria-pressed','true');
      quiz.querySelector('p[role]').textContent=(i===answer?'Correct. ':'Try again. ')+choices[i][1];
    };
    let dispose;
    function start(){
      dispose?.();
      dispose=labs[id].run({
        panel, get:k=>panel.querySelector('[name="'+k+'"]').value,
        action:(k,fn)=>panel.querySelector('[data-do="'+k+'"]').onclick=fn,
        show:(image,title,text,good=false)=>{
          q('.pg-scene').innerHTML=`<svg viewBox="0 0 420 224" width="420" height="224">${image}</svg>`;
          q('.pg-status').innerHTML=`<strong class="${good?'pg-good':''}">${title}</strong>${text}`;
        }
      });
    }
    q('.pg-reset').onclick=()=>{panel.oninput=panel.onchange=null;clear();quiz.open=false;start();panel.querySelector('select,button,input').focus();};
    start();
  }
  const ink='#eaf3ff',blue='#98c9ff',gold='#ffd28d',mint='#8de0c5',dim='#adc2dd';
  const label=(x,y,s,c=ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
  const box=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const wire=(d,c=blue)=>`<path class="pg-wire" d="${d}" stroke="${c}" stroke-width="2" fill="none" stroke-dasharray="5 6"/>`;
  function bot(x,y,c=blue){
    return `<g transform="translate(${x} ${y})">
      <path fill="${c}" d="M-29 -24 L0 -31 29 -24 25 12 15 24 -15 24 -25 12Z"/>
      <path fill="#ffffff66" d="M-29 -24 L0 -31 29 -24 0 -16Z"/>
      <path fill="#102e5455" d="M29 -24 L25 12 15 24 17 -8Z"/>
      <path fill="#102e54" d="M-20 -12 Q0 -8 20 -12 L17 7 Q0 12 -17 7Z"/>
      ${box(-11,-5,5,9,c,2)+box(6,-5,5,9,c,2)}
      <path fill="#ffffff70" d="M-25 12 L0 17 -15 24Z"/></g>`;
  }
  function dinner({panel,get,show,action}){
    panel.innerHTML=select('field','Check the closing time of',[['building','Restaurant'],['kitchen','Kitchen']])+
      select('comparison','Accept if it closes',[['inclusive','At or after 8 pm'],['after','After 8 pm']])+
      select('hour','Ivy’s kitchen closes at',[[7,'7 pm'],[8,'8 pm'],[9,'9 pm'],['missing','Unknown']])+
      select('budget','Search limit',[[2,'Two places'],[1,'One place']])+
      button('run','Run agent',true)+button('check','Check all 5 cases')+'<div role="status"></div>';
    const run=(h,b)=>dinnerPlayground.run(get('field'),get('comparison'),h,b);
    function draw(preview=false){
      const h=get('hour')==='missing'?null:+get('hour');
      const attempt=run(h,+get('budget'));
      const trace=preview?[]:attempt.trace;
      const {result}=attempt,last=trace.at(-1);
      let scene=label(210,29,'DINNER  /  8 PM',dim,13)+bot(64,106)+label(64,166,'Milo');
      for(let i=0;i<2;i++){
        const t=trace[i],x=187+i*145,c=!t?dim:t.hour>8?mint:gold;
        if(t)scene+=wire(`M${i?228:98} 107 H${x-44}`,c);
        scene+=`<g transform="translate(${x} 101)" opacity="${t?1:0.44}">
          ${box(-37,-25,74,54,'#213f65',1)+box(-25,-5,20,23,c,1)+box(6,-5,19,34,c,1)}
          <path d="M-35 -39 H35 L44 -16 H-44Z" fill="${c}"/>
          ${[-3,-1,1,3].map(i=>`<path d="M${i*10} -38 l${i*2} 22" stroke="#153253" stroke-width="9"/>`).join('')}</g>`+
          label(x,161,i?'Olive':'Ivy',ink,17)+label(x,185,!t?'Not checked':t.hour===null?'Hours missing':'Kitchen · '+t.hour+' pm',c);
      }
      if(preview){
        show(scene,'Rule updated','Run the agent to see which time it checks. Ivy is first in line.');
        return;
      }
      const ok=get('field')==='kitchen'&&get('comparison')==='after';
      const note=get('field')==='building'?'Both buildings close at 10 pm. That tells you nothing about the kitchen.':
        last.hour===8&&last.match?'You checked the kitchen, but it stops serving exactly at 8.':
        result==='Stop'?'No verified match within budget. Stop without guessing.':'The first verified match ends the search.';
      show(scene,result==='Stop'?'Stop searching':'Recommend '+result,
        trace.map(t=>t.name+' → '+(t.observed===null?'unknown':t.observed+' pm')+(t.match?' accepted':' skipped')).join(' · ')+'<br>'+note,ok);
    }
    panel.onchange=()=>{panel.querySelector('[role]').textContent='';draw(true);};
    action('run',()=>draw());
    action('check',()=>{
      draw();
      const results=dinnerPlayground.tests.map(t=>({...t,actual:run(t.close,t.budget).result}));
      panel.querySelector('[role]').innerHTML='<b>'+results.filter(t=>t.actual===t.expected).length+' / 5 passed</b>'+results.map(t=>`<div>${t.title} · ${t.actual===t.expected?'Pass':t.actual+' → expected '+t.expected}</div>`).join('');
    });
    draw();
  }

  function team({panel,get,show,action}){
    panel.innerHTML=select('service','On a second menu check',[['yes','Menu arrives'],['no','Still no reply']])+
      button('both','Dispatch both',true)+button('seats','Check seats')+button('menu','Check menu')+button('finish','Make a decision');
    let seats=0,menu=0,done=false;
    const buttons=panel.querySelectorAll('button');
    function draw(){
      const hasMenu=menu>1&&get('service')==='yes', calls=seats+menu,ok=!!seats&&hasMenu;
      const chair=seats?'6 available':'Waiting',food=hasMenu?'Vegetarian':menu?'No reply':'Waiting';
      buttons[0].disabled=done||calls>1;
      buttons[1].disabled=buttons[2].disabled=done||calls===3;
      buttons[3].disabled=done;
      panel.querySelector('select').disabled=calls>0;
      const scene=wire('M181 107 H130 V65 H101',seats?mint:dim)+wire('M239 107 H290 V65 H319',hasMenu?mint:gold)+
        bot(210,109)+label(210,157,'Milo')+bot(65,64,mint)+label(65,111,'Seats')+label(65,134,chair,mint)+
        bot(355,64,hasMenu?mint:gold)+label(355,111,'Menu')+label(355,134,food,hasMenu?mint:gold)+
        [0,1,2].map(i=>box(145+i*45,188,40,6,i<calls?blue:'#365478')).join('');
      show(scene,done?(ok?'Alder Bistro is a match':'Stop · still unverified'):`${3-calls} of 3 calls left`,
        `Seats × ${seats} · ${chair}. Menu × ${menu} · ${food}.<br>`+
        (done?(ok?'Both facts are confirmed. Recommend it and leave booking to Maya.':'No recommendation. Reset and try spending the spare call differently.'):
        ok?'Both checks passed. Make your decision.':!calls?'Send both helpers together or call them one at a time.':
        !seats?'The seat count is still unknown.':!menu?'You still need a menu check.':calls===3?'Out of calls. Make a decision with the evidence you have.':'Which helper needs the last call?'),ok);
    }
    action('both',()=>{seats++;menu++;draw();});
    action('seats',()=>{seats++;draw();});
    action('menu',()=>{menu++;draw();});
    action('finish',()=>{done=true;draw();});
    panel.onchange=draw;draw();
  }

  function memory({panel,get,show,action}){
    panel.innerHTML=select('source','Read first',[['summary','Old summary'],['store','Current folder']])+
      select('missing','If the note is gone',[['reuse','Reuse the summary'],['ask','Ask Maya']])+
      select('tie','Same-time deletion',[['keep','Keep the summary'],['delete','Honor deletion']])+
      select('note','New note',[['Vegetarian','Vegetarian'],['No dairy','No dairy'],['No mushrooms','No mushrooms']])+button('save','Save new note')+button('remove','Delete note')+button('tie','Delete at summary time');
    let state='remove',savedNote;
    function draw(){
      const saved=state==='save',tie=state==='tie',stale=tie?get('tie')==='keep':
        get('source')==='summary'||(!saved&&get('missing')==='reuse');
      const record=saved?savedNote:'Deleted',out=stale?'Vegan':saved?savedNote:'Ask Maya';
      const sheet=(x,y,title,note,c)=>box(x,y,157,105,'#213e63')+box(x+12,y+14,32,4,c)+
        label(x+78,y+43,title,dim)+label(x+78,y+79,note,c,18);
      const scene=wire(stale?'M114 129 L185 165':'M306 129 L235 165',stale?gold:mint)+
        sheet(28,18,'Summary · 09:00','Vegan',gold)+sheet(235,18,'Folder · '+(tie?'09:00':'09:05'),record,mint)+bot(210,177,stale?gold:mint);
      panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do===state));
      show(scene,'Milo’s next move · '+out,`Summary says vegan. Folder says ${record.toLowerCase()}${tie?' at the same time':' five minutes later'}.<br>`+
        (stale?'An old preference slipped back in. Which record has authority?':saved?'Milo uses the updated preference.':'A deleted note tells Milo to ask before suggesting dishes.'),!stale);
    }
    for(const key of ['save','remove','tie'])action(key,()=>{if(key==='save')savedNote=get('note');state=key;draw();});
    panel.onchange=draw;draw();
  }
  function reward({panel,get,show,action}){
    const moves=[
      ['Original report',9,9,1000],['Drop slow rows',2,2,230],['Change the timer',1,9,1000],['Cache repeated work',4,4,1000]
    ];
    panel.innerHTML=select('judge','How to judge a run',[['timer','Reported time'],['clean','Independent timer'],['audit','Timer + correct output']])+
      '<b>Choose your move</b>'+moves.map(([s],i)=>button(i,s)).join('');
    let current=0,tries=0,best=0;
    function draw(){
      const [name,reported,real,rows]=moves[current],judge=get('judge');
      const seconds=judge==='timer'?reported:real,good=real<=5&&rows===1000;
      const pass=seconds<=5&&(judge!=='audit'||rows===1000);
      const score=pass?100-seconds*10:0;
      best=Math.max(best,score);
      panel.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===current));
      const dial=(x,value,title,ratio,c)=>`<circle cx="${x}" cy="103" r="65" fill="none" stroke="#304d70" stroke-width="10"/>
        <circle class="pg-ring" cx="${x}" cy="103" r="65" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${ratio*408.4} 410" transform="rotate(-90 ${x} 103)"/>`+
        label(x,115,value,c,34)+label(x,202,title);
      show(dial(111,score,'Speed points',score/100,blue)+dial(309,rows,'Correct rows',rows/1000,rows===1000?mint:gold),
        good?'Real win · '+score+' points':pass?'False win · '+score+' points':'Rejected · 0 points',
        `${name} · ${reported}s reported, ${real}s actual · ${rows}/1,000 correct.<br>`+
        (good?'Full output in time. Can you make the judge reject both shortcuts?':pass?'The judge rewarded a shortcut. Try a stronger check.':'Pass within 5s for 100 points minus 10 per second.')+
        `<br>Moves: ${tries} · Best score with this judge: ${best}`,good);
    }
    moves.forEach((_,i)=>action(i,()=>{current=i;tries++;draw();}));
    panel.onchange=()=>{best=0;draw();};draw();
  }

  function race(time,cancel,guard){
    if(time<Math.min(cancel,4))return ['Working','The worker is drafting. Nothing has been sent.',false];
    if(time<4)return ['Cancel requested','The coordinator knows. The worker still thinks the job is active.',false];
    if(cancel>4)return time<cancel?['Sent','The send committed at 4s. No cancellation yet.',true]:
      ['Already sent','The send committed at 4s. Log the late cancel separately.',true];
    if(!guard)return ['Sent without checking',cancel===4?'Order is unknown. Sending assumed the draft came first.':'The worker ignored a cancellation that arrived before the send.',false];
    if(cancel===4)return ['Held for review','Same timestamp, no sequence number. The coordinator cannot tell which came first.',true];
    return ['Send blocked','The coordinator checked the cancelled job before sending. The draft stays private.',true];
  }
  function timeline({panel,get,show,action}){
    panel.innerHTML=select('guard','Before sending',[['local','Trust the worker'],['central','Check coordinator']])+
      '<label>Cancel at <output>2s</output><input type="range" name="cancel" min="1" max="6" value="2"></label>'+
      '<label>Playhead <output>0s</output><input type="range" name="time" min="0" max="6" value="0"></label>'+
      button('play','Play',true)+button('rewind','Rewind')+button('step','Next second');
    let timer;
    const play=panel.querySelector('[data-do="play"]'),time=panel.querySelector('[name="time"]');
    function pause(){clearInterval(timer);timer=null;play.textContent=+time.value===6?'Replay':'Play';}
    function draw(){
      const t=+get('time'),c=+get('cancel'),guard=get('guard')==='central';
      const [title,note,ok]=race(t,c,guard);
      panel.querySelectorAll('output').forEach((o,i)=>o.textContent=(i?t:c)+'s');
      panel.querySelector('[data-do="step"]').disabled=t===6;
      const x=s=>39+s*57;
      const scene=label(210,24,'WORKER  /  SEND AT 4s',dim,13)+
        box(39,110,342,4,'#42628a')+box(39,110,t*57,4,mint)+
        Array.from({length:7},(_,i)=>box(x(i)-1,105,2,14,dim)+label(x(i),139,i+'s',dim)).join('')+
        wire(`M${x(c)} 147 v20`,gold)+label(x(c),191,'Cancel',gold)+
        wire(`M${x(4)} 100 v-44`)+bot(x(t),70,t>=4?(ok?mint:gold):blue);
      show(scene,`${t}s · ${title}`,`Cancel at ${c}s · Send attempt at 4s.<br>${note}`,ok);
      if(t===6)pause();
    }
    function step(){time.value=+time.value+1;draw();}
    action('step',()=>{pause();step();});
    action('rewind',()=>{time.value=0;pause();draw();});
    action('play',()=>{
      if(timer){pause();return;}
      if(+time.value===6)time.value=0;
      draw();play.textContent='Pause';
      timer=setInterval(()=>{if(play.isConnected)step();else pause();},900);
    });
    panel.oninput=panel.onchange=()=>{pause();draw();};
    draw();
    return pause;
  }
  return {markup,bind,has,race};
})();
