// The same points move between a parametric surface, the report dates and RDF nodes.
const {sin,cos,PI,sqrt,min,max,abs}=Math, TAU=PI*2;
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const mix=(x,y,t)=>x+(y-x)*t;
function seeded(s){
  return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
}
function pointRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
  if(!gl){
    const ctx=canvas.getContext('2d');
    return (v,count,w,h,dpr)=>{
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.globalCompositeOperation='lighter';
      ctx.fillStyle='#f5f9ff';
      for(let k=0;k<count*4;k+=4){
        const r=v[k+2]*.63;
        ctx.globalAlpha=clamp(v[k+3]*1.2);
        ctx.fillRect(v[k],v[k+1],r,r);
      }
    };
  }
  const program=gl.createProgram();
  function compile(type,src){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  compile(gl.VERTEX_SHADER,`
    attribute vec4 point;
    uniform vec3 screen;
    varying float light;
    void main(){
      gl_Position=vec4(point.x*2./screen.x-1.,1.-point.y*2./screen.y,0.,1.);
      gl_PointSize=max(1.,point.z*screen.z);
      light=point.w;
    }`);
  compile(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying float light;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=dot(p,p);
      float a=light*(1.-smoothstep(0.,1.,r));
      gl_FragColor=vec4(vec3(.93,.967,1.)*a,a);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const screen=gl.getUniformLocation(program,'screen');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const point=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  return (v,count,w,h,dpr)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(screen,w,h,dpr);
    gl.bufferData(gl.ARRAY_BUFFER,v,gl.STREAM_DRAW);
    gl.drawArrays(gl.POINTS,0,count);
  };
}
function createField(canvas,compact,surface) {
  const draw=pointRenderer(canvas),random=seeded(298);
  const U=compact?300:440,V=compact?92:136,N=U*V;
  const STARS=compact?390:1150,points=new Float32Array(4*(N+STARS));
  const shapes=Array.from({length:3},()=>new Float32Array(3*N));
  const weights=new Float32Array(4*N),line=new Float32Array(4*N),cloud=new Float32Array(4*N);
  const starData=Float32Array.from({length:4*STARS},random);
  const noise=()=>random()-.5;
  for(let j=0;j<V;j++)for(let i=0;i<U;i++) {
    const k=j*U+i,m=k*4;
    const mist=random()<.155,scatter=mist?.44*random()**3:.004;
    const u=TAU*(i+noise()*.09)/U,v=TAU*(j+noise()*.08)/V;
    const offsetX=scatter*noise()*2,offsetY=scatter*noise()*2,offsetZ=scatter*noise()*2;
    function put(index,x,y,z){
      const f=shapes[index];
      f[k*3]=x+offsetX;f[k*3+1]=y+offsetY;f[k*3+2]=z+offsetZ;
    }
    if(surface){
      surface(u,v,put);
    }else{
      // Folded torus. Twist the elliptical cross section independently of its centerline.
      const a=u+.24*sin(v+u*2)+.06*sin(v*2-u*3);
      const b=v+u*2+.55*sin(u*3+.4);
      const ripple=.05*cos(3*b-2*u)+.034*cos(4*b-5*u);
      const radius=.6+.094*sin(3*u+.5)+(.282+ripple)*cos(b)+.046*sin(5*u+b);
      const x=radius*cos(a),y=radius*sin(a),z=(.32+ripple)*sin(b)+.22*sin(2*a+1.25);
      put(0,(x*.98+y*.15-.068)*.861,(y*.75-x*.16-z*.57-.115)*.86,z*.8+y*.55);
    }
    // A flowing open, double-loop knot.
    const tube=.125+.04*cos(5*u+v*2);
    const kx=.255*(sin(u)+2*sin(2*u)),ky=.255*(cos(u)-2*cos(2*u)),kz=-.32*sin(3*u);
    put(1,kx+tube*cos(v)*sin(2*u)+.18*ky,ky+tube*cos(v)*cos(2*u)-.18*kx,kz+tube*sin(v));
    // A fluted shell with deep, pinched meridians.
    const s=v*.5,longitude=u+.6*sin(2*s);
    const shell=(.68+.128*sin(8*u+v)+.038*sin(16*u+v*2))*sin(s);
    put(2,shell*cos(longitude),.79*cos(s)+.14*shell*sin(longitude),shell*sin(longitude));
    weights[m]=.62+random()**3*.95;
    weights[m+1]=(.32+.68*random())*(j%9===0?1.35:1)*(mist?.72:1);
    weights[m+2]=random();weights[m+3]=sin(3*u-v);
    const t=(i+random()*.53)/U;
    line[m]=t;line[m+1]=v+u*2;line[m+2]=sin(u*3);line[m+3]=noise();
    const spread=random()**1.95*(random()<.18?9:2.7);
    cloud[m]=cos(u)*sin(v)*spread;cloud[m+1]=sin(u)*sin(v)*spread;
    cloud[m+2]=spread;cloud[m+3]=Math.floor(random()*ids.length);
  }
  const current=shapes[0].slice();
  let from=current.slice(),target=0,elapsed=1;
  function change(index,instant){
    from.set(current);target=index;elapsed=instant?1:0;
    if(instant)current.set(shapes[target]);
  }
  function paint({w,h,dpr,mobile,t,dt,progress,mouse,center,radius,nodes}) {
    if(elapsed<1){
      elapsed=min(1,elapsed+dt*.85);
      for(let i=0;i<current.length;i++)current[i]=mix(from[i],shapes[target][i],smooth(elapsed));
    }
    const timeline=smooth(progress),graph=smooth(progress-1);
    const drift=4*(timeline*(1-timeline)+graph*(1-graph))+.38*sin(PI*elapsed);
    const theta=.205*sin(t*.44)+mouse.nx*.17,tilt=-.06+.16*sin(t*.31)+mouse.ny*.17;
    const ct=cos(theta),st=sin(theta),cx=cos(tilt),sx=sin(tilt);
    const roll=-.18+.24*sin(t*.23),cr=cos(roll),sr=sin(roll);
    const breath=radius*(1+.026*sin(t*1.63));
    const mouseRadius=min(135,radius*.33),size=clamp(radius/328,.7,1.35);
    const fade=1-.56*drift;
    for(let k=0,m=0;k<N;k++,m+=4){
      let px=0,py=0,lum=1,diameter=1;
      if(timeline<1){
        const x=current[k*3],y=current[k*3+1],z=current[k*3+2];
        const fold=.049*sin(4*x+3*y+t*1.03)+.03*sin(8*z+4*y-t*1.13);
        const X=x*ct+z*st, Z=z*ct-x*st, Y=y*cx-(Z+fold)*sx;
        const depth=Z*cx+y*sx+fold;
        const dist=breath*(1+fold)/(1.04-depth*.24);
        px=center.x+(X*cr-Y*sr)*dist;py=center.y+(Y*cr+X*sr)*dist;
        lum=clamp(.55+depth*.85+.12*weights[m+3],.08,1.3);
        diameter=size*(1.85+depth*.68);
        const dx=px-mouse.x,dy=py-mouse.y,d2=dx*dx+dy*dy;
        if(d2<mouseRadius*mouseRadius && mouse.power>0){
          const q=1-sqrt(d2)/mouseRadius,f=q*q*mouse.power*(1.3+3.6*weights[m+2]);
          px+=f*(dx-dy*.21);py+=f*(dy+dx*.21);
          lum+=q*.55;
        }
      }
      if(timeline>0&&graph<1){
        const s=line[m],phase=TAU*s*3,lat=line[m+1]+t*.5;
        const tide=(.15+.85*abs(line[m+2]))*sin(lat+phase+t*.47);
        const bend=sin(phase+.7+t*.4)*.29+tide*.64+line[m+3]*.07;
        const lx=mobile?w*(.105+bend*.08):w*s;
        const ly=mobile?h*(.25+.66*s):h*(.44+bend*.106);
        px=mix(px,lx,timeline);py=mix(py,ly,timeline);
        diameter=mix(diameter,(mobile?.95:1.75),timeline);
        lum=mix(lum,(.48+.24*cos(lat))*(mobile?min(1,s*14,(1-s)*14):1),timeline);
      }
      if(graph>0){
        const node=nodes[cloud[m+3]],scale=node.r*(.94+.1*sin(t+cloud[m+3]));
        px=mix(px,node.x+cloud[m]*scale,graph);py=mix(py,node.y+cloud[m+1]*scale,graph);
        diameter=mix(diameter,1.52,graph);
        lum=mix(lum,node.alpha*.58/(1+cloud[m+2]),graph);
      }
      if(drift>0){
        px+=drift*(weights[m+2]-.5)*w*.47;
        py+=drift*line[m+3]*h*.61;
      }
      points[m]=px;points[m+1]=py;
      points[m+2]=diameter*weights[m];
      points[m+3]=lum*weights[m+1]*fade;
    }
    for(let i=0;i<STARS;i++){
      const j=i*4,m=(N+i)*4;
      points[m]=(starData[j]*w+cos(t*.14+j)*12+w)%w;
      points[m+1]=(starData[j+1]*h+t*(1+starData[j+2]*3))%h;
      points[m+2]=.8+1.95*starData[j+2]**4;
      points[m+3]=(.15+.53*starData[j+3])*(.72+.28*cos(t+i))*(points[m]<w*.45?.45:1);
    }
    draw(points,N+STARS,w,h,dpr);
  }
  return {paint,change};
}
