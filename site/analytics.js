// Send only fixed public paths and event names. Never send form inputs or URLs.
const siteMetrics=(()=>{
  const endpoint='https://agentology-metrics.edamame-labs.workers.dev';
  let current='',last='';
  function count(event){
    if(!current||location.origin!=='https://agentology.org'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
    fetch(endpoint+'/'+event+current,{method:'POST',mode:'no-cors',credentials:'omit',
      keepalive:true,referrerPolicy:'origin'}).catch(()=>{});
  }
  return {
    page(path){
      current=path||'';
      if(current!==last)count('view');
      last=current;
    },
    complete(){count('complete');},
    copied(){count('prompt');}
  };
})();
