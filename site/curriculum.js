// A course orders existing articles. Its prompts are illustrative reading activities.
const courses={
  '101':{
    title:'How agents work',audience:'New to AI',requires:'No programming experience needed.',
    goal:'Explain how an agent chooses its next action and when it should ask for help.',
    lessons:[
      ['agent','What makes something an agent?','A chatbot can suggest a room. An agent can check the room, notice a broken projector and change its plan. Watch for the new information that makes it try again.'],
      ['tool-use','How does an agent check a fact?','A library assistant can look up a book. If the catalog never answers, can the assistant say the book is unavailable?'],
      ['memory','What should it remember?','A reader likes large print. Decide what the assistant should keep after the visit and whose permission it needs.'],
      ['react','When should it search again?','Dinner starts at eight. The restaurant is open, but is the kitchen still serving? Change the closing time and count the searches.'],
      ['plan-and-execute','Can a plan change halfway through?','The museum visit is set for ten. Predict what the planner will change if the exhibit opens at noon.'],
      ['orchestrator-workers','How do agents share a job?','A team must rename a setting. Follow the person handing out jobs. If only the tests fail, who should repeat their work?'],
      ['error-recovery-and-retries','What if a tool stops responding?','A library lookup takes too long. Count how many attempts the assistant is allowed before it owes the reader an honest update.'],
      ['human-in-the-loop','When does a person decide?','Someone approves an order for notebooks. Would you let the assistant buy them from a different supplier without asking again?']
    ],
    challenge:['A club assistant can compare rooms and recommend one. It needs your approval to book. You approved Room A, but it is now unavailable. Room B costs the same. What should happen next?','Book Room B using the existing approval.','Show Room B and ask for a new decision.',1,'Approval covered Room A. The assistant can recommend a substitute, but a change of room requires another decision.']
  },
  '201':{
    title:'Build a reliable agent',audience:'Builders',requires:'Familiarity with basic programming and the agent loop helps.',
    goal:'Sketch a tool-using agent, constrain its actions and test what happens when a dependency fails.',
    lessons:[
      ['tool-design','Define one tool','Write down its inputs, output and one error the caller must handle.'],
      ['structured-outputs','Check the result','Find a value that fits the output format but fails a business rule.'],
      ['context-engineering','Choose what the model sees','Remove one document. Which decision can the agent still justify?'],
      ['routing','Route the request','Trace an ambiguous request and identify the fallback.'],
      ['permission-scopes','Constrain access','List the smallest permission set for a read-only lookup.'],
      ['circuit-breakers','Handle an outage','Find the point where further attempts stop.'],
      ['agent-observability','Trace a failure','Choose the evidence you would retain to reconstruct one decision.'],
      ['evaluation-harness','Test before release','Design a repeatable test that catches an incorrect side effect.']
    ],
    challenge:['Your ticket assistant passed all response-format tests. A trace shows it closed a ticket while drafting a reply. Which test would catch that regression?','Check that the ticket stays open after drafting.','Require a longer draft with a ticket number.',0,'Inspect the actual state change. A well-formed reply can hide an unauthorized action.']
  },
  '301':{
    title:'Study long-running agents',audience:'Advanced',requires:'Experience with agent workflows and evaluation helps.',
    goal:'Distinguish persistence, initiative and self-modification, then evaluate a proposed change.',
    lessons:[
      ['persistent','Resume a task','Identify what must survive a restart.'],
      ['proactive','Decide when to intervene','Find the signal that justifies interrupting a user.'],
      ['background-agents','Run work asynchronously','Identify when a late result should be discarded.'],
      ['memory-poisoning','Inspect a remembered claim','Trace the claim back to its source before acting on it.'],
      ['goal-drift','Detect a shifting objective','Compare the latest action with the original goal.'],
      ['reward-hacking','Test the measurement','Look for a way to improve a score without improving the outcome.'],
      ['self-evolving','Evaluate a proposed change','Specify a held-out task and a rollback rule.'],
      ['rsi','What actually improved?','Identify whether the agent changed its task strategy or its method for creating new strategies.']
    ],
    challenge:['A system keeps its improvement method fixed and chooses a better task prompt each week. What does that demonstrate?','It has improved its own improvement method.','It has changed a task strategy. The improvement method is still fixed.',1,'An improved task prompt alone gives no evidence of a change to the process that generates improvements.']
  }
};
const readingList=[
  ['Course','Hugging Face','AI Agents Course','https://huggingface.co/learn/agents-course/en/unit0/introduction','Basic Python and familiarity with language models','Free course','Try the first unit, then build a small agent in the hands-on units.','tool-use'],
  ['Course','Harvard CS50','Introduction to Artificial Intelligence with Python','https://cs50.harvard.edu/ai/','CS50x or a year of Python','Free course materials','Start with the search lecture. Continue to the projects for practice implementing algorithms.','plan-and-execute'],
  ['Open source','Microsoft','AI Agents for Beginners','https://github.com/microsoft/ai-agents-for-beginners','Comfort reading code','Free repository. Model usage may cost extra.','Choose one lesson and trace an example from the request to the tool result.','tool-design'],
  ['Guide','Anthropic','Building effective agents','https://www.anthropic.com/engineering/building-effective-agents','No coding required','Free article','Compare the routing and orchestrator examples. Decide who chooses the steps.','orchestrator-workers'],
  ['Guide','Google','Function calling with the Gemini API','https://ai.google.dev/gemini-api/docs/function-calling','Basic programming','Free documentation. API charges may apply.','Read the first code example and identify which component runs the function.','tool-use'],
  ['Paper','Yao and colleagues','ReAct','https://arxiv.org/abs/2210.03629','Familiarity with model prompts','Free paper','Read Figure 1 alongside the restaurant simulation. Compare the observations in each trace.','react'],
  ['Book','Russell and Norvig','Artificial Intelligence: A Modern Approach','https://aima.cs.berkeley.edu/','Introductory computer science','Companion site is free. Book sold separately.','Start with the chapter on intelligent agents. Describe a task using its environment and available actions.','agent']
];
