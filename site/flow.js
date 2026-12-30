// Illustrative state machines. Each stage describes who owns the next action
// and the typed messages in flight. Scrubbing replays the same decisions.
const FlowLab=(()=>{
  const react='react',team='orchestrator-workers';
  const supports=id=>id===react||id===team||FlowExamples.has(id);
  const node=(key,label,roleType,role)=>({
    key,label,role,color:agentColor('role-'+roleType),text:agentColor('text-'+roleType)
  });
  const send=(from,to,data,delay=0)=>({from,to,data,delay});
  const stage=(title,caption,focus,status,packets=[])=>({title,caption,focus,status,packets});

  function dinner(scenario){
    const people=[
      node('user','User','user','Specifies a goal and receives a recommendation. The user has not authorized a booking.'),
      node('agent','Agent','agent','Decides what information is missing, requests a search and checks the result against the goal.'),
      node('tool','Search tool','execute','Returns restaurant information for the requested query. The agent chooses what to do with it.')
    ];
    const steps=[
      stage('Receive the request','Find a nearby restaurant that will still be serving dinner at 8 pm.','user',['Asking','Listening','Ready'],[send('user','agent','Dinner at 8 pm')]),
      stage('Reason','The agent needs two facts. Which restaurant is nearby, and when does its kitchen close?','agent',['Waiting','Planning','Ready'])
    ];
    const restaurants=[['Ivy',scenario==='early'?7:9],['Olive',9]];
    let choice;
    for(const [name,close] of restaurants){
      const retry=name!=='Ivy';
      steps.push(stage(retry?'Act again':'Act',retry?'The agent rules out Ivy and asks for the next closest kitchen.':'The agent requests the closest restaurant and its kitchen hours.','agent',['Waiting','Searching','Looking up'],[send('agent','tool',retry?'Next closest':'Nearest kitchen')]));
      steps.push(stage('Observe',name+' is open until 10 pm, but its kitchen closes at '+close+' pm. The agent checks the kitchen time against 8 pm.','tool',['Waiting','Checking','Returning'],[send('tool','agent',name+' · '+close+' pm')]));
      if(close>8){choice=name;break;}
      steps.push(stage('Revise the plan','Dinner starts an hour after Ivy stops serving. The agent needs another search.','agent',['Waiting','Replanning','Ready']));
    }
    steps.push(stage('Answer',choice+' serves food until 9 pm, so the user can eat there at 8 pm. The agent recommends it without making a reservation.','agent',['Reading','Answering','Done'],[send('agent','user',choice+' · 9 pm')]));
    return {people,steps};
  }

  function repository(scenario){
    const workers=[
      node('code','Code worker','execute','Updates the setting in config.js. Reports the implementation change to the orchestrator.'),
      node('tests','Test worker','check','Updates fixtures and assertions in config.test.js. A failing test must be resolved before integration.'),
      node('docs','Docs worker','write','Updates the configuration examples in README.md. This role is only needed if the old name occurs there.')
    ];
    if(scenario==='small')workers.pop();
    const lead=node('lead','Orchestrator','agent','Inspects the repository, picks the workers, collects patches and checks the combined result.');
    const people=[lead,...workers],fail=scenario==='failure';
    const count=workers.length,all=state=>workers.map(()=>state);
    const file={code:'config.js',tests:'config.test.js',docs:'README.md'};
    const results=workers.map(w=>w.key==='tests'&&fail?'Failed':'Ready');
    const steps=[
      stage('Inspect','A search for max_len finds '+(count===2?'code and tests only. No documentation needs editing.':'code, tests and documentation. Each area needs a separate edit.'),'lead',['Inspecting',...all('Available')]),
      stage('Delegate','The orchestrator sends '+count+' assignments. Each worker gets one file and the same new setting name, limit.','lead',['Assigning',...all('Receiving')],workers.map((w,i)=>send('lead',w.key,file[w.key],.07*i))),
      stage('Work in parallel','Each worker edits its own file. The workers can run at the same time because their edits do not overlap.','workers',['Waiting',...all('Editing')]),
      stage('Collect results',fail?'Code and docs are ready. The test worker reports a fixture that still uses max_len.':'The orchestrator waits for every patch before combining the changes.','workers',['Collecting',...results],workers.map((w,i)=>send(w.key,'lead',results[i]==='Failed'?'Failed fixture':w.label.split(' ')[0]+' patch',[.18,0,.1][i])))
    ];
    if(fail){
      steps.push(stage('Reassign one task','The orchestrator keeps the completed patches and sends only the failed fixture back to the test worker.','lead',['Retrying','Ready','Fixing','Ready'],[send('lead','tests','Fix fixture')]));
      steps.push(stage('Check the fix','The test worker replaces the stale key, reruns its tests and sends back the corrected patch.','tests',['Collecting','Ready','Passed','Ready'],[send('tests','lead','Tests passed')]));
    }
    steps.push(stage('Integrate','The orchestrator combines all '+count+' patches and runs the full suite. The checks pass with the new name, limit.','lead',['Verified',...all('Done')]));
    return {people,steps};
  }

  const scenarios={
    react:[['early','First kitchen closes at 7 pm'],['late','First kitchen closes at 9 pm']],
    [team]:[['normal','Code, tests and docs'],['small','Code and tests only'],['failure','One test fails']]
  };
  const tones={tool:'execute',agent:'agent',lead:'agent',tests:'check',code:'execute',user:'user',sheet:'user',folder:'write',clock:'user',screen:'execute',shield:'check',ledger:'write',voice:'user'};
  function simulation(id,choice){
    if(id===react)return dinner(choice);
    if(id===team)return repository(choice);
    const {cast,layout,branches}=FlowExamples.get(id);
    const people=cast.map(({figure,label,description},i)=>({
      ...node('n'+i,label,tones[figure],description),figure
    }));
    return {people,layout,steps:branches[Number(choice)]};
  }
  function markup(id,icon){
    const example=FlowExamples.get(id);
    const options=example?example.options.map((text,i)=>[i,text]):scenarios[id];
    return `<section class="flow-lab ${example?'example-lab':id===react?'dinner-lab':'team-lab'}" aria-label="Interactive 3D example">
      <div class="flow-bar">
        <strong>${example?.title||(id===react?'Find dinner at 8 pm':'Rename max_len to limit')}</strong>
        <select id="scenario" aria-label="Change example scenario">${options.map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('')}</select>
        <button class="expand-lab" aria-label="Expand animation" title="Expand animation"></button>
      </div>
      <div class="flow-stage">
        <canvas aria-hidden="true"></canvas><div class="flow-labels"></div><div class="flow-messages" aria-hidden="true"></div>
        <span class="flow-tip">Select a role to inspect</span>
      </div>
      <div class="flow-caption" aria-live="polite"><div><span id="phase"></span><strong></strong><button aria-label="Close role details" hidden>×</button></div><p id="eventText"></p></div>
      <div class="transport">
        <button id="demoPlay"></button><button id="prevStep" aria-label="Previous step">${icon('back')}</button>
        <span id="stepCount"></span><button id="nextStep" aria-label="Next step">${icon('next')}</button>
        <div class="flow-time"><div></div><input type="range" aria-label="Scrub animation" min="0" max="1000" value="0"></div>
        <button class="flow-speed" title="Change playback speed" aria-label="Playback speed">1×</button>
        <button class="flow-reset" title="Restart example" aria-label="Restart example">↺</button>
      </div>
    </section><details class="flow-transcript"><summary>Read the illustrative example step by step</summary><ol></ol></details>`;
  }
  function explanation(id){
    if(FlowExamples.has(id))return '<p>'+FlowExamples.get(id).explanation+'</p>';
    return id===react?
      '<p>Change the first kitchen’s closing time to 9 pm and replay. The second search disappears because the first answer now satisfies the goal. There is one agent in this example. Search is a tool that provides observations.</p>'+
      '<p>To see a decision split across several agents, try <a href="#orchestrator-workers">Orchestrator and workers</a>.</p>':
      '<p>Switch to “Code and tests only” to remove the documentation task. Choose “One test fails” to see why the coordinator keeps the other two patches and requests just one correction.</p>'+
      '<p>Compare this with <a href="#react">ReAct</a>, where one agent decides whether to use a tool again.</p>';
  }
  let ready;
  function loadThree(){
    if(!ready)ready=new Promise(resolve=>{
      const script=document.createElement('script');
      script.src='assets/three/lab.min.js';
      script.onload=()=>resolve(window.LabThree);
      script.onerror=()=>{ready=null;resolve(null);};
      document.head.append(script);
    });
    return ready;
  }
  function mount(id,icon){
    const lab=document.querySelector('.flow-lab'),el=s=>lab.querySelector(s);
    const wrap=el('.flow-stage'),labels=el('.flow-labels'),range=el('.flow-time input');
    const play=el('#demoPlay'),prev=el('#prevStep'),next=el('#nextStep');
    const expand=el('.expand-lab'),scenario=el('#scenario');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let data,pos=0,speed=1,playing=false,pick=null,step=-1,stamp=0,frame,scene,disposed=false,onscreen=false,turn=0,drag;
    const index=()=>Math.min(data.steps.length-1,Math.floor(pos));
    function showCaption(){
      const current=data.steps[index()];
      const role=data.people.find(n=>n.key===pick);
      el('#phase').textContent=role?'Role':current.title;
      el('#phase').style.color=role?.text||'';
      const who=k=>data.people.find(n=>n.key===k).label;
      const route=current.packets.length===1?who(current.packets[0].from)+' → '+who(current.packets[0].to):
        current.packets.length&&data.layout?current.packets.map(m=>who(m.from)+' → '+who(m.to)).join(' · '):
        current.packets.length?(current.focus==='lead'?'Orchestrator → Workers':'Workers → Orchestrator'):'';
      el('.flow-caption strong').textContent=role?.label||route;
      el('#eventText').textContent=role?.role||current.caption;
      el('.flow-caption button').hidden=!role;
      labels.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===pick));
    }
    function sync(){
      const i=index(),s=data.steps[i];
      if(step!==i){
        step=i;messages(s);
        el('#stepCount').textContent=(i+1)+' / '+data.steps.length;
        prev.disabled=i===0;next.disabled=i===data.steps.length-1;
        labels.querySelectorAll('button').forEach((b,k)=>{
          b.querySelector('small').textContent=s.status[k];
          b.querySelector('i').hidden=s.title!=='Work in parallel'||!k;
          b.classList.toggle('busy',s.active?.includes(b.dataset.role)||s.focus===b.dataset.role||s.focus==='workers'&&k>0);
          b.classList.toggle('failed',['Failed','Blocked','Denied'].includes(s.status[k]));
          b.classList.toggle('passed',['Passed','Verified'].includes(s.status[k]));
          b.classList.toggle('retrying',s.status[k]==='Retrying');
        });
        range.setAttribute('aria-valuetext',(i+1)+' of '+data.steps.length+' · '+s.title);
        showCaption();
      }
      if(s.title==='Work in parallel'){
        labels.querySelectorAll('button i').forEach((bar,k)=>{
          if(!k)return;
          const progress=Math.min(1,(pos-i)/[1,.75,.94,.59][k]);
          bar.style.setProperty('--completion',progress*100+'%');
          const failed=progress===1&&scenario.value==='failure'&&k===2;
          bar.parentElement.classList.toggle('failed',failed);
          bar.previousElementSibling.textContent=progress===1?(failed?'Failed':'Ready'):'Editing';
        });
      }
      const ratio=pos/data.steps.length;
      range.value=Math.round(ratio*1000);
      lab.style.setProperty('--elapsed',ratio*100+'%');
    }
    function run(active){
      playing=active;
      stamp=0;
      if(active){pick=null;if(pos>=data.steps.length)pos=0;}
      sync();showCaption();
      play.innerHTML=playing?icon('pause')+'Pause':icon('play')+(pos===data.steps.length?'Replay':'Play');
      draw();
    }
    function inspect(key){
      pick=key===pick?null:key;
      animate(false);
    }
    function messages(s){
      const area=el('.flow-messages');
      if(data.layout){
        const badge=(message,cls,tone)=>{
          const span=document.createElement('span');
          span.className=cls;span.textContent=message;
          if(tone)span.style.setProperty('--tone',tone);
          return span;
        };
        const badges=s.packets.map(m=>{
          const from=data.people.find(n=>n.key===m.from),to=data.people.find(n=>n.key===m.to);
          const side=data.layout==='fork'?(from.key==='n1'||to.key==='n1'):
            (from.key==='n0'||to.key==='n0');
          const low=data.layout==='diamond'&&(from.key==='n2'||to.key==='n2');
          const failed=[from,to].some(n=>['Failed','Denied','Blocked'].includes(s.status[data.people.indexOf(n)]));
          const tag=badge(m.data,'packet '+(side?'left':'right')+(low?' low':''),failed?null:from.text);
          if(failed)tag.dataset.status='failed';
          return tag;
        });
        if(s.note)badges.push(badge(s.note,'msg-note'));
        area.replaceChildren(...badges);
        return;
      }
      const badges=s.packets.map(m=>{
        const direction=m.from==='user'?'ask':m.to==='user'?'return':m.to==='tool'?'act':'observe';
        const person=data.people.find(n=>n.key===(id===react?m.from:m.from==='lead'?m.to:m.from));
        const pos=id===react?direction:person.key;
        const tone=m.data==='Failed fixture'?'data-status="failed"':'style="--tone:'+person.text+'"';
        return '<span class="msg-'+pos+'" '+tone+'>'+m.data+'</span>';
      });
      const thought={'Reason':'Kitchen open at 8 pm?','Revise the plan':'7 pm is too early','Inspect':'Where is max_len used?','Integrate':'All checks passed'};
      if(thought[s.title])badges.push('<span class="msg-note" data-status="'+(s.title==='Integrate'?'passed':'note')+'">'+thought[s.title]+'</span>');
      area.classList.toggle('pair-only',data.people.length===3);
      area.innerHTML=badges.join('');
    }
    function select(){
      data=simulation(id,scenario.value);
      if(data.layout)lab.dataset.layout=data.layout;
      step=-1;pos=0;pick=null;turn=0;
      const transcript=lab.nextElementSibling;
      transcript.ontoggle=()=>{if(transcript.open&&playing)animate(false);};
      transcript.querySelector('ol').replaceChildren(...data.steps.map(s=>{
        const item=document.createElement('li');
        const role=key=>data.people.find(p=>p.key===key).label;
        const transfers=s.packets.map(m=>role(m.from)+' → '+role(m.to)+' ('+m.data+')');
        const states=data.layout?data.people.map((p,i)=>p.label+' ('+s.status[i]+')'):[];
        item.textContent=[s.title,s.caption,...transfers,...states].join(' · ');
        return item;
      }));
      labels.innerHTML=data.people.map(n=>`<button data-role="${n.key}" style="--tone:${n.text}"><b>${n.label}</b><small></small><i hidden></i></button>`).join('');
      labels.querySelectorAll('button').forEach(b=>b.onclick=()=>inspect(b.dataset.role));
      el('.flow-time div').innerHTML=data.steps.map(()=>'<i></i>').join('');
      scene?.arrange(data);
    }
    function draw(){
      if(!scene||disposed)return;
      const i=index();
      scene.paint(data.steps[i],pos-i,pos,pick,turn,reduce.matches);
    }
    function tick(now){
      if(disposed||!onscreen)return;
      if(playing&&!document.hidden&&!document.querySelector('dialog[open]')){
        if(stamp)pos+=Math.min(120,now-stamp)/4350*speed;
        if(pos>=data.steps.length){pos=data.steps.length;run(false);siteMetrics.finish?.();}
        else{sync();draw();}
      }
      stamp=now;
      if(playing)frame=requestAnimationFrame(tick);
    }
    function animate(active){
      cancelAnimationFrame(frame);run(active);
      if(active&&onscreen)frame=requestAnimationFrame(tick);
    }
    const visibility=new IntersectionObserver(([entry])=>{
      onscreen=entry.isIntersecting;
      cancelAnimationFrame(frame);stamp=0;
      if(onscreen&&playing)frame=requestAnimationFrame(tick);
    });
    const resize=new ResizeObserver(()=>{scene?.arrange(data);draw();});
    function seek(p){
      pos=Math.max(0,Math.min(data.steps.length,p));pick=null;animate(false);
    }
    play.onclick=()=>{if(!playing)siteMetrics.play?.();animate(!playing);};
    scenario.onchange=()=>{siteMetrics.scenario?.();select();animate(false);};
    prev.onclick=()=>seek(index()-1+.45);
    next.onclick=()=>seek(index()+1+.45);
    el('.flow-reset').onclick=()=>{turn=0;seek(0);};
    el('.flow-speed').onclick=e=>{
      speed=speed===2?.5:speed===.5?1:speed+.5;
      e.currentTarget.textContent=speed+'×';
    };
    range.onpointerdown=()=>animate(false);
    range.oninput=()=>seek(data.steps.length*Number(range.value)/1000);
    el('.flow-caption button').onclick=()=>inspect(null);
    // A local theater view also works in embedded webviews without fullscreen permissions.
    function theater(active){
      lab.classList.toggle('theater',active);
      document.body.classList.toggle('watching',active);
      const text=active?'Exit expanded view':'Expand animation';
      expand.setAttribute('aria-label',text);expand.title=text;
      expand.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="'+(active?'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')+'"/></svg>';
    }
    theater(false);expand.onclick=()=>theater(!lab.classList.contains('theater'));
    function keydown(e){
      if(!lab.classList.contains('theater'))return;
      if(e.key==='Escape')theater(false);
      if(e.key==='Tab'){
        const focusable=[...lab.querySelectorAll('button:not(:disabled):not([hidden]),select,input')];
        if(e.shiftKey&&e.target===focusable[0]){e.preventDefault();focusable.at(-1).focus();}
        if(!e.shiftKey&&e.target===focusable.at(-1)){e.preventDefault();focusable[0].focus();}
      }
    }
    document.addEventListener('keydown',keydown);
    const canvas=el('canvas');
    canvas.ondblclick=()=>{turn=0;draw();};
    canvas.onpointerdown=e=>{
      drag={x:e.clientX,y:e.clientY,turn};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!drag)return;
      turn=Math.max(-.85,Math.min(.85,drag.turn+(e.clientX-drag.x)*.01));
      draw();
    };
    canvas.onpointerup=e=>{
      if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
        const r=canvas.getBoundingClientRect();
        const id=scene?.hit(e.clientX-r.left,e.clientY-r.top);
        if(id||pick)inspect(id);
      }
      drag=null;
    };
    canvas.onpointercancel=()=>drag=null;
    select();sync();run(false);
    loadThree().then(three=>{
      if(disposed)return;
      scene=makeFlowScene(three,wrap,id===react);
      scene.arrange(data);
      resize.observe(wrap);visibility.observe(wrap);
      if(!pos&&!playing&&!pick){
        animate(false);
      }else draw();
    });
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);scene?.dispose();
      resize.disconnect();visibility.disconnect();
      document.removeEventListener('keydown',keydown);
      document.body.classList.remove('watching');
    };
  }
  return {supports,markup,mount,explanation,simulation};
})();
