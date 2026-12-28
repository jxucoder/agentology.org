// Standalone encyclopedia exhibits. Each page owns its controls and event handlers.
const metricsExhibits = (() => {
  const citation=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const recordLink=(id,label=title(id))=>`<a href="#record/${id}">${label}</a>`;
  const openAI='https://openai.com/index/introducing-gpt-oss/';
  const models=[
    ['oss20','gpt-oss-20b',21,3.6,openAI],
    ['q3Model','Qwen3-30B-A3B',30.5,3.3,'https://huggingface.co/Qwen/Qwen3-30B-A3B'],
    ['mix8','Mixtral 8×7B',47,13,'https://arxiv.org/abs/2401.04088'],
    ['oss120','gpt-oss-120b',117,5.1,openAI],
    ['q3Model','Qwen3-235B-A22B',235,22,'https://huggingface.co/Qwen/Qwen3-235B-A22B'],
    ['v3','DeepSeek-V3',671,37,'https://arxiv.org/abs/2412.19437']
  ];
  const share=(total,active)=>(100*active/total).toFixed(1)+'%';
  function parameters(){
    return `<div class="metrics">
      <p>An agent can use a language model to choose its next action. A <strong>parameter</strong> is a learned number in that model. A mixture of experts (MoE) model routes each token through a selection of expert networks, so the full model can be much larger than the portion it uses for one token.</p>
      <h2>How much of a model runs at once?</h2>
      <p>${citation(models[5][4],'DeepSeek-V3')} activates 37 billion of its 671 billion parameters per token. Compare that fraction with the other models, then switch to absolute counts. Which model uses the most parameters per token?</p>
      <label class="metric-field">Compare
        <select id="metric-unit"><option value="share">Active share of each model</option><option value="active">Active parameters per token</option><option value="total">Total parameters</option></select>
      </label>
      <div id="metric-bars"></div>
      <p id="metric-reading" aria-live="polite"></p>
      <h2>Reported counts</h2>
      <p>Each count is in billions (B). Divide active by total and multiply by 100 for the percentage. The figures below use the rounded counts in each source. The Qwen links lead to the shared Qwen3 family entry.</p>
      <div class="table-wrap"><table><thead><tr><th>Model</th><th>Total</th><th>Active</th><th>Share</th><th>Source</th></tr></thead>
      <tbody>${models.map(([id,name,n,a,url])=>`<tr><th scope="row">${recordLink(id,name)}</th><td>${n}B</td><td>${a}B</td><td>${share(n,a)}</td><td>${citation(url,'Report')}</td></tr>`).join('')}</tbody></table></div>
      <h2>What the ratio leaves out</h2>
      <p>Shared layers also run on each token. For example, ${citation(models[2][4],'Mixtral')} selects two of eight experts per layer, but dividing 2 by 8 misses the shared weights. Using the paper’s rounded counts gives about 27.7% active.</p>
      <p>The full weights still need storage. To estimate the cost of an agent task, also measure the tokens in each turn, the number of turns, tool latency and hardware. A smaller active fraction alone cannot predict cost or <a href="#benchmarks">task success</a>.</p>
      <p>For a different trade-off, try varying model size under a fixed training budget in <a href="#scaling">Scaling laws</a>.</p>
    </div>`;
  }
  function bindParameters(root){
    const unit=root.querySelector('#metric-unit');
    function draw(){
      const mode=unit.value;
      const value=([,,n,a])=>mode==='share'?a/n:mode==='total'?n:a;
      const max=mode==='share'?1:Math.max(...models.map(value));
      const sorted=[...models].sort((a,b)=>value(b)-value(a));
      root.querySelector('#metric-bars').innerHTML=sorted.map(row=>{
        const [id,name,n,a]=row;
        return `<div class="metric-bar">${recordLink(id,name)}<span aria-hidden="true"><i style="width:${100*value(row)/max}%"></i></span><strong>${mode==='share'?share(n,a):value(row)+'B'}</strong></div>`;
      }).join('');
      root.querySelector('#metric-reading').textContent={
        share:'Each track represents 100% of that model. Mixtral has the largest active fraction in this group.',
        active:'Each track represents 37B parameters. DeepSeek-V3 uses the most per token here, despite its low active fraction.',
        total:'Each track represents 671B parameters. The largest model here stores about 32 times as many parameters as the smallest.'
      }[mode];
    }
    unit.onchange=draw;
    draw();
  }

  function scaling(){
    return `<div class="metrics">
      <p>A <strong>scaling law</strong> describes how a measured quantity changes with scale. Researchers found that language model prediction loss often follows a ${citation('https://arxiv.org/abs/2001.08361','power law')} as training data, model size or compute grows. Lower loss means the model assigned more probability to the observed tokens on average.</p>
      <h2>Can a bigger model do worse?</h2>
      <p>Give a dense model a fixed training budget. Doubling its <a href="#parameters">parameter count</a> roughly halves the training tokens you can afford. Move the slider to see where this trade-off turns. B means billion.</p>
      <label class="metric-field">Training budget
        <select id="metric-budget"><option value="6e20">6 × 10²⁰ FLOPs</option><option value="6e21" selected>6 × 10²¹ FLOPs</option><option value="6e22">6 × 10²² FLOPs</option></select>
      </label>
      <div class="metric-plot">
        <div class="muted">Predicted loss · lower is better</div>
        <div id="metric-curve" aria-hidden="true"></div>
        <label for="metric-size">Model size on a logarithmic scale</label>
        <input id="metric-size" type="range" min="0" max="200" value="130" step="1">
        <div class="metric-axis" aria-hidden="true"><span>1B</span><span>10B</span><span>100B</span></div>
      </div>
      <div id="metric-values" aria-live="polite"></div>
      <button type="button" id="metric-best">Find the lowest loss</button>
      <p id="metric-note"></p>
      <h2>How the curve works</h2>
      <p>Let <em>N</em> count parameters and <em>D</em> count training tokens, both in individual units. The estimated training cost is <strong>6ND</strong> floating-point operations (FLOPs). Each point uses the selected budget divided by 6N to find D.</p>
      <p class="metric-formula">Loss ≈ 1.69 + 406.4 / N<sup>0.34</sup> + 410.7 / D<sup>0.28</sup></p>
      <p>The first fraction shrinks as the model grows. The second grows when the token budget shrinks. Their sum produces a valley. Increasing the compute budget moves the bottom of that valley to the right.</p>
      <h2>How far to trust it</h2>
      <p>This illustration uses rounded coefficients from ${citation('https://arxiv.org/pdf/2203.15556#page=25','Hoffmann et al., equation 10')} (2022). A ${citation('https://arxiv.org/abs/2404.10102','replication study')} questioned that fit. Some settings extrapolate beyond the experiments. Treat the location of the minimum as a property of this formula.</p>
      <p>For a deployed agent, separately <a href="#benchmarks">evaluate tool choices</a>, reliability over many steps and inference cost. This curve models dense pretraining loss only.</p>
    </div>`;
  }
  function bindScaling(root){
    const budget=root.querySelector('#metric-budget'),slider=root.querySelector('#metric-size');
    const size=i=>1e9*10**(i/100);
    const tokens=i=>Number(budget.value)/(6*size(i));
    const loss=i=>1.69+406.4/size(i)**.34+410.7/tokens(i)**.28;
    const format=n=>Number((n/1e9).toPrecision(3)).toLocaleString('en-US')+'B';
    let best=0;
    function draw(){
      const values=Array.from({length:201},(_,i)=>loss(i));
      const lo=Math.floor(Math.min(...values)*20)/20,hi=Math.ceil(Math.max(...values)*20)/20;
      best=values.indexOf(Math.min(...values));
      const i=Number(slider.value);
      const y=v=>100*(hi-v)/(hi-lo);
      const pts=values.map((v,j)=>j+','+y(v)).join(' ');
      root.querySelector('#metric-curve').innerHTML=`
        ${[hi,(hi+lo)/2,lo].map(v=>`<span style="top:${y(v)}%">${v.toFixed(3)}</span>`).join('')}
        <svg viewBox="0 0 200 100" preserveAspectRatio="none">
          <polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
        </svg><i style="left:${i/2}%;top:${y(values[i])}%"></i>`;
      slider.setAttribute('aria-valuetext',format(size(i))+' parameters');
      root.querySelector('#metric-values').innerHTML=[['Parameters',format(size(i))],['Tokens',format(tokens(i))],['Loss',values[i].toFixed(4)]].map(([label,v])=>`<div>${label}<strong>${v}</strong></div>`).join('');
      root.querySelector('#metric-note').textContent=i===best?'This is the lowest of 201 sampled points. Try a different budget and find the minimum again.':i<best?'Try increasing model size. Here the gain from extra parameters outweighs the cost of fewer tokens.':'Try reducing model size. Here the extra training tokens can more than offset the smaller model.';
    }
    budget.onchange=slider.oninput=draw;
    root.querySelector('#metric-best').onclick=()=>{slider.value=best;draw();};
    draw();
  }

  // Group by what an attempt asks the system to do. Categories are editorial.
  const families={
    'Agents and tools':['agentB','gaiaB','osB','tauB','terminalB'],
    'Web use':['browseB','mindB','visualB','webB'],
    'Programming':['humanB','liveB','sweB','verifiedB'],
    'Knowledge and reasoning':['arcB','bbhB','gpqaB','gsmB','hleB','mathB','mmluB'],
    'Language':['glueB','hella','squadB','superB']
  };
  const checks={
    agentB:'Which environments contribute to the aggregate?',
    gaiaB:'Can the system open files and use a browser?',
    osB:'Which applications and desktop actions are available?',
    tauB:'Does the agent follow policy as well as satisfy the customer?',
    terminalB:'Which shell tools, timeouts and retries are allowed?',
    browseB:'What search tools and query budget can the agent use?',
    mindB:'Does evaluation check individual actions or the whole task?',
    visualB:'Which visual inputs are available to the agent?',
    webB:'How does the evaluator verify a change to website state?',
    humanB:'How many function samples can the system submit?',
    liveB:'What date range does the problem set cover?',
    sweB:'Which repository snapshot and test suite are used?',
    verifiedB:'Is the other score on the same 500 issues?',
    arcB:'Does the report use the Easy or Challenge split?',
    bbhB:'Which reasoning prompts and examples were supplied?',
    gpqaB:'Which subset and external resources were allowed?',
    gsmB:'Is a calculator or code execution available?',
    hleB:'Does the run include image-based questions?',
    mathB:'How does the grader handle equivalent expressions?',
    mmluB:'Are example questions provided in the prompt?',
    glueB:'Which individual tasks drive the overall score?',
    hella:'How are candidate endings ranked?',
    squadB:'Which version of the dataset is in use?',
    superB:'Which task metrics are averaged together?'
  };
  const benchmarkIDs=()=>ids.filter(i=>type(i)==='Benchmark').sort((a,b)=>title(a).localeCompare(title(b),'en'));
  const family=id=>Object.keys(families).find(name=>families[name].includes(id))||'Other';
  const sourceLink=id=>citation(records[sources(id)[0]].url[0],'Original source');
  function benchmarks(){
    const all=benchmarkIDs();
    return `<div class="metrics">
      <p>A <strong>benchmark</strong> specifies a set of tasks and a way to score attempts. Two systems can both score 70% while doing different work. To assess a coding assistant, for example, decide whether you need it to write a function or fix a bug across a repository.</p>
      <h2>Compare two benchmarks</h2>
      <div class="metric-pair">${['humanB','sweB'].map((selected,index)=>`<div>
        <select aria-label="Benchmark ${index+1}">${all.map(id=>`<option value="${id}"${selected===id?' selected':''}>${title(id)}</option>`).join('')}</select>
        <div class="metric-summary" aria-live="polite"></div>
      </div>`).join('')}</div>
      <p id="metric-verdict" aria-live="polite"></p>
      <h2>Browse the collection</h2>
      <p>These editorial groups describe the main task. Some benchmarks span multiple skills. Follow any title to see its connections in the archive.</p>
      <label class="metric-field">Task
        <select id="metric-family"><option value="">All tasks (${all.length})</option>
        ${[...new Set(all.map(family))].sort().map(name=>`<option>${name}</option>`).join('')}</select>
      </label>
      <div class="table-wrap"><table><thead><tr><th>Benchmark</th><th>What the system does</th></tr></thead><tbody id="metric-list"></tbody></table></div>
      <h2>Read a score critically</h2>
      <p>The ${citation('https://arxiv.org/abs/2310.06770','original SWE-bench paper')} describes 2,294 issues. ${citation('https://openai.com/index/introducing-swe-bench-verified/','SWE-bench Verified')} selects 500 human-reviewed issues. A score increase across those two sets could reflect the choice of tasks. To measure progress, rerun both systems on the same issues with the same tools and attempt limits.</p>
      <p>For agents, report the model, instructions, tools, step budget and cost alongside success rates. Even a model with the same <a href="#parameters">parameter count</a> can behave differently with a different set of tools.</p>
    </div>`;
  }
  function bindBenchmarks(root){
    const pair=[...root.querySelectorAll('.metric-pair select')];
    function compare(){
      pair.forEach((s,i)=>{
        const id=s.value;
        for(const option of s.options)option.disabled=option.value===pair[1-i].value;
        s.nextElementSibling.innerHTML=`<p class="muted">${family(id)}</p>
          <p>${blurb(id)}</p><p><strong>Check</strong> · ${checks[id]||'What conditions apply?'}</p>
          ${recordLink(id,'Archive entry')} · ${sourceLink(id)}`;
      });
      const [a,b]=pair.map(s=>s.value);
      const note=pair.every(s=>['sweB','verifiedB'].includes(s.value))
        ?'These sets overlap. Verified uses a reviewed subset of the original issues, so compare both systems on that same subset.'
        :pair.every(s=>['sweB','verifiedB','humanB'].includes(s.value))
        ?'A correct function can pass HumanEval without the system ever having to locate a bug in a repository. Use a repository benchmark to test that skill.'
        :family(a)===family(b)?'The tasks belong to the same broad group. Check whether both graders require the same kind of result before interpreting a score gap.'
        :'The two tests target different skills. Report the results separately and choose the task closest to the one you want to automate.';
      root.querySelector('#metric-verdict').textContent=note;
    }
    const filter=root.querySelector('#metric-family');
    function filterList(){
      root.querySelector('#metric-list').innerHTML=benchmarkIDs().filter(id=>!filter.value||family(id)===filter.value)
        .map(id=>`<tr><th scope="row">${recordLink(id)}</th><td>${blurb(id)}</td></tr>`).join('');
    }
    pair.forEach(s=>s.onchange=compare);
    filter.onchange=filterList;
    compare();
    filterList();
  }
  return {parameters:[parameters,bindParameters],scaling:[scaling,bindScaling],benchmarks:[benchmarks,bindBenchmarks]};
})();

function metricsPage(id){return metricsExhibits[id][0]();}
function bindMetrics(id){metricsExhibits[id][1](document.querySelector('.metrics'));}
