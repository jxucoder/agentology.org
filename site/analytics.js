// Send only fixed public paths and event names. Never send form inputs or URLs.
const siteMetrics=(()=>{
  const endpoint='https://agentology-metrics.edamame-labs.workers.dev';
  let current='',last='';
  function count(event){
    if(!current||location.origin!=='https://agentology.org'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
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
