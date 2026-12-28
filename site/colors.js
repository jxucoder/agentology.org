// Read resolved CSS variables at the point of use, including the reading theme.
function agentColor(name){
  return getComputedStyle(document.documentElement).getPropertyValue('--'+name).trim();
}
