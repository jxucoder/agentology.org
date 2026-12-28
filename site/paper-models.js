// A point is [right, up, toward viewer] in hundredths of the figure scale.
// Each panel has a value relative to its role color. Parts rotate at the
// crease through their pivot. Faces are listed back to front for Canvas 2D.
function foldedFigure(key,color,workers=3){
  const parts=[];
  function part(name,pivot=[0,0,0]){
    const p={name,pivot,faces:[],rx:0,ry:0,rz:0,dx:0,dy:0,show:true};
    parts.push(p);
    return (value,...points)=>{
      const tint=typeof value==='string'?value:'#'+color.slice(1).match(/../g).map(hex=>{
        const v=parseInt(hex,16);
        return Math.round(value<1?v*value:v+(255-v)*(value-1)).toString(16).padStart(2,'0');
      }).join('');
      p.faces.push({tint,points});
    };
  }
  const cream='#fbf7ea',ink='#233431';
  if(['agent','lead','code','tests','docs'].includes(key)){
    // A cut-and-fold uniform shared by every decision maker. Coordinates of
    // the hood, eyes, and sleeves are independent of the sheet they hold.
    const coat=part('coat');
    for(const side of [-1,1]){
      const a=(x,y,z)=>[side*x,y,z];
      coat(.63,a(6,-41,2),a(28,-41,4),a(33,-57,12),a(8,-57,17));
      coat(.91,a(8,-57,17),a(21,-48,20),a(33,-57,12));
      coat(.76,a(0,14,3),a(29,2,-6),a(36,-45,0),a(0,-51,13));
      coat(1.15,a(0,8,15),a(27,-9,17),a(36,-45,0),a(0,-51,13));
      coat(1.36,a(0,12,14),a(35,-2,3),a(19,-23,16));
      coat(.91,a(35,-2,3),a(54,-29,16),a(34,-38,37),a(19,-23,16));
      coat(1.28,a(35,-2,3),a(54,-29,16),a(42,-25,32));
    }
    const hood=part('hood',[0,12,0]);
    const peak=[0,79,0],fold=[0,68,33],nose=[0,61,36],chin=[0,3,34];
    for(const side of [-1,1]){
      const a=(x,y,z)=>[side*x,y,z];
      const top=a(44,69,1),rear=a(56,25,-9),corner=a(43,8,14),rim=a(42,53,32);
      hood(.8,rear,corner,rim);
      hood(1.15,peak,top,rim,fold);
      hood(1.33,fold,rim,nose);
      hood(.74,nose,rim,a(40,48,29));
      hood(.67,corner,a(40,48,29),rim);
      hood(.62,a(32,11,30),a(40,48,29),rim);
      hood(.82,corner,a(32,11,30),a(40,48,29));
      hood(1.07,corner,chin,a(32,11,30));
      hood(1.24,top,a(55,55,0),rim);
      hood(.88,a(55,55,0),rear,rim);
      // One continuous warm sheet set back from the rim.
      hood(cream,[0,59,31],a(40,48,29),a(32,11,30),chin);
      hood(.63,nose,a(40,48,29),[0,59,31]);
      hood(1.14,a(32,11,30),corner,a(39,4,17),chin);
    }
    const eyes=part('eyes',[0,12,0]);
    for(const x of [-16,16])eyes(ink,[x-3.6,39,34],[x+3.6,39,34],[x+3.6,25,34],[x-3.6,25,34]);
    const page=part('task',[0,-26,42]);
    page(.5,[-34,-14,39],[34,-14,39],[32,-52,40],[-32,-52,40]);
    page(cream,[-34,-11,42],[34,-11,42],[31,-49,45],[-31,-49,45]);
    page('#d5cfbd',[23,-11,46],[34,-11,46],[33,-21,46]);
    for(const side of [-1,1]){
      const a=(x,y,z)=>[side*x,y,z];
      page(.97,a(52,-29,18),a(36,-42,44),a(24,-34,49));
      page(1.34,a(52,-29,18),a(38,-22,42),a(24,-34,49));
      page(.78,a(24,-34,49),a(36,-42,44),a(28,-43,47));
    }
    // Printed task glyphs. Link their origin to the page to keep the ink
    // registered as a worker lifts the file and reports a result.
    const print=part('print',[0,-26,42]);
    function line(f,x,y,u,v,w=4,c=ink){
      const k=.5*w/Math.hypot(u-x,v-y),dx=(v-y)*k,dy=(x-u)*k;
      f(c,[x+dx,y+dy,47],[x-dx,y-dy,47],[u-dx,v-dy,47],[u+dx,v+dy,47]);
    }
    if(key==='code'){
      for(const side of [-1,1]){
        line(print,side*10,-22,side*19,-31);
        line(print,side*19,-29,side*10,-38);
      }
      line(print,-4,-41,4,-19);
    }else if(key==='tests'){
      // The check is still pending until a result comes back.
      for(const sign of [-1,1]){
        line(print,sign*11,-19,sign*11,-41,4);
        line(print,-13,-30+sign*10,13,-30+sign*10,4);
      }
    }else if(key==='docs'){
      for(let i=0;i<3;i++)line(print,-15,-22-8*i,i===2?4:15,-22-8*i);
    }else if(key==='lead'){
      line(print,0,-19,0,-29,5);line(print,-16,-29,16,-29);
      for(const x of (workers===2?[-14,14]:[-14,0,14]))line(print,x,-29,x,-39,5);
    }else{
      line(print,-15,-21,-5,-30);line(print,-5,-29,-15,-38);line(print,-1,-38,16,-38);
    }
    const cross=part('cross',[0,-26,42]);
    for(const side of [-1,1])line(cross,side*10,-20,-side*10,-40,5,agentColor('error'));
    {
      const check=part('check',[0,-26,42]);
      const green=agentColor('success');
      line(check,-14,-29,-4,-39,5,green);line(check,-7,-39,13,-20,5,green);
    }
  }else if(key==='user'){
    const cover=part('cover');
    cover(.7,[-62,15,-4],[0,61,-11],[62,15,-4]);
    cover(.57,[-62,15,-4],[62,15,-4],[62,-55,-4],[-62,-55,-4]);
    for(const x of [-62,62])cover(.81,[x,15,-4],[x,15,5],[x,-55,6],[x,-55,-4]);
    const note=part('note');
    note(cream,[-47,-23,0],[-47,34,0],[47,34,0],[47,-23,0]);
    for(let i=0;i<3;i++){
      const y=22-i*11,x=i?31:8;
      note(i?1.63:1.05,[-34,y,1],[x,y,1],[x,y-4,1],[-34,y-4,1]);
    }
    const flap=part('flap');
    flap(1.3,[-62,15,5],[-62,-55,6],[1,-21,15]);
    flap(.92,[62,15,5],[62,-55,6],[-1,-21,15]);
    flap(.68,[-62,-55,6],[0,-15,18],[62,-55,6]);
    flap(1.12,[-62,-55,6],[0,-19,22],[62,-55,6]);
  }else if(key==='tool'){
    for(let j=0;j<3;j++){
      const x=-66+44*j,y=j===1?12:-6,z=j===1?16:-14;
      const page=part('page'+j,[x,y,z]);
      const at=(u,v)=>[x+44*u,y*(1-2*u)+v,z*(1-2*u)];
      page([1.28,.87,1.09][j],at(0,-42),at(0,37),at(1,37));
      page([1.17,.74,.97][j],at(0,-42),at(1,37),at(1,-42));
      const road=(u,v)=>{const a=at(u,v);a[2]+=1;return a;};
      const slope=j===1?-18:18;
      page(cream,road(0,-10-slope),road(1,-10+slope),road(1,-14+slope),road(0,-14-slope));
    }
    const pin=part('pin');
    pin(.59,[0,0,35],[-24,43,30],[0,32,42]);
    pin(.88,[0,0,35],[24,43,30],[0,32,42]);
    pin(1.16,[-24,43,30],[0,66,30],[0,32,42]);
    pin(.77,[24,43,30],[0,66,30],[0,32,42]);
    pin(cream,[0,33,45],[10,43,45],[0,53,45],[-10,43,45]);
  }else if(['ledger','sheet','folder'].includes(key)){
    const back=part('back');
    back(.72,[-52,-47,-8],[-52,43,-8],[50,43,-8],[50,-47,-8]);
    if(key==='folder')back(.85,[-52,42,-8],[-52,54,-8],[-10,54,-8],[0,42,-8]);
    const page=part('leaf',[0,-25,0]);
    page(cream,[-44,-40,2],[-44,49,2],[26,49,2],[44,32,2],[44,-40,2]);
    page(1.55,[26,49,3],[26,31,4],[44,32,3]);
    for(let i=0;i<5;i++){
      const y=31-i*14,end=i%2?33:18;
      page(i===0?.72:1.24,[-32,y,4],[end,y,4],[end,y-4,4],[-32,y-4,4]);
      if(key==='ledger')page(.82,[-17,y+2,5],[-13,y+2,5],[-13,y-9,5],[-17,y-9,5]);
    }
    if(key==='folder'){
      const flap=part('coverFold',[0,-47,12]);
      flap(1.08,[-52,-47,12],[-61,13,25],[61,13,25],[52,-47,12]);
      flap(1.28,[-52,-47,13],[-61,13,26],[61,13,26]);
      flap(cream,[-24,-9,25],[24,-9,25],[24,-21,23],[-24,-21,23]);
    }
  }else if(key==='screen'){
    const base=part('stand');
    base(.66,[-14,0,-10],[14,0,-10],[22,-46,0],[-22,-46,0]);
    base(1.3,[-35,-49,14],[-21,-40,-7],[21,-40,-7],[35,-49,14]);
    base(.72,[-35,-49,14],[35,-49,14],[35,-54,14],[-35,-54,14]);
    base(.71,[-64,-28,-6],[64,-28,-6],[64,53,-6],[-64,53,-6]);
    base(1.28,[-64,-28,0],[64,-28,0],[64,53,0],[-64,53,0]);
    base(cream,[-56,-18,1],[56,-18,1],[56,44,1],[-56,44,1]);
    base(.73,[-56,32,2],[56,32,2],[56,44,2],[-56,44,2]);
    for(const x of [-50,-41,-32])base(cream,[x,36,3],[x+5,36,3],[x+5,41,3],[x,41,3]);
    for(let i=0;i<3;i++){
      const y=21-12*i,w=i===1?31:0;
      base(1.23,[-44,y,2],[w,y,2],[w,y-5,2],[-44,y-5,2]);
    }
    const pointer=part('cursor');
    pointer(ink,[6,12,9],[35,-4,9],[22,-6,9],[17,-19,9]);
  }else if(key==='shield'){
    const face=part('gate',[-47,0,0]);
    for(const side of [-1,1]){
      const point=(x,y,z)=>[side*x,y,z];
      face(side<0?1.24:.86,[0,62,5],point(50,39,0),point(40,-22,1),[0,-56,8],[0,1,22]);
      face(side<0?1.08:.72,[0,62,5],[0,1,22],point(50,39,0));
      face(side<0?.85:.57,point(40,-22,1),[0,-56,8],[0,1,22]);
    }
    face(cream,[0,24,24],[-13,11,24],[0,-1,24],[13,11,24]);
    face(cream,[0,10,25],[-7,-17,25],[7,-17,25]);
  }else if(key==='clock'||key==='voice'){
    const rim=part('rim');
    const pt=(i,r,z)=>[r*Math.sin(i*Math.PI/6),r*Math.cos(i*Math.PI/6),z];
    for(let i=0;i<12;i++){
      rim(i%2?1.08:.76,pt(i,55,0),pt(i+1,55,0),pt(i+1,45,8),pt(i,45,8));
      rim(cream,pt(i,45,8),pt(i+1,45,8),[0,0,8]);
      if(key==='clock')rim(.73,pt(i,42,9),pt(i+.14,42,9),pt(i+.14,34,9),pt(i,34,9));
    }
    if(key==='clock'){
      rim(.72,[0,-4,10],[-22,9,10],[-21,15,10],[3,2,10]);
      const hand=part('meter');
      hand(ink,[-3,-4,11],[3,-4,11],[1,32,11],[-2,32,11]);
    }else{
      for(let i=-3;i<=3;i++){
        const x=i*10,h=[21,11,26,8][Math.abs(i)];
        part(i%2?'wave':'bar')(.78,[x-3,h,11],[x+3,h,11],[x+3,-h,11],[x-3,-h,11]);
      }
    }
  }else if(key==='plane'){
    const f=part('dart');
    f(1.34,[13,0,0],[-10,8,1],[-5,0,2]);
    f(.66,[13,0,0],[-5,0,2],[-6,-5,1]);
    f(1,[13,0,0],[-3,-2,3],[-10,-9,0]);
  }
  return parts;
}
