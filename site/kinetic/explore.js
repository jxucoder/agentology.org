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
