// Respect privacy signals before loading either analytics service.
const siteMetrics=(()=>{
  const endpoint='https://agentology-metrics.edamame-labs.workers.dev';
  function disabled(){
    return location.origin!=='https://agentology.org'||navigator.globalPrivacyControl||navigator.doNotTrack==='1';
  }
  if(!disabled()){
    const beacon=document.createElement('script');
    beacon.type='module';
    beacon.src='https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon',JSON.stringify({token:'7461c25a87174d7482a0f598312087c1'}));
    document.head.append(beacon);
  }
  // Our D1 counter receives only fixed public paths and event names.
  let current='',last='';
  function count(event){
    if(!current||disabled())return;
    fetch(endpoint+'/'+event+current,{method:'POST',mode:'no-cors',credentials:'omit',
      keepalive:true,referrerPolicy:'origin'}).catch(()=>{});
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.resource h3 a'))count('resource');
    if(e.target.closest('.offline a[download]'))count('exercise');
  });
  window.addEventListener('message',e=>{
    if(current==='/graph/'&&e.origin===location.origin&&e.data==='graph-selection'&&
       e.source&&e.source===document.querySelector('.graph-view iframe')?.contentWindow)count('node');
  });
  return {
    quiz(correct){count(correct?'correct':'retry');},
    play(){count('play');},
    finish(){count('finish');},
    scenario(){count('scenario');},
    print(){count('print');},
    page(path){
      current=path||'';
      if(current!==last)count('view');
      last=current;
    },
    complete(){count('complete');},
    copied(){count('prompt');}
  };
})();
