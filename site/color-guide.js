// The public palette is a view of production tokens, including paper mode.
const ColorGuide=(()=>{
  const roles=[
    ['agent','Ink blue','Agent or orchestrator'],
    ['worker','Sage','Workers and search tool'],
    ['user','Warm gray','User request']
  ];
  const ui=[['ink','Headings'],['body','Body copy'],['muted','Secondary text'],['accent','Links and actions'],['accent-hover','Hover'],['focus','Focus ring'],['chart','Chart series'],
    ['bg','Page'],['soft','Inset surface'],['wash','Selection'],['rule','Divider'],['border','Border'],['control','Control edge'],['stage-bottom','Scene floor'],['arrow','Direction marker']];
  const graph=['agent','model','benchmark','paper','party','topic','notice','exit','focus'];
  function swatch(token,label){
    return `<button class="paint-chip" data-paint="${token}" title="Copy --${token}"><i style="--chip:var(--${token})"></i>
      <span>${label}<code></code></span></button>`;
  }
  function markup(){
    return `<div class="palette-page">
      <p class="lead">Evergreen marks links and controls. In the simulations, the agent in ink blue decides what happens next. Workers share a sage uniform. Each holds a sheet showing its task.</p>
      <div class="paint-actions"><label>Copy as <select id="copyMode"><option value="hex">Hex value</option><option value="token">CSS variable</option></select></label>
      <small>Choose any swatch to copy it.</small></div>
      <h2>Simulation roles</h2>
      <div class="paint-roles">${roles.map(([key,label,meaning])=>`<div>
        <div><strong>${label}</strong><small>${meaning}</small></div>
        ${swatch('role-'+key,'Object')}${swatch('text-'+key,'Label')}
        <span class="paint-ratio" data-contrast="text-${key} stage-bottom"></span></div>`).join('')}</div>
      <p class="muted">Object colors apply to 3D materials and messages. The darker label colors keep small text readable. Ratios compare each label to the darker end of the scene background.</p>
      <p><a href="#react">ReAct</a> · <a href="#orchestrator-workers">Orchestrator and workers</a></p>
      <h2>Reading and controls</h2>
      <p>Change the page color under <strong>Aa</strong> to preview the white and paper themes. The palette follows the selected theme.</p>
      <div class="paint-grid">${ui.map(([k,l])=>swatch(k,l)).join('')}</div>
      <div class="paint-type">${[['ink','Heading'],['body','Body'],['muted','Secondary'],['accent','Link']].map(([k,l])=>`<span style="color:var(--${k})">${l} <span data-contrast="${k} bg"></span></span>`).join('')}</div>
      <h2>Feedback</h2>
      <p>Use a named status to distinguish a worker’s role from the outcome of its work. When a test fails, a red cross appears on the worker’s sheet.</p>
      <div class="paint-status">${[['success','✓  Passed'],['warning','!  Review needed'],['error','×  Failed']].map(([k,label])=>`<div style="color:var(--${k});background:var(--${k}-bg);border-color:var(--${k}-line)">${swatch(k,label)}<small data-contrast="${k} ${k}-bg"></small></div>`).join('')}</div>
      <h2>Knowledge graph</h2>
      <p>The <a href="kinetic/?v=6#graph">dark graph</a> uses lighter colors to distinguish types of records. Citron marks the current focus and playback controls.</p>
      <div class="paint-grid night">${graph.map(k=>swatch('atlas-'+k,k==='exit'?'Retirement':k[0].toUpperCase()+k.slice(1))).join('')}</div>
      <p class="muted">All swatches read directly from <a href="colors.css">colors.css</a>. Colors on the rendered models vary with lighting.</p>
    </div>`;
  }
  function luminance(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(part=>{
      const value=parseInt(part,16)/255;
      return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;
    });
    return .2126*r+.7152*g+.0722*b;
  }
  function refresh(){
    document.querySelectorAll('[data-paint]').forEach(b=>{
      const name=b.dataset.paint,value=agentColor(name).toUpperCase();
      b.querySelector('code').textContent=value;
      b.title='Copy '+(document.querySelector('#copyMode').value==='hex'?value:'var(--'+name+')');
    });
    document.querySelectorAll('[data-contrast]').forEach(el=>{
      const [a,b]=el.dataset.contrast.split(' ').map(name=>luminance(agentColor(name)));
      const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      el.textContent=ratio.toFixed(2)+'∶1';
      el.title='Text contrast ratio';
    });
  }
  function bind(notice){
    refresh();
    document.querySelector('#copyMode').onchange=refresh;
    document.querySelectorAll('[data-paint]').forEach(b=>b.onclick=async()=>{
      const value=b.title.slice(5);
      try{await navigator.clipboard.writeText(value);notice('Copied '+value);}
      catch{window.prompt('Copy this value',value);}
    });
  }
  return {markup,bind,refresh};
})();
