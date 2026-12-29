// The strip reverses its transverse coordinate after one turn.
function mobiusSurface(u,v,put){
  const across=.30*(v/Math.PI-1);
  const twist=.5*u+1.12+.23*sin(2*u);
  const r=.73+across*cos(twist);
  const z=across*sin(twist)+.12*sin(2*u+.45);
  put(0,r*cos(u),r*sin(u)*.35-z*.67+.09*cos(u),z*.65+.47*r*sin(u));
}
