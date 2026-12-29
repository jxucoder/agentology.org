const palette=Object.fromEntries(['Agent','Model','Benchmark','Paper','Party','Event','Topic','Exit','Notice','Record','Line','Focus','Bg'].map(key=>[key,agentColor('atlas-'+key.toLowerCase())]));
const names={phase1:'Vend I',phase2:'Vend II',shopkeeper1:'Shopkeeper I',shopkeeper2:'Shopkeeper II',sonnet37:'Sonnet 3.7',sonnet4:'Sonnet 4',sonnet45:'Sonnet 4.5',launch:'Codex preview',sw:'SWE-agent',paper_trans:'Transformer',paper_react:'ReAct',paper_cot:'Chain of thought',paper_generative:'Generative Agents',paper_rag:'RAG',paper_lora:'LoRA',paper_dpo:'DPO'};
const ordered=['gptFour','claudius','alphaGo','codex','openai','deepmind','anthropic','code','verifiedB','rOne','sweB','gemPro','q3Model','paper_trans','mmluB','devinBot','remoteAgent','sonnet37','simaBot','siriBot','elizaBot','operatorBot','aiScientist','google','voyagerBot','shakeyBot','paper_react','deepblue','five','osB','gptThree','bertModel','ciceroBot','gpqaB','cliBot','webGPT','llamaThree','webB','pro25','pro3','meta','rtTwo','t5Model'];
// Use the same 2r padding as the glass sprites so every glyph shares a hit target.
function emblem(mark,tone){
  const image=new Image();
  const tile=document.createElement('canvas');
  tile.width=tile.height=192;
  const c=tile.getContext('2d');
  image.onload=()=>{
    c.drawImage(sphere(tone),0,0);
    c.beginPath();c.arc(96,96,42,0,TAU);
    const frost=c.createLinearGradient(80,57,112,135);
    frost.addColorStop(0,'#fffffff7');frost.addColorStop(.7,'#e6f0f6db');frost.addColorStop(1,'#ffffffef');
    c.fillStyle=frost;c.fill();c.clip();
    const size=72/Math.max(image.naturalWidth,image.naturalHeight);
    const width=image.naturalWidth*size,height=image.naturalHeight*size;
    c.drawImage(image,96-width/2,96-height/2,width,height);
    tile.loaded=true;
  };
  image.src='marks/'+mark;
  return tile;
}
function modelCrystal(){
  const tile=document.createElement('canvas');
  tile.width=tile.height=192;
  const c=tile.getContext('2d'),tone=palette.Model;
  c.translate(96,96);
  const corners=[[0,-56],[43,-22],[43,22],[0,56],[-43,22],[-43,-22]];
  c.beginPath();
  for(const point of corners)c.lineTo(...point);
  c.closePath();c.fillStyle=tone+'6b';c.shadowColor=tone;c.shadowBlur=22;c.fill();
  c.shadowBlur=0;c.strokeStyle=palette.Event;c.lineWidth=3;c.stroke();
  const faces=[palette.Event+'bc',tone,palette.Bg+'80',palette.Bg+'44',palette.Event+'55',palette.Event+'df'];
  corners.forEach(([x,y],i)=>{
    c.beginPath();c.moveTo(-7,-9);c.lineTo(x,y);c.lineTo(...corners[(i+1)%6]);
    c.fillStyle=faces[i];c.fill();
  });
  return tile;
}
const crystal=modelCrystal();
const emblems=Object.fromEntries(Object.entries(entityMarks).map(([id,file])=>[id,emblem(file,palette[type(id)])]));

const nodes=ids.map((id,index)=>{
  const [baseX,baseY,z]=layout[id];
  const text=names[id]||title(id);
  const color=kind(id)==='Notice'?palette.Notice:isExit(id)?palette.Exit:palette[type(id)]||palette.Record;
  const main=['Model','Agent','Party','Benchmark'].includes(type(id));
  return {id,seed:index+1,logo:emblems[id],model:type(id)==='Model',phase:index*2.4,x:0,y:0,baseX,baseY,z,text,color,main,r:1,alpha:1,priority:ordered.includes(id)?ordered.indexOf(id):100-relations[id].length};
});
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const links=ids.flatMap(id=>relations[id].filter(e=>!e.incoming).map(e=>[byId[id],byId[e.id],e.key]));
const lenses={'All records':()=>true,'Agents':id=>type(id)==='Agent','Models':id=>type(id)==='Model','Benchmarks':id=>type(id)==='Benchmark','Papers':id=>type(id)==='Paper','Retirements':isExit,'GPT-4 lifecycle':id=>id==='gptFour'};
let life=false,visible=[],shownLinks=[],labels=[],adjacent=new Set(),lastActive,layoutChanged=true;
let yaw=0,pitch=0,magnify=1,panX=0,panY=0;
const camera={x:0,y:0,z:1};
function resetCamera(){yaw=0;pitch=0;magnify=1;panX=0;panY=0;layoutChanged=true;}
let viewEdges=[],currentEdges=[],retirements=false;
function setLens(key){
  stopHistory();
  $$('#key button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===key));
  const selector=$('#lens');selector.value=key;
  life=key==='GPT-4 lifecycle';
  retirements=key==='Retirements';
  const matches=new Set(entityIds.filter(lenses[key]));
  viewEdges=entityEdges.filter(e=>retirements?isExit(e.record):matches.has(e.from)||matches.has(e.to));
  const inView=new Set(matches);
  for(const e of viewEdges){
    inView.add(e.from);inView.add(e.to);inView.add(e.record);
  }
  if(key==='All records')for(const id of collection)inView.add(id);
  if(life){
    for(const e of relations.gptFour)inView.add(e.id);
    for(const id of inView){
      if(id!=='gptFour'&&type(id)!=='Event')inView.delete(id);
      else matches.add(id);
    }
  }
  const cohort=nodes.filter(n=>inView.has(n.id));
  const filtered=key!=='All records';

  for(const n of nodes){
    n.inLens=inView.has(n.id);
    n.key=matches.has(n.id)||retirements&&inView.has(n.id);
    n.priorityView=n.priority+(n.key?0:200);
    n.mainView=filtered?n.key:n.main;
  }
  $('#graph .heading h2').textContent=life?'GPT-4 lifecycle':'Knowledge graph';
  $('#graph .heading p').textContent=life?'Clockwise from launch · Select a date for scope':'Drag to rotate · Size reflects PageRank and links';
  const x0=Math.min(...cohort.map(n=>n.baseX)),x1=Math.max(...cohort.map(n=>n.baseX));
  const y0=Math.min(...cohort.map(n=>n.baseY)),y1=Math.max(...cohort.map(n=>n.baseY));
  for(const n of cohort){
    n.bx=(n.baseX-(x0+x1)/2)*2/(x1-x0);
    n.by=(n.baseY-(y0+y1)/2)*2/(y1-y0);
  }
  if(life){
    const dates=cohort.filter(n=>n.id!=='gptFour').sort((a,b)=>when(a.id).localeCompare(when(b.id)));
    byId.gptFour.bx=byId.gptFour.by=0;
    dates.forEach((n,i)=>{
      const angle=TAU*i/dates.length-PI/2;
      n.bx=cos(angle)*.74;
      n.by=sin(angle)*.83;
    });
  }
  hover=null;resetCamera();lastActive=undefined;
  refreshScale();
}
function updateSnapshot(date){
  const known=id=>firstSeen[id]<=date;
  currentEdges=life?[]:viewEdges.filter(e=>e.date<=date);
  const connected=new Set(currentEdges.flatMap(e=>[e.from,e.to]));
  const activity=activityAt(date,currentEdges);
  for(const n of nodes){
    const wasVisible=n.show;
    n.show=n.inLens&&known(n.id)&&(life||entities.has(n.id)&&
      (connected.has(n.id)||n.key&&!retirements));
    if(!n.show){n.alpha=0;n.body=null;n.size=0;}
    n.arrival=playing&&!reduce.matches?(wasVisible?n.arrival:0):1;
    n.settling=playing&&!cinema&&wasVisible&&n.show&&!reduce.matches;
  }
  visible=nodes.filter(n=>n.show);
  shownLinks=life?links.filter(([a,b])=>a.show&&b.show):
    currentEdges.map(e=>[byId[e.from],byId[e.to],e.record]);
  rankSnapshot(visible,shownLinks);
  for(const n of visible){
    // Compare each score to the mean of the current view.
    const weight=Math.min(6,Math.log2(1+n.rank*visible.length));
    const base=n.logo?(organizationMarks[n.id]?10:7):n.mainView?3.5:type(n.id)==='Paper'?2:1;
    n.targetSize=n.key?base+weight*(n.mainView?2.65:1.5):1.4+weight*.55;
    if(n.key&&!life)n.targetSize+=7*smooth((weight-1.5)/3.5);
    if(n.logo&&!n.key)n.targetSize=9+weight*2;
    if(n.logo)n.targetSize*=1.25;
    // Reward direct links in this snapshot without letting one hub fill the view.
    n.activity=activity.get(n.id);
    n.trend=1;
    if(!life&&n.key&&(n.model||type(n.id)==='Agent')){
      n.targetSize+=(n.model?21:16)*n.degree/(n.degree+4);
      if(!retirements){
        const {now,before}=n.activity||{now:0,before:0};
        n.trend=now ? 1 : before ? .65 : .54;
        n.targetSize*=now?1+.1*min(3,now):.82;
      }
    }
    if(!n.size||reduce.matches||paused||life)n.size=n.targetSize;
  }
  if(!life)resetForces(visible,shownLinks,reduce.matches||paused);
  updateTrends();
  $('#counts').textContent=visible.length+(life?' records':' entities')+'  /  '+shownLinks.length+' links';
  const empty=$('#firstMatch');
  empty.hidden=visible.length>0||!steps.length;
  if(!empty.hidden)empty.textContent='Jump to the first milestone · '+friendlyDate(stops[steps[0]].id)+' →';
  labels=[];hover=null;layoutChanged=true;lastActive=undefined;
}
function setupNetwork(){
  fillOptions($('#lens'),Object.keys(lenses).map(k=>[k,k]));
  $('#lens').options[0].textContent='All entities';
  $('#lens').onchange=e=>{dismiss();setLens(e.target.value);};
  $('#key').innerHTML=Object.entries({Agents:'Agent',Models:'Model',Benchmarks:'Benchmark',Papers:'Paper',Retirements:'Exit'}).map(([key,k])=>
    '<button data-filter="'+key+'" style="--tone:'+palette[k]+'">'+key+'</button>').join('');
  $('#key').onclick=e=>{const name=e.target.dataset.filter;if(name)setLens($('#lens').value===name?'All records':name);};
  setLens('All records');
}

function neighborsOf(id){
  return new Set(shownLinks.flatMap(([a,b])=>a.id===id?[b.id]:b.id===id?[a.id]:[]));
}
function updateTrends(){
  const eligible=visible.filter(n=>n.key&&n.activity);
  const lead=eligible.filter(n=>n.activity.now).sort((a,b)=>b.activity.now-a.activity.now||b.rank-a.rank)[0];
  const change=n=>n.activity.now-n.activity.before;
  const fading=eligible.filter(n=>n!==lead&&change(n)<0).sort((a,b)=>change(a)-change(b))[0];
  $('#trends').hidden=life||retirements||(!lead&&!fading);
  for(const [key,n] of [['leading',lead],['fading',fading]]){
    const button=$('#'+key);
    button.hidden=!n;
    if(!n)continue;
    button.dataset.id=n.id;
    const {now,before}=n.activity;
    button.title=title(n.id)+' · '+before+' → '+now+' new links in consecutive 12-month periods, excluding notices and retirements';
    playbackText(button.querySelector('b'),n.text);
    button.querySelector('small').textContent=before+' → '+now;
  }
}
function project(dt){
  if(!life&&!active&&!drag&&!paused&&!reduce.matches&&(!hover||cinema)){
    advanceForces(dt);
    yaw+=dt*(cinema?.23:.055);
    layoutChanged=true;
  }
  const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
  const f=active&&byId[active].show&&byId[active],focus=Boolean(f);
  if(lastActive!==active){
    adjacent=f?neighborsOf(active):new Set();
    lastActive=active;layoutChanged=true;
  }
  const ease=reduce.matches?1:1-Math.exp(-dt*6.4);
  const zoom=focus?Math.max(2,magnify):magnify;
  const width=w*(mobile?.415:.43);
  const top=life||mobile||w<950?graphTop:graphTop-60,bottom=graphBottom;
  const height=Math.max(40,(bottom-top)*.46);
  const globeRadius=min(w*.525,height*1.38);
  if(layoutChanged){
    for(const n of visible){
      if(!life){
        const {x:u,y:v,z:q}=n.body;
        const x=u*ca+q*sa,z=q*ca-u*sa;
        const front=z*cb+v*sb;
        n.front=clamp(.5+front*.67);
        n.depth=.42+.7*n.front;
        n.px=x*globeRadius;n.py=(v*cb-z*sb)*globeRadius;
        n.near=adjacent.has(n.id);
        continue;
      }
      n.front=1;
      const X=n.bx*width,Y=n.by*height;
      const Z=n.z*Math.min(w,h)*(life?.075:.39);
      const x=X*ca+Z*sa,z=Z*ca-X*sa,y=Y*cb-z*sb;
      n.depth=1/(1-(z*cb+Y*sb)/Math.max(w,h)*.46);
      n.px=x*n.depth;n.py=y*n.depth;
      n.near=adjacent.has(n.id);
    }

    layoutChanged=false;
  }
  const shift=focus&&!mobile?panel.offsetWidth*.5:0;
  camera.z=mix(camera.z,zoom,ease);
  camera.x=mix(camera.x,focus?-f.px*zoom-shift:panX,ease);
  camera.y=mix(camera.y,focus?-f.py*zoom-(mobile?h*.31:0):panY,ease);
  const radius=Math.min(mobile?w*.295:(w-2*shift)*.27,mobile?h*.13:h*.25);
  let next=0;
  for(const n of visible){
    let x=w*.5+camera.x+n.px*camera.z,y=(focus?h*.52:(top+bottom)/2)+camera.y+n.py*camera.z;
    // Spread the neighborhood into rings when the user inspects a high-degree node.
    if(focus&&n.near){
      const step=next++,limit=mobile?7:13,ring=Math.floor(step/limit);
      const a=TAU*(step%limit)/Math.min(limit,adjacent.size-ring*limit)-PI*.5+ring*.43;
      const r=radius*(1+ring*.34);
      x=w*.5-shift+cos(a)*r*(mobile?1:1.15);
      y=h*(mobile?.23:.54)+sin(a)*r;
    }
    const speed=focus&&n.near||n.wasNear||n.settling?ease:1;
    n.arrival=Math.min(1,n.arrival+dt*(cinema?1.7*sqrt(rate):5));
    n.x=mix(n.x,x,speed);n.y=mix(n.y,y,speed);
    const moving=abs(n.x-x)+abs(n.y-y)>.5;
    n.wasNear=focus&&n.near||n.wasNear&&moving;
    n.settling=n.settling&&moving&&!drag;
    n.alpha=focus?(n.near||n===f?1:.09):n.key||n.logo?1:.48;
    if(focus&&(n.near||n===f))n.depth=1;
    n.size=mix(n.size,n.targetSize,ease);
    n.r=(n===f?Math.max(17,n.size):n.near?Math.max(6,n.size*.7):n.size)*n.depth*(mobile?(focus||life?.8:.61):1)*sqrt(camera.z);
    if(!focus&&!life)n.alpha*=.08+.92*n.front**1.45;
    if(n.logo&&(!focus||n.near))n.r=max(n.r,mobile?8:11);
    n.alpha*=n.arrival*filmFade;n.r*=.3+.7*n.arrival;
    if(!focus&&visible.length<100)n.r*=1+.8*(1-visible.length/100);
  }
}
// Cache one lit glass sphere per atlas color. The outer half is a soft halo.
const glass=new Map();
function sphere(color){
  if(glass.has(color))return glass.get(color);
  const tile=document.createElement('canvas');
  tile.width=tile.height=192;
  const c=tile.getContext('2d');
  c.translate(96,96);
  function wash(x,y,r,stops){
    const gradient=c.createRadialGradient(x,y,0,x,y,r);
    for(const [pos,tone] of stops)gradient.addColorStop(pos,tone);
    c.fillStyle=gradient;c.fillRect(-96,-96,192,192);
  }
  wash(0,0,88,[[0,color+'30'],[.52,color+'30'],[.68,color+'0c'],[1,color+'00']]);
  c.beginPath();c.arc(0,0,48,0,TAU);c.clip();
  // Transparent center lets links show through. The thicker edge picks up
  // opposing highlights from the sky above and the reflected light below.
  wash(0,0,48,[[0,color+'2b'],[.56,color+'4d'],[.78,color+'96'],[.9,'#07171d8c'],[.97,color+'dd'],[1,'#ffffff']]);
  wash(-9,-52,61,[[0,'#ffffffda'],[.42,'#ffffff37'],[1,'#ffffff00']]);
  wash(12,49,40,[[0,'#ffffffed'],[.32,color+'d9'],[1,color+'00']]);
  const rim=c.createLinearGradient(-19,-42,19,42);
  for(const [at,tint] of [[0,'#ffffff'],[.22,'#ffffff66'],[.52,'#ffffff12'],[.82,color],[1,'#ffffff']])rim.addColorStop(at,tint);
  c.strokeStyle=rim;c.lineWidth=3.8;c.beginPath();c.arc(0,0,46,0,TAU);c.stroke();
  c.lineCap='round';c.strokeStyle='#ffffffc9';c.lineWidth=2.3;
  c.beginPath();c.arc(0,0,40,3.78,4.64);c.stroke();
  glass.set(color,tile);
  return tile;
}

// Light travels along existing links. Keep the overview sparse, then light
// every incident link when the reader inspects one record.
const fadingLabels=new Map();
let labelTime=0;
function drawGraph(amount){
  const target=hover||active;
  const clock=reduce.matches?0:t;
  const selected=target?byId[target]:null;
  const neighbors=hover&&!active?neighborsOf(hover):null;
  let index=0;

  ctx.lineCap='round';
  for(const [a,b,record] of shownLinks){
    const seed=++index*1.618034;
    const hot=target===a.id||target===b.id||(!target&&(highlight.has(record)||life&&(highlight.has(a.id)||highlight.has(b.id))));
    if(active&&!hot)continue;
    const opacity=amount*filmFade*Math.min(a.arrival,b.arrival)*(hot?1:.14+.8*min(a.front,b.front));
    ctx.globalAlpha=opacity*(hot?.86:target?.09:visible.length<80?.52:a.key&&b.key?.24:.16);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=hot?(selected?.color||palette.Focus):!life&&isExit(record)?palette.Exit:palette.Line;
    ctx.lineWidth=hot?1.65:.78;ctx.stroke();
    if(!hot&&(target||(!life&&index%9)))continue;
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<38||reduce.matches)continue;
    const u=(seed+clock*(hot?.52:.21))%1;
    const x=a.x+dx*u,y=a.y+dy*u;
    ctx.globalAlpha=opacity*min(1,u*8,(1-u)*8)*(hot?1:.8);
    const k=min(u,(hot?48:26)/len);
    const tail=ctx.createLinearGradient(x-dx*k,y-dy*k,x,y);
    tail.addColorStop(0,a.color+'00');tail.addColorStop(.75,hot?palette.Focus:a.color);tail.addColorStop(1,'#fff');
    ctx.strokeStyle=tail;ctx.lineWidth=hot?2.4:1.35;
    ctx.beginPath();ctx.moveTo(x-dx*k,y-dy*k);ctx.lineTo(x,y);ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,hot?2.4:1.35,0,TAU);ctx.fill();
  }
  const score=n=>n.id===target?-600:n.id===active?-550:n.near?-400+n.priority:highlight.has(n.id)?-300:n.activity?.now?-200-n.activity.now:n.priorityView;
  const sorted=[...visible].sort((a,b)=>score(a)-score(b)||b.front-a.front);
  // Draw the selected node last, above its neighborhood.
  for(let i=sorted.length-1;i>=0;i--){
    const n=sorted[i],{x,y,r,color}=n;
    const hot=n.id===active||n.id===hover||(!target&&highlight.has(n.id));
    const pulse=reduce.matches?0:sin(clock*1.9+n.phase);
    const size=r*(hot?1.32:n.mainView?1+.063*pulse:1);
    n.hitRadius=size;
    if(x<-size||x>w+size||y<-size||y>h+size)continue;
    ctx.globalAlpha=amount*n.alpha*(neighbors&&!hot&&!neighbors.has(n.id) ? .43 : 1);
    if(size<2.5&&!hot&&!n.logo){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill();
      continue;
    }
    const sprite=n.logo?.loaded?n.logo:n.model?crystal:sphere(color);
    ctx.drawImage(sprite,x-2*size,y-2*size,4*size,4*size);
    if(size>8&&!n.model){
      const angle=-2.25+.53*sin(clock*.85+n.phase);
      ctx.strokeStyle='#ffffffd9';ctx.lineWidth=max(1,size*.055);
      ctx.beginPath();ctx.arc(x,y,size*.92,angle,angle+.66);ctx.stroke();
    }
    if(hot){
      ctx.strokeStyle=color;ctx.lineWidth=1.3;
      ctx.beginPath();ctx.arc(x,y,size+4,0,TAU);ctx.stroke();
      const wave=reduce.matches?.3:(clock*.72)%1;
      ctx.globalAlpha*=.72*(1-wave);
      ctx.beginPath();ctx.arc(x,y,size+6+wave*17,0,TAU);ctx.stroke();
    }
  }
  const room=active&&!mobile?w-panel.offsetWidth:w;
  const bottom=active?h*(mobile?.43:.94):graphBottom;
  const hubs=visible.filter(n=>n.mainView&&n.alpha>.55);
  const now=performance.now(),elapsed=min(60,now-labelTime);
  labelTime=now;
  const fade=playing&&!reduce.matches;
  if(!fade)fadingLabels.clear();
  for(const label of fadingLabels.values())label.current=false;
  labels=[];ctx.textBaseline='middle';
  for(const n of sorted){
    const {x,y,r}=n,hot=n.id===active||n.id===hover||(!target&&highlight.has(n.id));
    if(!hot&&((active&&!n.near)||(!n.key&&!n.near)||x<0||x>room||y<0||y>bottom))continue;
    if(!hot&&!n.near&&(n.front<.48||cinema&&!n.mainView))continue;
    if(!hot&&!n.near&&labels.length>=(mobile?7:Math.floor(w/78))*Math.min(camera.z,2))break;
    const size=hot?15:mobile?11:13;
    ctx.font=(hot?'600 ':'500 ')+size+'px Inter, sans-serif';
    const dateLabel=life&&type(n.id)==='Event';
    const txt=dateLabel?(mobile?when(n.id):friendlyDate(n.id)+' · '+n.text.replace(/GPT-4( |$)/,'')):n.text.length>32?n.text.slice(0,29)+'…':n.text;
    const schools=paperAffiliations[n.id]?.schools;
    const subtitle=(hot||n.mainView)&&schools?schools[0]+(schools.length>1?' +'+(schools.length-1):''):'';
    const tw=min(room-18,max(ctx.measureText(txt).width,subtitle?ctx.measureText(subtitle).width*.8:0));
    const offset=hot?r*1.32+10:r*1.07+5;
    const positions=[[x+offset,y],[x-offset-tw,y],[x-tw/2,y-offset-8],[x-tw/2,y+offset+8]];
    if(dateLabel&&x<room/2)positions.unshift([x-offset-tw,y]);
    // Use the unpulsed radius so breathing nodes never displace a label.
    const prev=fadingLabels.get(n);
    let pos,cost=Infinity;
    for(const [l,cy] of positions){
      if(l<=8||l+tw>=room-6||cy<(active?55:graphTop)||cy>=bottom-(subtitle?22:0))continue;
      if(labels.some(b=>abs(cy-b.cy)<(b.subtitle?40:23)&&l<b.end+9&&l+tw>b.l-9))continue;
      let overlap=0;
      for(const hub of hubs){
        if(hub!==n&&abs(cy-hub.y)<hub.r+8&&l<hub.x+hub.r&&l+tw>hub.x-hub.r)overlap+=hub.r;
      }
      if(prev)overlap+=min(35,Math.hypot(l-x-prev.dx,cy-y-prev.dy));
      if(overlap<cost){pos=[l,cy];cost=overlap;}
      if(!cost)break;
    }
    if(hot&&!pos)pos=[clamp(x+offset,8,room-tw-8),clamp(y,52,bottom)];
    if(!pos)continue;
    const [l,cy]=pos;
    const opacity=hot||n.near?1:smooth((n.front-.48)*12);
    const level=fade?mix(prev?.level||0,opacity,1-Math.exp(-elapsed/110)):opacity;
    fadingLabels.set(n,{txt,subtitle,tw,level,current:true,font:ctx.font,
      dx:l-x,dy:cy-y,ink:hot||dateLabel?n.color:palette.Event});
    labels.push({n,l,cy,end:l+tw,subtitle});
  }
  for(const [n,label] of fadingLabels){
    if(!label.current)label.level*=Math.exp(-elapsed/90);
    if(!n.show||label.level<.012){fadingLabels.delete(n);continue;}
    const {txt,subtitle,tw,dx,dy,font,ink}=label;
    const l=n.x+dx,cy=n.y+dy;
    ctx.font=font;
    ctx.globalAlpha=amount*filmFade*n.arrival*label.level;
    ctx.strokeStyle=palette.Bg+'ef';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeText(txt,l,cy,tw);
    ctx.fillStyle=ink;ctx.fillText(txt,l,cy,tw);
    if(subtitle){
      ctx.font='500 12px Inter, sans-serif';
      ctx.strokeText(subtitle,l,cy+18,tw);
      ctx.fillStyle=palette.Event;ctx.fillText(subtitle,l,cy+18,tw);
    }
  }
  ctx.globalAlpha=1;
}
function pickNode(x,y){
  const label=labels.find(b=>x>=b.l&&x<=b.end&&abs(y-b.cy)<9);
  if(label)return label.n.id;
  let best=null,d=Infinity;
  for(const n of visible){
    if(n.alpha<.2)continue;
    const dist=Math.hypot(n.x-x,n.y-y);
    const radius=n.hitRadius||n.r;
    if(dist>max(mobile?15:10,radius))continue;
    const score=dist<=radius?dist/radius:1+dist-radius;
    if(score<d){best=n;d=score;}
  }
  return best?.id||null;
}
