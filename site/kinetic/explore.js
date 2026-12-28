// Catalog views. Source publication dates and event dates stay independent.
const when=id=>records[id].occurredOn?.[0]||records[id].period?.[0]||records[id].publishedOn?.[0]||records[id].publicationYear?.[0]||
  (type(id)==='Attempt'?records[records[id].source[0]].publishedOn[0]:'');
const friendlyDate=id=>{
  const key=when(id);
  if(key.length<7)return key;
  return new Date(key+(key.length===7?'-01':'')+'T00:00:00Z').toLocaleDateString('en-US',
    {month:'short',day:key.length===7?undefined:'numeric',year:'numeric',timeZone:'UTC'});
};
const credit=id=>records[id].credit?.[0]||records[id].publisher?.map(title).join(', ')||'';
const sourceLabel=id=>[credit(id),friendlyDate(id)].filter(Boolean).join(' · ');
const kind=id=>records[id].kind?.[0]||type(id);
const isModelEvent=id=>records[id].involves?.some(x=>type(x)==='Model');
const isExit=id=>['Retirement','Notice'].includes(kind(id));
const blurb=id=>{
  if(id==='gptFour')return 'OpenAI introduced GPT-4 on March 14, 2023. ChatGPT access ended in April 2025. The API snapshots and alias had separate end dates.';
  if(id==='elizaBot')return 'A precursor to modern conversational agents. ELIZA responded to typed input using pattern matching.';
  if(id==='codexModel')return 'The 2021 code generation model that powered GitHub Copilot. The cloud agent released under the Codex name in 2025 has a separate record.';
  if(desc(id))return desc(id);
  const near=relations[id].map(e=>e.id);
  const events=near.filter(x=>type(x)==='Event').sort((a,b)=>when(a).localeCompare(when(b)));
  if(type(id)==='Model'){
    return desc(events.find(x=>!isExit(x))||near.find(x=>type(x)==='Paper')||id);
  }
  if(type(id)==='Source')return 'Primary source for '+near.filter(x=>type(x)==='Event').map(title).slice(0,3).join(', ')+'.';
  if(type(id)==='Topic')return 'An editorial grouping of related records. Shared topics do not establish technical lineage.';
  if(type(id)==='Party')return events.length+' events in this collection. Select a record to inspect its sources.';
  return desc(events[0]||near.find(x=>type(x)==='Paper')||id);
};
const collection=ids.filter(id=>['Event','Attempt','Paper'].includes(type(id))&&when(id)).sort((a,b)=>when(a).localeCompare(when(b)));
const timelines={
  'All milestones':()=>true,
  'Agent history':id=>type(id)==='Attempt'||records[id].involves?.some(x=>type(x)==='Agent')&&!isExit(id),
  'Model debuts & updates':id=>isModelEvent(id)&&!isExit(id)&&!id.startsWith('event_cli_'),
  'Retirements & notices':isExit,
  'GPT-4 lifecycle':id=>records[id].involves?.includes('gptFour'),
  'Papers':id=>type(id)==='Paper',
  'Benchmarks':id=>records[id].documents?.some(x=>type(x)==='Benchmark')||records[id].involves?.includes('verifiedB')
};
const featureDates=['event_alpha_alphaGo_201603','event_gpt4_gptFour_20230314','event_gpt4end_gptFour_20250430'];
function fillOptions(select,entries){
  const last=select.value;
  select.replaceChildren(...entries.map(([key,label])=>new Option(label,key)));
  if(entries.some(([key])=>key===last))select.value=last;
}
function setupTimeline(){
  const group=$('#periodType'),org=$('#company'),era=$('#era');
  let page=0,items=[];
  fillOptions(group,['Highlights',...Object.keys(timelines)].map(k=>[k,k]));
  function filterDates(){
    const choice=group.value,featured=choice==='Highlights';
    const pool=featured?featureDates:collection.filter(timelines[choice]);
    const orgs=[...new Set(pool.flatMap(id=>records[id].organization||[]))].sort((a,b)=>title(a).localeCompare(title(b)));
    fillOptions(org,[['','All organizations'],...orgs.map(id=>[id,title(id)])]);
    org.hidden=featured||!orgs.length;
    const selected=pool.filter(id=>!org.value||records[id].organization?.includes(org.value));
    const years=[...new Set(selected.map(id=>when(id).slice(0,4)))];
    fillOptions(era,[['','All years'],...years.map(y=>[y,y])]);era.hidden=featured;
    items=selected.filter(id=>!era.value||when(id).startsWith(era.value));
    page=0;paint();
  }
  function paint(){
    const start=page*3;
    $('#dates').innerHTML=items.slice(start,start+3).map(id=>{
      const label=type(id)==='Paper'?'Preprint':type(id)==='Attempt'?'Report':kind(id);
      return `<button class="moment" data-id="${id}"><time class="micro" datetime="${when(id)}">${friendlyDate(id)} · ${label} ${icon('arrow','out')}</time><strong>${title(id)}</strong><p>${desc(id)}</p></button>`;
    }).join('');
    $('#pager span').textContent=(start+1)+'–'+Math.min(start+3,items.length)+' / '+items.length;
    $('#pager').hidden=items.length<=3;
    $('#pager button:first-child').disabled=!page;
    $('#pager button:last-child').disabled=start+3>=items.length;
  }
  group.onchange=()=>{org.value='';era.value='';filterDates();};
  org.onchange=()=>{era.value='';filterDates();};
  era.onchange=filterDates;
  $('#pager button:first-child').onclick=()=>{page--;paint();};
  $('#pager button:last-child').onclick=()=>{page++;paint();};
  filterDates();
  return choice=>{group.value=choice;group.onchange();};
}
const lessons=[
  {name:'Model lifecycles',q:'When did GPT-4 leave ChatGPT?',answers:['March 14, 2023','April 30, 2025','October 23, 2026'],correct:1,
    explanation:'GPT-4 launched in March 2023. ChatGPT replaced it with GPT-4o in April 2025. The API had its own timeline, with different shutdown dates for the 32K models, dated snapshots and the gpt-4 alias.',
    evidence:['event_gpt4end_gptFour_20250430','event_deprecated_gptFour_20261023'],focus:'gptFour'},
  {name:'Reading benchmarks',q:'Can you compare SWE-bench and SWE-bench Verified scores directly?',answers:['Yes, the names match','Only if the models come from one company','No, the task sets differ'],correct:2,
    explanation:'Verified contains 500 human-reviewed issues from SWE-bench. Check the exact split, tools and number of attempts before comparing success rates. A benchmark link here means a source discusses that test, not that a score was independently reproduced.',
    evidence:['paper_swebench','event_verified_verifiedB_20240813'],focus:'verifiedB'},
  {name:'Agents and models',q:'Did changing the model give the shopkeeper in Project Vend a new identity?',answers:['No, Claudius continued across phases','Yes, every model is a new agent','There was no named shopkeeper'],correct:0,
    explanation:'Claudius was the shopkeeper in both phases. Its model, tools and colleagues changed. Improved weekly margins alone cannot tell us which change made the difference.',
    evidence:['phase1','phase2'],focus:'claudius'}
];
function lesson(i=0){
  const info=lessons[i],dialog=$('#lesson');
  menu(false);
  $('#exercise').innerHTML=`<div class="tabs">${lessons.map((item,k)=>`<button aria-pressed="${k===i}">${k+1}. ${item.name}</button>`).join('')}</div>
    <h2>${info.q}</h2><div class="choices">${info.answers.map((label,k)=>`<button><b>${'ABC'[k]}</b>${label}</button>`).join('')}</div>
    <div id="feedback" aria-live="polite"></div>`;
  $$('.tabs button').forEach((b,k)=>b.onclick=()=>lesson(k));
  $$('.choices button').forEach((b,k)=>b.onclick=()=>{
    $$('.choices button').forEach((el,j)=>el.className=j===info.correct?'correct':j===k?'wrong':'');
    $('#feedback').innerHTML=`<p><strong>${k===info.correct?'Correct.':'Answer '+ 'ABC'[info.correct]+'.'}</strong> ${info.explanation}</p>
      ${info.evidence.map(id=>row(id,friendlyDate(id))).join('')}
      <div class="actions"><button class="primary">${icon('net')} Find in graph</button><button>Next lesson ${icon('arrow')}</button></div>`;
    $('#feedback .primary').onclick=()=>{dialog.close();go(2);setLens('All records');read(info.focus);};
    $('#feedback .actions button:last-child').onclick=()=>lesson((i+1)%lessons.length);
    dialog.scrollTop=Math.min(dialog.scrollHeight-dialog.clientHeight,dialog.querySelector('.tabs').offsetHeight+4);
  });
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
