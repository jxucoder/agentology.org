const palette=Object.fromEntries(['Agent','Model','Benchmark','Paper','Party','Event','Topic','Exit','Notice','Record','Line','Focus','Bg'].map(key=>[key,agentColor('atlas-'+key.toLowerCase())]));
const names={phase1:'Vend I',phase2:'Vend II',shopkeeper1:'Shopkeeper I',shopkeeper2:'Shopkeeper II',sonnet37:'Sonnet 3.7',sonnet4:'Sonnet 4',sonnet45:'Sonnet 4.5',launch:'Codex preview',sw:'SWE-agent',paper_trans:'Transformer',paper_react:'ReAct',paper_cot:'Chain of thought',paper_generative:'Generative Agents',paper_rag:'RAG',paper_lora:'LoRA',paper_dpo:'DPO'};
const ordered=['gptFour','claudius','alphaGo','codex','openai','deepmind','anthropic','code','verifiedB','rOne','sweB','gemPro','q3Model','paper_trans','mmluB','devinBot','remoteAgent','sonnet37','simaBot','siriBot','elizaBot','operatorBot','aiScientist','google','voyagerBot','shakeyBot','paper_react','deepblue','five','osB','gptThree','bertModel','ciceroBot','gpqaB','cliBot','webGPT','llamaThree','webB','pro25','pro3','meta','rtTwo','t5Model'];
const nodes=ids.map(id=>{
  const [baseX,baseY,z]=layout[id];
  const text=names[id]||title(id);
  const color=kind(id)==='Notice'?palette.Notice:isExit(id)?palette.Exit:palette[type(id)]||palette.Record;
  const main=['Model','Agent','Party','Benchmark'].includes(type(id));
  return {id,x:0,y:0,baseX,baseY,z,text,color,main,r:1,alpha:1,priority:ordered.includes(id)?ordered.indexOf(id):100-relations[id].length};
});
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const links=ids.flatMap(id=>relations[id].filter(e=>!e.incoming).map(e=>[byId[id],byId[e.id],e.key]));
const lenses={'All records':()=>true,'Agents':id=>type(id)==='Agent','Models':id=>type(id)==='Model','Benchmarks':id=>type(id)==='Benchmark','Papers':id=>type(id)==='Paper','Retirements':isExit,'GPT-4 lifecycle':id=>id==='gptFour'};
let life=false,visible=[],shownLinks=[],labels=[],adjacent=new Set(),lastActive,layoutChanged=true;
let yaw=0,pitch=0,magnify=1,panX=0,panY=0;
const camera={x:0,y:0,z:1};
function resetCamera(){yaw=0;pitch=0;magnify=1;panX=0;panY=0;layoutChanged=true;}
function setLens(key){
  stopHistory();
  $$('#key button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===key));
  const selector=$('#lens');selector.value=key;
  life=key==='GPT-4 lifecycle';
  const matches=new Set(ids.filter(lenses[key]));
  const inView=new Set(matches);
  for(const id of matches)for(const e of relations[id])inView.add(e.id);
  // Keep sources and the named participants of the selected milestones.
  if(life){
    for(const id of inView){
      if(id!=='gptFour'&&type(id)!=='Event')inView.delete(id);
      else matches.add(id);
    }
  }
  const cohort=nodes.filter(n=>inView.has(n.id));
  const filtered=key!=='All records';

  for(const n of nodes){
    n.inLens=inView.has(n.id);
    n.key=matches.has(n.id);
    n.priorityView=n.priority+(n.key?0:200);
    n.mainView=filtered?n.key:n.main;
  }
  $('#graph .heading h2').textContent=life?'GPT-4 lifecycle':'Knowledge graph';
  $('#graph .heading p').textContent=life?'Clockwise from launch · Select a date for scope':'Drag to rotate · Zoom to pan · Select a node';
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
  for(const n of nodes){
    const wasVisible=n.show;
    n.show=n.inLens&&known(n.id)&&(n.key||relations[n.id].some(e=>byId[e.id].key&&known(e.id)));
    if(!n.show)n.alpha=0;
    n.arrival=playing&&!wasVisible&&!reduce.matches?0:1;
    n.settling=playing&&wasVisible&&n.show&&!reduce.matches;
  }
  visible=nodes.filter(n=>n.show);
  shownLinks=links.filter(([a,b])=>a.show&&b.show);
  $('#counts').textContent=visible.length+' records  /  '+shownLinks.length+' links';
  const empty=$('#firstMatch');
  empty.hidden=visible.length>0||!steps.length;
  if(!empty.hidden)empty.textContent='Jump to the first milestone · '+friendlyDate(stops[steps[0]].id)+' →';
  labels=[];hover=null;layoutChanged=true;lastActive=undefined;
}
function setupNetwork(){
  fillOptions($('#lens'),Object.keys(lenses).map(k=>[k,k]));
  $('#lens').onchange=e=>{dismiss();setLens(e.target.value);};
  $('#key').innerHTML=Object.entries({Agents:'Agent',Models:'Model',Benchmarks:'Benchmark',Papers:'Paper',Retirements:'Exit'}).map(([key,k])=>
    '<button data-filter="'+key+'" style="--tone:'+palette[k]+'">'+key+'</button>').join('');
  $('#key').onclick=e=>{const name=e.target.dataset.filter;if(name)setLens($('#lens').value===name?'All records':name);};
  setLens('All records');
}
function project(dt){
  const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
  const f=active&&byId[active],focus=Boolean(f);
  if(lastActive!==active){
    adjacent=new Set(f?relations[active].map(e=>e.id).filter(id=>byId[id].show):[]);
    lastActive=active;layoutChanged=true;
  }
  const ease=reduce.matches?1:1-Math.exp(-dt*6.4);
  const zoom=focus?Math.max(2,magnify):magnify;
  const width=w*(mobile?.415:.43);
  const top=graphTop,bottom=graphBottom,height=Math.max(40,(bottom-top)*.46);
  if(layoutChanged){
    for(const n of visible){
      const X=mobile&&!life?n.by*width:n.bx*width,Y=mobile&&!life?n.bx*height:n.by*height;
      const Z=n.z*Math.min(w,h)*(life?.075:.39);
      const x=X*ca+Z*sa,z=Z*ca-X*sa,y=Y*cb-z*sb;
      n.depth=1/(1-(z*cb+Y*sb)/Math.max(w,h)*.46);
      n.px=x*n.depth;n.py=y*n.depth;
      n.near=adjacent.has(n.id);
    }
    if(!life&&visible.length<100)spreadEarlyNodes(width,height);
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
    n.arrival=Math.min(1,n.arrival+dt*5);
    n.x=mix(n.x,x,speed);n.y=mix(n.y,y,speed);
    const moving=abs(n.x-x)+abs(n.y-y)>.5;
    n.wasNear=focus&&n.near||n.wasNear&&moving;
    n.settling=n.settling&&moving&&!drag;
    n.alpha=focus?(n.near||n===f?1:.09):n.key?1:.48;
    n.r=(n===f?12:n.near?5:n.mainView?4.3:1.95)*n.depth*(mobile?.8:1)*sqrt(camera.z);
    n.alpha*=n.arrival;n.r*=.3+.7*n.arrival;
    if(!focus&&visible.length<100)n.r*=1+.8*(1-visible.length/100);
  }
}
// Give tightly grouped evidence room while the first clusters are sparse.
function spreadEarlyNodes(width,height){
  if(!visible.length)return;
  const xs=visible.map(n=>n.px),ys=visible.map(n=>n.py);
  const factor=1-visible.length/100;
  const cx=(Math.max(...xs)+Math.min(...xs))/2*factor;
  const cy=(Math.max(...ys)+Math.min(...ys))/2*factor;
  for(const n of visible){n.px-=cx;n.py-=cy;}
  const gap=Math.min(width*.32,height*.38,92)*factor;
  for(let pass=0;pass<10;pass++){
    for(let i=0;i<visible.length;i++){
      const a=visible[i];
      for(let j=0;j<i;j++){
        const b=visible[j],dx=a.px-b.px,dy=a.py-b.py,d=Math.hypot(dx,dy);
        if(d>=gap||!d)continue;
        const k=.5*(gap-d)/d;
        a.px+=dx*k;a.py+=dy*k;b.px-=dx*k;b.py-=dy*k;
      }
      a.px=clamp(a.px,-width,width);a.py=clamp(a.py,-height,height);
    }
  }
}
function drawGraph(amount){
  const target=hover||active;
  for(const [a,b] of shownLinks){
    const hot=target===a.id||target===b.id||(!target&&(a.id===stops[position].id||b.id===stops[position].id));
    if(active&&!hot)continue;
    ctx.globalAlpha=amount*Math.min(a.arrival,b.arrival)*(hot?.86:target?.11:visible.length<80?.45:a.key&&b.key?.26:.18);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=hot?palette.Focus:palette.Line;ctx.lineWidth=hot?1.25:.78;ctx.stroke();
  }
  for(const n of visible){
    const {x,y,r,color}=n;
    if(x<0||x>w||y<0||y>h)continue;
    const fresh=!target&&highlight.has(n.id);
    const hot=n.id===active||n.id===hover||fresh;
    if(fresh){
      ctx.strokeStyle=n.color;ctx.lineWidth=1;ctx.globalAlpha=amount*.6*n.arrival;
      ctx.beginPath();ctx.arc(x,y,r*2+9+(reduce.matches?0:4*sin(t*4)),0,TAU);ctx.stroke();
    }
    ctx.globalAlpha=amount*n.alpha;
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r*(hot?1.32:.84),0,TAU);ctx.fill();
    if(n.mainView||hot||n.near){
      ctx.strokeStyle=color;ctx.lineWidth=hot?1.5:.8;
      ctx.globalAlpha*=hot?1:.63;
      ctx.beginPath();ctx.arc(x,y,r*(hot?1.9:1.51),0,TAU);ctx.stroke();
    }
  }
  const score=n=>n.id===target?-600:n.id===active?-550:n.near?-400+n.priority:highlight.has(n.id)?-300:n.priorityView;
  const sorted=[...visible].sort((a,b)=>score(a)-score(b));
  const room=active&&!mobile?w-panel.offsetWidth:w;
  const bottom=active?h*(mobile?.43:.94):graphBottom;
  labels=[];ctx.textBaseline='middle';
  for(const n of sorted){
    const {x,y,r}=n,hot=n.id===active||n.id===hover||(!target&&highlight.has(n.id));
    if(!hot&&((active&&!n.near)||(!n.key&&!n.near)||x<0||x>room||y<0||y>bottom))continue;
    if(!hot&&!n.near&&labels.length>=(mobile?10:Math.floor(w/47))*Math.min(camera.z,2))break;
    const size=hot?15:mobile?11:13;
    ctx.font=(hot?'600 ':'500 ')+size+'px Inter, sans-serif';
    const dateLabel=life&&type(n.id)==='Event';
    const txt=dateLabel?(mobile?when(n.id):friendlyDate(n.id)+' · '+n.text.replace(/GPT-4( |$)/,'')):n.text.length>32?n.text.slice(0,29)+'…':n.text;
    const tw=ctx.measureText(txt).width;
    const offset=r*1.7+5;
    const positions=[[x+offset,y],[x-offset-tw,y],[x-tw/2,y-offset-8],[x-tw/2,y+offset+8]];
    if(dateLabel&&x<room/2)positions.unshift([x-offset-tw,y]);
    let pos=positions.find(([l,cy])=>l>8&&l+tw<room-6&&cy>=(active?55:graphTop)&&cy<bottom&&
      !labels.some(b=>abs(cy-b.cy)<23&&l<b.end+9&&l+tw>b.l-9));
    if(hot&&!pos)pos=[clamp(x+offset,8,room-tw-8),clamp(y,52,bottom)];
    if(!pos)continue;
    const [l,cy]=pos;
    ctx.globalAlpha=amount*n.arrival;
    ctx.strokeStyle=palette.Bg+'ef';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeText(txt,l,cy);
    ctx.fillStyle=hot||dateLabel?n.color:palette.Event;ctx.fillText(txt,l,cy);
    labels.push({n,l,cy,end:l+tw});
  }
  ctx.globalAlpha=1;
}
function pickNode(x,y){
  let best=null,d=mobile?15:10;
  for(const n of visible){
    if(n.alpha<.2)continue;
    const dist=Math.hypot(n.x-x,n.y-y);
    if(dist<d){best=n;d=dist;}
  }
  return best?.id||labels.find(b=>x>=b.l&&x<=b.end&&abs(y-b.cy)<11)?.n.id||null;
}
