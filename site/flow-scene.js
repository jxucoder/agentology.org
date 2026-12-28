// Orthographic view. Positions and the paths between actors use CSS pixels, so
// a projected character and its accessible HTML button stay aligned on resize.
function makeFlowScene(T,wrap,react){
  const canvas=wrap.querySelector('canvas');
  const gl=T&&canvas.getContext('webgl2',{alpha:true,antialias:true});
  const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const ctx=renderer?null:canvas.getContext('2d');
  const scene=renderer&&new T.Scene();
  const camera=renderer&&new T.OrthographicCamera(0,1,1,0,.1,4000);
  let width,height,size,dpr,layoutData,actors=[],rails=[];
  const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
  const wire=agentColor('wire'),arrow=agentColor('arrow'),error=agentColor('error-line');
  const materials=new Map();
  let shadowMap,grain,paper;
  if(renderer){
    camera.position.z=2000;
    const key=new T.DirectionalLight(0xfff5e6,1.8);
    key.position.set(-4,6,5);
    scene.add(new T.HemisphereLight(0xfffdf8,0xe0e6f6,2.03),key);
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=128;
    const pen=sheet.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#32281c75');g.addColorStop(.47,'#483c2a24');g.addColorStop(1,'#483c2a00');
    pen.fillStyle=g;pen.fillRect(0,0,128,128);
    shadowMap=new T.CanvasTexture(sheet);

    // Fixed fibers in local UVs keep the grain attached while a wing turns.
    const fiber=document.createElement('canvas');
    fiber.width=fiber.height=256;
    const brush=fiber.getContext('2d'),pixels=brush.createImageData(256,256);
    let seed=37;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data.fill(210+rand()*45,i,i+3);
      pixels.data[i+3]=255;
    }
    brush.putImageData(pixels,0,0);
    for(let i=0;i<1800;i++){
      const x=rand()*256,y=rand()*256;
      brush.strokeStyle=rand()<.5?'#42382638':'#ffffff8a';
      brush.beginPath();brush.moveTo(x,y);brush.lineTo(x+rand()*7-3.5,y+rand()*5-2.5);brush.stroke();
    }
    grain=new T.CanvasTexture(fiber);
    paper=new T.MeshLambertMaterial({map:grain,side:T.DoubleSide,vertexColors:true});
    materials.set('paper',paper);
  }
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color}));
    return materials.get(color);
  }
  function group(parent){
    const g=new T.Group();parent.add(g);return g;
  }
  function mesh(parent,geometry,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,mat);
    m.position.set(x,y,z);parent.add(m);return m;
  }
  function foldMesh(parent,part){
    const positions=[],colors=[],uv=[];
    for(const {tint,points} of part.faces){
      const rgb=new T.Color(tint);
      for(let i=2;i<points.length;i++){
        for(const p of [points[0],points[i-1],points[i]]){
          positions.push(...p.map((v,k)=>v-part.pivot[k]));
          colors.push(rgb.r,rgb.g,rgb.b);
          uv.push(.5+p[0]/230,.5+p[1]/230);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.computeVertexNormals();
    part.object=mesh(parent,geometry,paper,...part.pivot);
    return part.object;
  }
  function actorModel(a){
    const root=group(scene);a.root=root;
    a.shadow=mesh(root,new T.PlaneGeometry(1.95,.32),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),.06,-.56,-1);
    a.model=group(root);
    for(const part of a.parts)foldMesh(a.model,part);
  }
  // Each rail has a separate control polygon. A query and its observation
  // use different lanes, while a worker returns along its assigned channel.
  function rail(from,to,bow){
    const a=actors[from],b=actors[to];
    const v=(x,y)=>({x,y});
    const start=v(a.x,a.y),end=v(b.x,b.y);
    const p=[start,v(a.x+(b.x-a.x)*.32,a.y+bow+(b.y-a.y)*.21),v(b.x-(b.x-a.x)*.32,b.y+bow-(b.y-a.y)*.21),end];
    function sample(t){
      const u=1-t;
      const f=k=>u**3*p[0][k]+3*t*u*u*p[1][k]+3*t*t*u*p[2][k]+t**3*p[3][k];
      return v(f('x'),f('y'));
    }
    const edge={from:a.key,to:b.key,p,sample};
    if(renderer){
      const curve=new T.CubicBezierCurve3(...p.map(pt=>new T.Vector3(pt.x,height-pt.y,-size*1.18)));
      edge.line=mesh(scene,new T.TubeGeometry(curve,50,.75,6,false),material(wire));
      edge.arrow=mesh(scene,new T.CylinderGeometry(0,3.7,8,12),material(arrow));
      edge.packet=group(scene);
      const tone=react||layoutData.layout?a.color:b.color;
      edge.dart=foldMesh(edge.packet,foldedFigure('plane',tone)[0]);
      if(layoutData.layout)edge.reply=foldMesh(edge.packet,foldedFigure('plane',b.color)[0]);
      edge.failed=foldMesh(edge.packet,foldedFigure('plane',error)[0]);
    }
    rails.push(edge);
  }
  function clear(){
    if(!renderer)return;
    const fixed=new Set(materials.values());
    for(const o of [...scene.children]){
      if(o.isLight)continue;
      o.traverse(n=>{
        if(!n.isMesh)return;
        n.geometry.dispose();
        if(!fixed.has(n.material))n.material.dispose();
      });
      scene.remove(o);
    }
  }
  function arrange(data){
    const w=wrap.clientWidth,h=wrap.clientHeight;
    if(!w||!h)return;
    if(width===w&&height===h&&layoutData===data)return;
    layoutData=data;
    width=w;height=h;clear();rails=[];
    dpr=Math.min(2,Math.max(window.devicePixelRatio||1,w<1050?2:1.5));
    if(renderer){
      renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
      camera.right=w;camera.top=h;camera.updateProjectionMatrix();
    }else{
      canvas.width=w*dpr;canvas.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    size=react?Math.min(w*.142,h*.353):Math.min(w*.132,h*.19);
    const {layout}=data;
    const positions={
      line:[[.155,.46],[.5,.46],[.845,.46]],
      fork:[[.5,.23],[.19,.66],[.81,.66]],
      diamond:[[.14,.43],[.5,.17],[.5,.68],[.86,.43]]
    }[layout];
    if(positions)size=layout==='line'?Math.min(w*.148,h*.34):
      layout==='fork'?Math.min(w*.175,h*.228):Math.min(w*.15,h*.193);
    const count=data.people.length-1;
    const buttons=wrap.querySelectorAll('.flow-labels button');
    actors=data.people.map((person,i)=>{
      const a={...person,parts:foldedFigure(person.figure||person.key,person.color,count),x:w*(react?[.145,.5,.855][i]:i===0?.5:count===3?[0,.16,.5,.84][i]:[0,.253,.747][i]),
        y:h*(react?.446:i===0?.209:i===2&&count===3?.702:.639)};
      if(positions){
        a.x=w*positions[i][0];a.y=h*positions[i][1];
      }
      const label=buttons[i];
      label.style.left=a.x+'px';label.style.top=(a.y+size*.81)+'px';
      if(!react&&!i&&(!layout||layout==='fork')){
        label.style.left=(Math.min(w-52,a.x+size*.68+label.offsetWidth/2+9))+'px';
        label.style.top=(a.y-17)+'px';
      }
      if(renderer){
        actorModel(a);
        a.root.position.set(a.x,h-a.y,0);a.root.scale.setScalar(size);
      }
      return a;
    });
    if(layout){
      const drawn=new Set();
      for(const step of data.steps)for(const packet of step.packets){
        const from=data.people.findIndex(n=>n.key===packet.from);
        const to=data.people.findIndex(n=>n.key===packet.to);
        const key=[from,to].sort().join('-');
        if(drawn.has(key))continue;
        drawn.add(key);
        rail(from,to,layout==='line'?-Math.min(w*.1,h*.17):0);
      }
    }else if(react){
      const bow=Math.min(h*.3,w*.16);
      rail(0,1,-bow);rail(1,0,bow);rail(1,2,-bow);rail(2,1,bow);
    }else{
      for(let i=1;i<=count;i++)rail(0,i,0);
    }
  }
  function flow(edge,s,t,reduced){
    const pass=s.packets.find(m=>m.from===edge.from&&m.to===edge.to||!react&&m.to===edge.from&&m.from===edge.to);
    const reverse=pass?pass.to===edge.from:!react&&s.focus==='workers';
    // Keep the in-flight part of each message out from behind the meshes.
    const center=!react&&edge.to==='tests'&&actors.length===4;
    const progress=u=>reverse?1-u:u;
    const at=u=>{
      // On narrow stages the filename sits directly under the lead.
      const start=center?(width<=650?.45:.26):.18,finish=center?.65:.82;
      return edge.sample(start+progress(u)*(finish-start));
    };
    const blocked=pass&&layoutData.layout&&actors.some((a,i)=>
      (a.key===pass.from||a.key===pass.to)&&['Failed','Denied','Blocked'].includes(s.status[i]));
    const color=blocked?error:pass?(pass.data==='Failed fixture'?error:actors.find(a=>a.key===(react||layoutData.layout?pass.from:edge.to)).color):wire;
    const u=pass?(reduced?.49:clamp((t-pass.delay*.9)/.83)):0;
    const q=at(.69);
    const visible=pass&&u>0&&u<1;
    const dot=at(u);
    const dir=u=>{const v=at(u+.01),w=at(u);return Math.atan2(v.y-w.y,v.x-w.x);};
    const angle=dir(.69);
    const scale=Math.min(1.6,Math.max(.75,size/76));
    if(renderer){
      edge.line.material=material(color);
      edge.arrow.visible=!visible&&(!layoutData.layout||!!pass);
      edge.arrow.position.set(q.x,height-q.y,-size);
      edge.arrow.rotation.z=-angle-pi/2;
      edge.arrow.material=material(pass?color:arrow);
      edge.packet.visible=!!visible;
      if(visible){
        edge.packet.scale.setScalar(scale);
        edge.packet.position.set(dot.x,height-dot.y,-size*.82);
        edge.packet.rotation.z=-dir(u);
        edge.dart.visible=color!==error&&!(edge.reply&&reverse);
        if(edge.reply)edge.reply.visible=color!==error&&reverse;
        edge.failed.visible=color===error;
      }
    }else{
      ctx.lineWidth=1.4;ctx.strokeStyle=color;ctx.fillStyle=pass?color:arrow;
      ctx.beginPath();ctx.moveTo(edge.p[0].x,edge.p[0].y);
      ctx.bezierCurveTo(...edge.p.slice(1).flatMap(pt=>[pt.x,pt.y]));ctx.stroke();
      ctx.save();
      if(visible){
        ctx.translate(dot.x,dot.y);ctx.rotate(dir(u));ctx.scale(scale,-scale);
        drawFaces(foldedFigure('plane',color)[0]);
      }else if(pass||!layoutData.layout){
        ctx.translate(q.x,q.y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-4,-4);ctx.lineTo(-4,4);ctx.fill();
      }
      ctx.restore();
    }
  }
  // Rotate a point around the same XYZ hinge used by Object3D. The fallback
  // also uses these faces if the browser cannot create a WebGL2 context.
  function project(x,y,z,rx,ry,rz){
    const {sin,cos}=Math;
    const u=x*cos(rz)-y*sin(rz),v=y*cos(rz)+x*sin(rz);
    const w=z*cos(ry)-u*sin(ry);
    return [u*cos(ry)+z*sin(ry),v*cos(rx)-w*sin(rx),w*cos(rx)+v*sin(rx)];
  }
  function drawFaces(part,yaw=0){
    const [x,y,z]=part.pivot;
    for(const {tint,points} of part.faces){
      ctx.fillStyle=tint;ctx.beginPath();
      for(const [i,[px,py,pz]] of points.entries()){
        const [u,v,w]=project(px-x,py-y,pz-z,part.rx,part.ry,part.rz);
        const [a,b]=project(u+x+part.dx,v+y+part.dy,w+z,0,yaw,0);
        if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b);
      }
      ctx.fill();
    }
  }
  function flatActor(a,yaw,scale){
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(size,-size);
    ctx.save();ctx.translate(.06,-.56);ctx.scale(.96,.16);
    const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,'#32281c75');gradient.addColorStop(1,'#483c2a00');
    ctx.globalAlpha=.74;ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
    ctx.scale(scale/100,scale/100);
    for(const part of a.parts)if(part.show)drawFaces(part,yaw);
    ctx.restore();
  }
  function paint(s,t,clock,pick,turn,reduced){
    if(!width)return;
    ctx?.clearRect(0,0,width,height);
    for(const edge of rails)flow(edge,s,t,reduced);
    actors.forEach((a,i)=>{
      const contacts=s.packets.filter(m=>m.to===a.key||m.from===a.key);
      const message=contacts[0];
      const receiving=message&&a.key===message.to;
      const selected=pick?pick===a.key:s.active?.includes(a.key)||s.focus===a.key||s.focus==='workers'&&i>0;
      const u=message?clamp((t-message.delay*.9)/.83):0;
      const handoff=message?Math.sin(pi*clamp(receiving?(u-.57)/.43:u/.49)):0;
      const beat=Math.sin(t*pi);
      const work=reduced?0:pick?+selected:Math.max(selected?beat:0,handoff);
      const wave=Math.sin(clock*2*pi+i*.57)*work;
      const scale=(pick===a.key?1.06:1)+work*.028;
      const yaw=turn*.49+(a.x/width-.5)*-.48+.035*wave;
      const peer=message&&actors.find(n=>n.key===(receiving?message.from:message.to));
      const look=reduced?0:contacts.length>1?-Math.sin(2*pi*t):peer?Math.sign(peer.x-a.x)*beat:0;
      const reading=s.status[i]==='Editing'||s.status[i]==='Inspecting'||s.status[i]==='Planning';
      const failed=['Failed','Fixing','Denied','Blocked'].includes(s.status[i]);
      const passed=a.key==='tests'&&['Ready','Done','Passed'].includes(s.status[i])||
        ['Verified','Passed','Answering','Allowed','Approved'].includes(s.status[i]);
      const glyph=failed?'cross':passed?'check':'print';
      const nod=reduced?0:reading?work*.19+wave*.055:handoff*.09;
      const raise=reduced?0:work*(reading?6:3)+handoff*3;
      for(const p of a.parts){
        switch(p.name){
          case 'hood':case 'eyes':
            p.rx=nod;p.ry=.16*look;p.rz=wave*.04;
            if(p.name==='eyes'){
              p.dx=look*3;p.dy=!reduced&&peer&&peer.y<a.y?3*beat:0;
            }
            break;
          case 'task':case 'print':case 'cross':case 'check':
            p.dy=raise;p.rz=.05*wave;p.rx=-.12*work;
            p.show=p.name==='task'||p.name===glyph;
            break;
          case 'coverFold':p.rx=.36*work;break;
          case 'leaf':p.dy=12*work;p.rz=.06*wave;break;
          case 'meter':p.rz=-work*1.7;break;
          case 'gate':p.ry=failed?0:.52*work;break;
          case 'cursor':p.dx=24*wave;p.dy=9*work;break;
          case 'wave':p.dy=8*wave;break;
          case 'note':p.dy=17*work;break;
          case 'pin':p.dy=10*work+6*wave;break;
        }
        if(renderer){
          p.object.visible=p.show;
          p.object.rotation.set(p.rx,p.ry,p.rz);
          p.object.position.set(p.pivot[0]+p.dx,p.pivot[1]+p.dy,p.pivot[2]);
        }
      }
      if(!renderer){flatActor(a,yaw,scale);return;}
      a.shadow.material.opacity=.74;
      a.model.scale.setScalar(scale/100);
      a.model.rotation.y=yaw;
    });
    if(renderer)renderer.render(scene,camera);
  }
  function hit(x,y){
    return actors.find(a=>Math.abs(a.x-x)<size*.77&&Math.abs(a.y-y)<size*.88)?.key;
  }
  function dispose(){
    clear();shadowMap?.dispose();grain?.dispose();materials.forEach(m=>m.dispose());
    renderer?.dispose();renderer?.forceContextLoss();
  }
  return {arrange,paint,hit,dispose};
}
