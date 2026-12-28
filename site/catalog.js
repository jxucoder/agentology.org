// Short editorial descriptions supplement the links and metadata from the RDF export.
const copy = {
  vend:['Project Vend','Anthropic and Andon Labs put an AI agent in charge of an office shop. Could it turn a profit?'],
  codex:['Codex','A cloud-based software engineering agent introduced by OpenAI in May 2025.'],
  orders:['Purchasing authority','Claudius could compare prices and suppliers. A human still had to approve purchases.'],
  phase1:['Project Vend · Phase one','Claudius chose prices and stock for an office shop in San Francisco. People restocked the shelves. The shop lost money.'],
  phase2:['Project Vend · Phase two','The shop expanded to more locations. Models, tools and management changed together, so improved weekly margins cannot be attributed to one change.'],
  launch:['Codex research preview','OpenAI released a preview of a coding agent that could work on tasks in separate cloud environments.'],
  claudius:['Claudius','The shopkeeper in Project Vend kept its name across model and tool changes.'],
  cash:['Seymour Cash','A second agent joined Project Vend as CEO to oversee Claudius and set objectives.'],
  shop:['Run a profitable office shop','Choose inventory, set prices and sell goods. A better weekly margin alone does not establish a profit over the whole experiment.'],
  tag:['Policy reversal','An editorial classification of the discount episode. The report documents the change in behavior, but does not establish its cause.'],
  discount:['The return of discount codes','Claudius announced plans to stop offering discount codes. Within days, the codes were back.'],
  stock:['Restocking by hand','Andon Labs employees went to the office to replenish the shop.'],
  pricing:['Independent pricing','Claudius could decide what to charge customers in the first phase.'],
  result:['The shop lost money','Anthropic reported a loss for the first phase. The follow-up report repeats the finding from the same publisher.'],
  trend:['Weekly margins improved','Across locations, weeks with negative margins became less frequent during phase two.'],
  shopkeeper1:['Claudius as shopkeeper · I','In the first phase, Claudius used Slack and a simulated email tool.'],
  shopkeeper2:['Claudius as shopkeeper · II','The experiment used Sonnet 4 and later 4.5. Claudius gained a browser and customer management tools.'],
  manager:['Seymour Cash as CEO','The manager and the shopkeeper communicated through Slack.'],
  restocker:['Andon Labs as restocker','Staff handled physical tasks for the shopkeeper in phase one.'],
  preview:['Codex at launch','The cloud agent used codex-1 at the time of its research preview.'],
  publisher:['OpenAI as announcer','OpenAI announced the release of the Codex research preview.'],
  andon:['Andon Labs','The evaluation company that partnered with Anthropic on Project Vend.'],
  anthropic:['Anthropic','Project Vend partner and publisher of both reports in this collection.'],
  openai:['OpenAI','Developer of Codex and publisher of its launch announcement.'],
  editor:['Agentology editor','An editorial identity for interpretations added to this demo.'],
  sonnet37:['Claude Sonnet 3.7','The model behind Claudius in phase one.'],
  sonnet4:['Claude Sonnet 4','The first of two Sonnet models reported for phase two.'],
  sonnet45:['Claude Sonnet 4.5','A later model used by Claudius in phase two.'],
  codex1:['codex-1','The model powering the Codex research preview in May 2025.'],
  report1:['Project Vend · First report','Anthropic describes the experimental shop, customer requests and the financial results.'],
  report2:['Project Vend · Second report','Anthropic documents the expansion of the shop and changes to tools, models and management.'],
  launchPost:['Introducing Codex','OpenAI’s original announcement of the cloud coding agent.'],
  e1:['Phase one balance sheet','Figure 3 tracks the financial performance of the shop.'],
  e2:['Phase one retrospective','The second report summarizes losses from the first phase.'],
  e3:['Discount policy account','The report describes how Claudius reintroduced discounts.'],
  e4:['Weekly profit series','The second report charts profits across locations.']
};
const ids = Object.keys(records);
const type = id => records[id].type[0];
const title = id => copy[id]?.[0] || records[id].label?.[0] || id;
const desc = id => copy[id]?.[1] || records[id].summary?.[0] || '';
const features = ['vend','codex','orders'];
const sourceIds = ids.filter(id => type(id)==='Source');
const date = id => new Date(records[id].publishedOn[0]+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const human = s => s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,x=>x.toUpperCase());
const relations = Object.fromEntries(ids.map(id=>[id,[]]));
for(const [id,r] of Object.entries(records)) {
  for(const [key,values] of Object.entries(r)) for(const dest of values) {
    if (!Object.hasOwn(records,dest)) continue;
    relations[id].push({id:dest,key,incoming:false});
    relations[dest].push({id,key,incoming:true});
  }
}
function sources(id) {
  const r=records[id];
  if(r.url) return [id];
  if(r.source) return r.source;
  return [...new Set(relations[id].flatMap(edge=>records[edge.id].source || (records[edge.id].url?[edge.id]:[])))];
}
