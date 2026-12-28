// The encyclopedia and the graph replay share a single chronological catalog.
function historyPage(id){
  const grave=id==='graveyard';
  const link=(key,label=title(key))=>`<a href="#record/${key}">${label}</a>`;
  const timelinesIntro=()=>{
    const stories=[
      ['What can a spacecraft decide on its own?',
        `On Deep Space 1, ${link('event_remote_remoteAgent_19990607','Remote Agent')} tested onboard planning and fault recovery. On Mars, Curiosity’s ${link('event_aegis_aegisBot_20160721','AEGIS')} chose targets for a laser. ${link('event_percy_perseverance_20210701','Perseverance')} could pick a route around obstacles. Each design hands the machine a different decision. Which one would you want a person to review?`],
      ['Can a program that writes a function fix a bug?',
        `${link('paper_humaneval','HumanEval')} tests generated Python functions. ${link('paper_swebench','SWE-bench')} asks a system to change a repository to resolve a GitHub issue. The second task also requires finding the relevant code. Even the test set matters. Human reviewers selected 500 issues for ${link('event_verified_verifiedB_20240813','SWE-bench Verified')}.`],
      ['Who actually ran the AI shop?',
        `${link('claudius','Claudius')} could ${link('pricing','set prices')}, while people ${link('stock','restocked the shelves')}. The shop ${link('phase1','lost money in phase one')}. In ${link('phase2','phase two')}, weekly margins improved as models, tools and management changed together. The experiment leaves open which change helped most.`],
      ['When did GPT-4 disappear?',
        `${link('event_gpt4end_gptFour_20250430','GPT-4 left ChatGPT')} in April 2025. Developers using the API had several different deadlines. The <a href="#graveyard">graveyard</a> explains how one name can have four retirement dates.`]
    ];
    return `<p>In 1966, ${link('event_eliza_elizaBot_1966','ELIZA')} answered messages while researchers at SRI began teaching ${link('event_shakey_shakeyBot_1966','Shakey')} to move through a room. What happened when machines could both understand instructions and act on them?</p>
      <p><a href="kinetic/?v=3#evolution">Watch the graph grow from 1966</a> · <a href="kinetic/?v=3#graph">Explore the full graph</a></p>
      <h2>Questions from the archive</h2>
      <div class="hp-stories">${stories.map(([question,answer])=>`<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>
      <h2>Milestones</h2>
      <p class="muted hp-note">Dates follow the event, a paper’s first submission or a project’s published report. Some early sources give only a month or year.</p>`;
  };
  const graveIntro=()=>{
    const entries=[
      ['event_gpt4end_gptFour_20250430','ChatGPT'],
      ['event_deprecated_gptFour_20250606','32K API versions'],
      ['event_deprecated_gptFour_20260326','gpt-4-0314'],
      ['event_deprecated_gptFour_20261023','gpt-4 and gpt-4-0613']
    ];
    const elapsed=key=>(Date.parse(when(key))-Date.parse(when(entries[0][0])))/86400000;
    const span=elapsed(entries.at(-1)[0]);
    return `<p>When did ${link('gptFour','GPT-4')} retire? For ChatGPT users, the answer was April 30, 2025. Developers using the <code>gpt-4</code> API name had another <strong>${span} days</strong>.</p>
      <h2>Four endings for GPT-4</h2>
      <figure class="hp-plot">
        <figcaption class="muted hp-note">Days since GPT-4 left ChatGPT</figcaption>
        ${entries.map(([key,name])=>`<a class="hp-bar" href="#record/${key}">
          <span>${name}</span>
          <span class="hp-track" aria-hidden="true"><span style="width:${elapsed(key)/span*100}%"></span></span>
          <span class="hp-days">Day ${elapsed(key)}</span>
          <time datetime="${when(key)}">${friendlyDate(key)}</time></a>`).join('')}
      </figure>
      <p>${link('event_gpt4end_gptFour_20250410','OpenAI’s April notice')} covered ChatGPT, where GPT-4o took over. The 32K versions, a dated snapshot and the general API name each had their own deadlines. To reproduce an old agent run, look for the exact model ID and the service that hosted it.</p>
      <p class="muted hp-note">Sources · <a href="${records.source_gpt4end.url[0]}">ChatGPT release notes</a> · <a href="${records.source_deprecated.url[0]}">OpenAI API deprecations</a> · <a href="kinetic/?v=3#gpt-4">GPT-4 lifecycle graph</a></p>
      <h2>Retirements and notices</h2>
      <p class="muted hp-note">A notice announces a change. A retirement marks the end of access through the named channel. For managed agents, the date applies to the agent version on that service. The underlying model may still be available. Check the linked provider records for current availability.</p>`;
  };
  return `<div class="history-page" data-archive="${id}">
    ${grave?graveIntro():timelinesIntro()}
    <form class="hp-filters" role="search" aria-label="${grave?'Retirement':'Timeline'} filters">
      <label>Collection<select name="topic"></select></label>
      <label>Organization<select name="org"></select></label>
      <label>Year<select name="year"></select></label>
      <label>Order<select name="order"><option value="asc">Oldest first</option><option value="desc">Newest first</option></select></label>
      <label class="hp-term">Search ${grave?'model, agent or version':'milestones'}<input type="search" name="term" placeholder="${grave?'e.g. gpt-4-0314':'e.g. AlphaGo'}"></label>
      <button type="reset">Reset</button>
    </form>
    <p class="hp-count muted" role="status"></p>
    <ol class="hp-results" aria-label="${grave?'Retirements and notices':'Milestones'}"></ol>
    <p><a href="${grave?'#timeline':'#graveyard'}">${grave?'Browse the full timeline':'Explore the graveyard'}</a></p>
  </div>`;
}

function bindHistory(id){
  const root=document.querySelector('.history-page');
  if(!root||root.dataset.archive!==id)return;
  const grave=id==='graveyard';
  const pool=grave?collection.filter(isExit):collection;
  const groups=grave?{
    'All entries':()=>true,
    'Retirements':key=>kind(key)==='Retirement',
    'Notices':key=>kind(key)==='Notice'
  }:{
    ...timelines,
    // Verified links to SWE-bench via mentionsBenchmark in the release record.
    'Benchmarks':key=>timelines.Benchmarks(key)||records[key].mentionsBenchmark?.includes('verifiedB')
  };
  const form=root.querySelector('.hp-filters');
  const {topic,org,year,order,term}=form.elements;
  const renderOptions=(select,options)=>{
    const selected=select.value;
    select.replaceChildren(...options.map(([value,label])=>new Option(label,value)));
    if(options.some(([v])=>v===selected))select.value=selected;
  };
  const searchable=key=>{
    const r=records[key];
    return [title(key),desc(key),kind(key),when(key),...(r.scope||[]),...(r.organization||[]).map(title),
      ...(r.credit||[]),...(r.involves||[]).map(title),...(r.documents||[]).map(title)].join(' ').toLowerCase();
  };
  const index=new Map(pool.map(key=>[key,searchable(key)]));
  function row(key){
    const r=records[key];
    const label=type(key)==='Attempt'?'Project report':kind(key);
    const credit=r.organization?.map(title).join(', ')||r.credit?.[0];
    const source=sources(key)[0];
    return `<li class="hp-row">
      <div class="hp-date">
        <time datetime="${when(key)}">${friendlyDate(key)}</time>
        <span class="${isExit(key)?'hp-'+kind(key):''}">${label}</span>
      </div>
      <div>
        <a class="hp-title" href="#record/${key}">${title(key)}</a>
        ${r.scope?`<div class="hp-scope">${r.scope.join(', ')}</div>`:''}
        <div>${desc(key)}</div>
        <div class="muted hp-credit">${credit?credit+' · ':''}<a href="${records[source].url[0]}" aria-label="Source for ${title(key).replaceAll('"','&quot;')}">Source ↗</a></div>
      </div>
    </li>`;
  }
  function paint(){
    const entries=pool.filter(groups[topic.value]);
    const orgs=[...new Set(entries.flatMap(key=>records[key].organization||[]))].sort((a,b)=>title(a).localeCompare(title(b)));
    renderOptions(org,[['','All organizations'],...orgs.map(o=>[o,title(o)])]);
    org.disabled=!orgs.length;
    const selected=entries.filter(key=>!org.value||records[key].organization?.includes(org.value));
    const years=[...new Set(selected.map(key=>when(key).slice(0,4)))];
    renderOptions(year,[['','All years'],...years.map(y=>[y,y])]);
    const words=term.value.trim().toLowerCase().split(/\s+/);
    const matches=selected.filter(key=>when(key).startsWith(year.value)&&words.every(w=>index.get(key).includes(w)));
    if(order.value==='desc')matches.reverse();
    const count=root.querySelector('.hp-count');
    count.textContent=matches.length?`${matches.length} of ${pool.length} ${grave?'entries':'milestones'}`:'No matching entries. Try another keyword or reset the filters.';
    root.querySelector('.hp-results').innerHTML=matches.map(row).join('');
  }
  function reset(){
    topic.selectedIndex=0; org.value='';year.value='';term.value='';
    order.value=grave?'desc':'asc';
    paint();
  }
  renderOptions(topic,Object.keys(groups).map(name=>[name,name]));
  form.onsubmit=event=>event.preventDefault();
  form.onreset=event=>{event.preventDefault();reset();};
  form.onchange=event=>{
    if(event.target===topic)org.value='';
    if(event.target===topic||event.target===org)year.value='';
    if(event.target!==term)paint();
  };
  term.oninput=paint;
  reset();
}
