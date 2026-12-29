// Undirected PageRank. Records can link to each other in either editorial
// direction. Redistribute dangling mass uniformly across the current snapshot.
function rankSnapshot(vertices,edges){
  const count=vertices.length;
  if(!count)return;
  for(const v of vertices){v.degree=0;v.rank=1/count;}
  for(const [a,b] of edges){a.degree++;b.degree++;}
  for(let i=0;i<32;i++){
    let dangling=0,delta=0;
    for(const v of vertices){
      if(!v.degree)dangling+=v.rank;
      v.share=.85*v.rank/(v.degree||1);
    }
    for(const v of vertices)v.nextRank=(.15+.85*dangling)/count;
    for(const [a,b] of edges){a.nextRank+=b.share;b.nextRank+=a.share;}
    for(const v of vertices){delta+=Math.abs(v.rank-v.nextRank);v.rank=v.nextRank;}
    if(delta<1e-5)break;
  }
}

// Keep simulation coordinates separate from screen positions. Only the graph
// animation clock advances the solver, so pausing also freezes the forces.
const springs=atlasD3.forceLink().distance(.14).strength(e=>
  .046/Math.sqrt(Math.min(e.source.node.degree,e.target.node.degree)));
const charge=atlasD3.forceManyBody().distanceMin(.06).distanceMax(.52).theta(.88);
const globeForces=atlasD3.forceSimulation([],3).stop().velocityDecay(.38).alphaDecay(.046)
  .force('links',springs)
  .force('charge',charge)
  .force('spacing',atlasD3.forceCollide(p=>p.node.targetSize/270+.016).strength(.7))
  .force('gravity',alpha=>{
    for(const p of globeForces.nodes()){
      // Gentle gravity in the core grows progressively stronger toward
      // the outskirts. No node has a prescribed radius or direction.
      const r2=p.x*p.x+p.y*p.y+p.z*p.z;
      const pull=alpha*(.015+Math.min(.4,.36*r2**4));
      p.vx-=p.x*pull;
      p.vy-=p.y*pull;
      p.vz-=p.z*pull;
    }
  });
let forceTime=0;
function resetForces(vertices,edges,stationary=false){
  // New records branch out from their neighbors. Seed unrelated records
  // in a loose cloud without assigning them a place on a globe.
  const parents=new Map();
  for(const [a,b] of edges){
    if(a.body&&!b.body)parents.set(b,a.body);
    if(b.body&&!a.body)parents.set(a,b.body);
  }
  const bulk=vertices.filter(n=>!n.body).length>30;
  for(const n of vertices){
    if(n.body)continue;
    const origin=parents.get(n);
    const spread=origin ? .065 : bulk ? .32 : .14;
    const jitter=k=>spread*(2*((n.seed*k)%1)-1);
    n.body={node:n,x:(origin?.x||0)+jitter(.754877666),
      y:(origin?.y||0)+jitter(.569840291),z:(origin?.z||0)+jitter(.414213562)};
  }
  springs.links([]);
  globeForces.nodes(vertices.map(n=>n.body));
  charge.strength(-.00026*Math.pow(1000/Math.max(20,vertices.length),.22));
  springs.links(edges.map(([a,b])=>({source:a.body,target:b.body})));
  globeForces.alpha(.85);
  if(stationary)globeForces.tick(10);
}
function advanceForces(dt){
  if(globeForces.alpha()<.003)return;
  forceTime+=dt;
  while(forceTime>=1/40){
    forceTime-=1/40;
    globeForces.tick();
  }
}
