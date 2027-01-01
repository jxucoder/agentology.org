// Generated from content/lessons by tools/editorial.py. Do not edit.
const patterns = [
  {
    "id": "agent",
    "title": "AI agent",
    "group": "Foundations",
    "summary": "How does a helper adjust when reality surprises it? An AI agent is given a goal, checks what happens in its environment, and lets each new result change its next step until it reaches the goal or hits a stopping rule. In Anthropic's usage, an agent uses a large language model to direct its own steps and tool use, rather than following a fixed checklist coded in advance.",
    "example": "Illustrative fictional example (zero real people, venues, accounts, or transactions): Milo helps Maya plan a Saturday family dinner for 6 guests at 7 pm, looking for a quiet table. Maya asks Milo only to recommend a venue, not to book it. The model proposes checks and suggestions, while the surrounding app controls which actions are allowed. Discovering a quiet table does not by itself authorize booking it.",
    "fit": "Use an agent when the next step depends on what earlier checks uncover. A fixed workflow is simpler when the steps never change, and a single model reply is simpler when one answer suffices (such as rewriting a short invite). Anthropic notes that workflows give predictability for well-defined tasks, agents suit flexible model-driven decisions, and optimizing single calls is often enough.",
    "limit": "A vague goal such as 'somewhere nice' gives the helper no clear finish line and can cause endless searching or wrong guesses. Define success criteria, allowed actions, and stopping rules such as a step limit or a checkpoint to ask a person. Anthropic notes that agents commonly pause for human feedback at checkpoints or blockers and enforce maximum iteration limits. Finding a suitable venue is distinct from permission to book it.",
    "related": [
      "react",
      "tool-use",
      "human-in-the-loop",
      "memory"
    ],
    "caseRecord": "shakeyBot",
    "aliases": [],
    "revision": 3,
    "steps": [
      [
        "Set a goal",
        "Maya asks Milo for a quiet table for 6 guests on Saturday at 7 pm, recommend only, without booking permission."
      ],
      [
        "Observe",
        "Local listings show Alder Bistro and backup venue Bramble Kitchen (both fictional venues seating 6)."
      ],
      [
        "Act",
        "Milo checks Alder Bistro's Saturday schedule and finds a loud private event booked that evening."
      ],
      [
        "Adapt",
        "Because the loud event misses the quiet-table goal, Milo checks backup Bramble Kitchen, which has a quiet table for 6 at 7 pm."
      ],
      [
        "Stop",
        "Milo recommends Bramble Kitchen and stops. Booking the table requires Maya's separate permission."
      ]
    ],
    "refs": [
      [
        "Anthropic · Building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Russell and Norvig · Artificial Intelligence: A Modern Approach, Chapter 2, Intelligent Agents",
        "https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf"
      ]
    ],
    "objective": "Predict whether an assistant should adjust its next step, stop at a recommendation, or act when an observation or permission rule changes, and distinguish it from a one-shot reply or fixed checklist.",
    "scopeNote": "People use the word agent in different ways. Russell and Norvig define an agent as anything viewed as perceiving its environment through sensors and acting through actuators, treating the term as a tool for analyzing systems rather than a sharp divide between agents and non-agents. Anthropic groups both workflows and agents under agentic systems, distinguishing workflows (predefined code paths) from agents (models dynamically directing their own processes and tool usage). A single one-shot reply is not an agent when no new observation changes a follow-up action.",
    "citations": [
      {
        "label": "Anthropic · Building effective agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Published 2024-12-19 (page metadata dateModified 2026-10-09)",
        "locator": "Section \"What are agents?\" (workflows follow predefined code paths while agents dynamically direct their own processes and tool usage); section \"When (and when not) to use agents\"; subsection \"Agents\" under \"Building blocks, workflows, and agents\" (ground truth, pausing for human feedback, and maximum number of iterations)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Russell and Norvig · Artificial Intelligence: A Modern Approach, Chapter 2, Intelligent Agents",
        "url": "https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf",
        "format": "pdf",
        "version": "Sample chapter PDF, printed pp. 32-58; HTTP Last-Modified 2002-11-14 (earlier sample chapter, not the published fourth-edition pagination)",
        "locator": "printed p. 32 (PDF p. 1), Section 2.1, Agents and Environments (agent, sensors, actuators, percept sequence); printed p. 33 (PDF p. 2), agent function; printed p. 34 (PDF p. 3), \"a tool for analyzing systems, not an absolute characterization that divides the world into agents and non-agents\"",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "tool-use",
    "title": "Tool use",
    "group": "Foundations",
    "summary": "Why should an assistant ask a helper app for Saturday's live tables instead of answering from memory? Tool use is a contract where a language model pauses and emits a structured request for an outside operation — such as a lookup, calculation, or API call — and the surrounding application checks the request, runs it, and returns the real output or an explicit error. The model never executes the tool itself.",
    "example": "Illustrative fictional example (zero real people, venues, accounts, or transactions): Milo helps Maya check Saturday 7 pm seating for 6 guests at Alder Bistro. Maya's app exposes one read-only, allowlisted lookup tool (check_tables) with a per-call timeout and a per-errand call limit. Milo writes a request slip; the app validates and runs check_tables, then returns Available or an explicit timeout error.",
    "fit": "Use a tool when a task needs fresh external data, exact calculations, guaranteed-shape structured outputs, or permitted side effects in another system. Skip tools and answer directly when the task only needs text already supplied (such as rewriting a short invite) or one-shot Q&A where extra round-trips add delay without benefit.",
    "limit": "Valid formatting (such as strict schema mode) guarantees a readable request, not a safe or sensible one: a neatly formed slip can still name an unlisted venue, use stale input, or attempt an unauthorized booking. Surrounding app code must enforce allowlists, permissions, business rules, timeouts, and total call limits; return explicit errors instead of letting the model guess an empty answer; and stop and explain why when a limit is hit or output looks wrong.",
    "related": [
      "agent",
      "react",
      "human-in-the-loop"
    ],
    "caseRecord": "codex",
    "aliases": [
      "Function calling",
      "Tool calling"
    ],
    "revision": 3,
    "steps": [
      [
        "List the tool",
        "The app tells Milo it may request the read-only check_tables lookup (venue name, guest count, and time), plus the timeout and call limits."
      ],
      [
        "Request",
        "Milo pauses and writes a structured check_tables request slip for Alder Bistro (6 guests, Saturday 7 pm), without reaching any live service itself."
      ],
      [
        "Check rules",
        "Before running anything, the app verifies the slip matches the required format (schema), Alder Bistro is on the allowlist, the request is read-only, and Milo still has calls left."
      ],
      [
        "Run",
        "The app queries the fictional seating service within the time limit. It returns Available — or catches a failure and builds an explicit Timeout / no reply error."
      ],
      [
        "Return",
        "The app passes the result back to Milo, keeping a verified answer (including 'No tables for 6') clearly separate from a timeout or error."
      ],
      [
        "Report and stop",
        "With no extra calls needed, Milo shares the verified seating result — or reports Status unknown if check_tables timed out — and stops."
      ]
    ],
    "refs": [
      [
        "Schick et al. (2023) · Toolformer: Language Models Can Teach Themselves to Use Tools",
        "https://arxiv.org/pdf/2302.04761"
      ],
      [
        "Anthropic · How tool use works",
        "https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works"
      ],
      [
        "OpenAI · Function calling",
        "https://developers.openai.com/api/docs/guides/function-calling"
      ],
      [
        "LangChain · Tools",
        "https://docs.langchain.com/oss/python/langchain/tools"
      ]
    ],
    "objective": "Given a proposed tool request and its outcome, identify what the surrounding app must check before running it, distinguish a failed lookup or timeout from a verified empty result, and predict what the assistant should report.",
    "scopeNote": "One structured tool call is tool use (also called function calling or tool calling), not a full multi-step agent loop like ReAct, where observations drive repeated next decisions. Early self-supervised research such as Toolformer (Schick et al., 2023) paused decoding to insert API calls but could not chain one tool's output into another interactively. Fixed tool schemas also differ from general code execution (running generated programs in an interpreter) and from human-in-the-loop approval (waiting for a person rather than app code to authorize an action).",
    "citations": [
      {
        "label": "Schick et al. (2023) · Toolformer: Language Models Can Teach Themselves to Use Tools",
        "url": "https://arxiv.org/pdf/2302.04761",
        "format": "pdf",
        "version": "arXiv:2302.04761v1 (2023-02-09; .pdf suffix redirects to canonical URL)",
        "locator": "Abstract and Section 1, p. 1; Section 2 (Inference), p. 4; Section 7 (Limitations, inability to use tools in a chain), p. 11",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Anthropic · How tool use works",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works",
        "format": "web",
        "version": "Claude Platform documentation (accessed 2026-12-29)",
        "locator": "Sections: \"The tool-use contract\"; \"The agentic loop\" (client tools); \"When to use tools\" (and when not to)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "OpenAI · Function calling",
        "url": "https://developers.openai.com/api/docs/guides/function-calling",
        "format": "web",
        "version": "OpenAI API documentation (accessed 2026-12-29)",
        "locator": "Sections: \"How it works\" (tool calling flow); \"Handling function calls\" (formatting results); \"Additional configurations\" (strict mode)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "example",
          "limit"
        ]
      },
      {
        "label": "LangChain · Tools",
        "url": "https://docs.langchain.com/oss/python/langchain/tools",
        "format": "web",
        "version": "LangChain Python OSS documentation (page metadata dateModified 2026-12-15)",
        "locator": "Introduction (\"Tools\"); section \"Tool execution\" (\"Error handling\")",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "memory",
    "title": "Agent memory",
    "group": "Foundations",
    "summary": "How can an assistant remember a family allergy next month without saving tonight's headcount forever? By default, a language model starts each new chat fresh. Agent memory keeps chosen details available across turns or separate chats: short-term working memory acts like today's scratchpad, while long-term memory acts like a private saved notebook for agreed facts, past events, or reusable procedures.",
    "example": "Illustrative fictional example (zero real people, venues, accounts, or stored data): Maya grants Milo permission to remember her aunt's peanut allergy long-term under Maya's private namespace, while keeping Saturday's headcount (6 guests) in session memory only. When Maya edits or deletes a stale dietary note, Milo re-reads the fresh store before suggesting dishes.",
    "fit": "Save a lasting preference in long-term memory when the person asks for it and returns often enough that repeating it would be tedious. For a one-night detail (such as Saturday's headcount of 6 guests), keep it in session working memory only.",
    "limit": "Saved facts can go stale, noisy saves can clutter future prompts, and missing folder boundaries can leak one person's note into another person's chat. Writing to procedural memory carries higher risk than episodic or semantic notes because changing code or rules can introduce bugs across future runs. Always scope reads and writes to the right namespace, limit retention, re-read after edits or deletions, and let people inspect, fix, and delete saved entries.",
    "related": [
      "persistent",
      "reflection",
      "self-evolving",
      "agent"
    ],
    "caseRecord": "voyagerBot",
    "aliases": [
      "AI agent memory"
    ],
    "revision": 3,
    "steps": [
      [
        "Notice consent",
        "Maya asks Milo to remember her aunt's peanut allergy for future family dinners. Milo checks which household account is active."
      ],
      [
        "Save in scope",
        "Milo stores the peanut allergy as a semantic memory entry under Maya's private namespace, with date and source, keeping Saturday's headcount (6 guests) in session memory only."
      ],
      [
        "Recall later",
        "In a new chat for Saturday dinner, Milo looks up preferences under Maya's namespace and retrieves the peanut allergy note."
      ],
      [
        "Apply visibly",
        "Milo excludes peanut dishes and tells Maya clearly that it used her saved preference."
      ],
      [
        "Update or delete",
        "Maya updates or deletes a stale dietary note. Milo drops any cached copy, re-reads the fresh namespace store before suggesting dishes, and confirms the change."
      ]
    ],
    "refs": [
      [
        "Sumers et al. · Cognitive Architectures for Language Agents (CoALA)",
        "https://arxiv.org/pdf/2309.02427"
      ],
      [
        "Packer et al. · MemGPT: Towards LLMs as Operating Systems",
        "https://arxiv.org/pdf/2310.08560"
      ],
      [
        "LangGraph · Persistence (Checkpointer vs. store)",
        "https://docs.langchain.com/oss/python/langgraph/persistence"
      ],
      [
        "LangChain Docs · Memory overview",
        "https://docs.langchain.com/oss/python/concepts/memory"
      ]
    ],
    "objective": "Decide whether a detail belongs only in session memory or in a private saved store, predict what happens when a saved preference is updated or deleted mid-planning, and describe how to inspect, update, or delete stored entries.",
    "scopeNote": "Two storage scopes solve different jobs. A checkpoint saves one chat's state so that single conversation can resume later, whereas a cross-thread store shares chosen facts across different conversations inside a separate folder (namespace) per person or organization. In the CoALA framework, long-term memory splits into episodic (past experiences), semantic (facts and preferences), and procedural (rules or code). MemGPT similarly separates active main context from external storage, so editing active context alone does not automatically update another session unless the backing store changes too.",
    "citations": [
      {
        "label": "Sumers et al. · Cognitive Architectures for Language Agents (CoALA)",
        "url": "https://arxiv.org/pdf/2309.02427",
        "format": "pdf",
        "version": "TMLR (02/2024); arXiv:2309.02427v3 [cs.AI] 15 Mar 2024",
        "locator": "Section 4.1, Memory (pp. 9-10: working memory; episodic, semantic, and procedural memory; higher risk of procedural memory writes); Section 4.3, Retrieval actions (p. 11); Section 4.5, Learning actions (p. 11)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Packer et al. · MemGPT: Towards LLMs as Operating Systems",
        "url": "https://arxiv.org/pdf/2310.08560",
        "format": "pdf",
        "version": "arXiv:2310.08560v2 [cs.AI] 12 Feb 2024",
        "locator": "Section 2.1 and Figures 1-3 (pp. 2-3: main context vs. external context); Figure 4 (p. 4: working_context.replace)",
        "accessed": "2026-12-29",
        "sections": [
          "scopeNote"
        ]
      },
      {
        "label": "LangGraph · Persistence (Checkpointer vs. store)",
        "url": "https://docs.langchain.com/oss/python/langgraph/persistence",
        "format": "web",
        "version": "Docs by LangChain (page metadata dateModified 2026-11-12)",
        "locator": "Section \"Checkpointer vs. store\" (single-thread short-term checkpointer vs. cross-thread long-term key-value store for preferences, facts, and shared knowledge)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example"
        ]
      },
      {
        "label": "LangChain Docs · Memory overview",
        "url": "https://docs.langchain.com/oss/python/concepts/memory",
        "format": "web",
        "version": "Docs by LangChain (page metadata dateModified 2026-11-13; canonical redirect target of legacy /langgraph/memory URL)",
        "locator": "Introduction and section \"Short-term memory\" (thread-scoped vs. cross-thread memory); section \"Memory storage\" (custom namespaces such as user or org IDs)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "react",
    "title": "ReAct",
    "group": "Patterns",
    "summary": "ReAct interleaves reasoning traces with task actions, so an observation gathered by acting can change what the agent reasons about and does next.",
    "example": "Illustration: dinner starts at 8 pm. The agent may search nearby restaurants and recommend one, but it may not place a reservation. The nearest result closes at 10 pm, yet its kitchen closes at 7 pm, so the agent checks the next restaurant. If the first kitchen instead closes at 9 pm, that second search is removed and the outcome is still a recommendation.",
    "fit": "Use ReAct when one search result determines what to look up next. If the later lookups are already known before any observation arrives, plan and execute is the simpler alternative.",
    "limit": "ReAct can repeat the same thought and action and fail to leave that loop. Stop when another call adds no new evidence, or when the step budget is used up.",
    "related": [
      "agent",
      "tool-use",
      "plan-and-execute",
      "reflection"
    ],
    "caseRecord": "sw",
    "aliases": [
      "Reasoning and Acting"
    ],
    "revision": 2,
    "steps": [
      [
        "Reason",
        "Dinner starts at 8 pm. A nearby restaurant must still be serving food then."
      ],
      [
        "Act",
        "Search for restaurants within two kilometres of the hotel."
      ],
      [
        "Observe",
        "The nearest result closes at 10 pm, but the kitchen closes at 7."
      ],
      [
        "Act again",
        "Check the next restaurant’s kitchen hours. It serves dinner until 9."
      ],
      [
        "Answer",
        "Recommend the second restaurant and identify the kitchen hours that made the difference."
      ]
    ],
    "refs": [
      [
        "Yao et al. · ReAct: Synergizing Reasoning and Acting in Language Models",
        "https://arxiv.org/pdf/2210.03629v3"
      ],
      [
        "Yao et al. · ReAct, thoughts, actions, and observations",
        "https://arxiv.org/pdf/2210.03629v3"
      ],
      [
        "Yao et al. · ReAct, repetitive loops and step limits",
        "https://arxiv.org/pdf/2210.03629v3"
      ]
    ],
    "objective": "After the first search result, decide which observation should make the agent search again, and which change to the kitchen closing time removes that second search.",
    "scopeNote": "One tool call is tool use, not ReAct by itself, and a sequence of tasks fixed before any result arrives is plan and execute. ReAct is the loop in which a reasoning step uses the latest observation to choose or revise the next action. The dinner steps are an illustration of that loop, not a trajectory from the ReAct paper.",
    "citations": [
      {
        "label": "Yao et al. · ReAct: Synergizing Reasoning and Acting in Language Models",
        "url": "https://arxiv.org/pdf/2210.03629v3",
        "format": "pdf",
        "locator": "p. 1, Abstract; p. 2, Section 1 and Figure 1",
        "version": "arXiv:2210.03629v3",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote"
        ]
      },
      {
        "label": "Yao et al. · ReAct, thoughts, actions, and observations",
        "url": "https://arxiv.org/pdf/2210.03629v3",
        "format": "pdf",
        "locator": "pp. 3-4, Section 2 and Section 3",
        "version": "arXiv:2210.03629v3",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Yao et al. · ReAct, repetitive loops and step limits",
        "url": "https://arxiv.org/pdf/2210.03629v3",
        "format": "pdf",
        "locator": "p. 5, Section 3.2; p. 6, Section 3.3 and Table 2",
        "version": "arXiv:2210.03629v3",
        "accessed": "2026-12-28",
        "sections": [
          "limit"
        ]
      }
    ]
  },
  {
    "id": "plan-and-execute",
    "title": "Plan and execute",
    "group": "Patterns",
    "summary": "Should an assistant wing one errand at a time or write the whole list first? Plan and execute separates planning from doing. A planner drafts a multi-step plan for the task, an executor carries out the steps (often with tools), and then the planner reviews the results to decide whether to finish or write a follow-up plan.",
    "example": "Illustrative fictional example (zero real people, venues, accounts, or transactions): Milo builds a 3-step Saturday schedule for Maya's family dinner for 6: 5 pm cake pickup at Maple Bakery, 6 pm verify Bramble Kitchen, and 6:30 pm arrange rides. Milo recommends a route without buying anything. When Maple Bakery closes early at 4:30 pm, the planner revises the remaining plan instead of executing stale steps.",
    "fit": "Use plan and execute when later steps depend on earlier choices or a person wants to review the whole approach before starting. If the same stages run every week and rarely change order, a fixed prompt chain is simpler. If tool calls can be foreseen up front and extra planner calls are costly, a decoupled blueprint like ReWOO avoids them.",
    "limit": "Plans age quickly. Recheck key assumptions before committing time or money, and cap the number of replanning rounds. Replanning also fails silently if the planner overlooks a broken check (such as a 4:30 pm close breaking a 5 pm pickup) and executes stale steps as if the plan still worked.",
    "related": [
      "react",
      "prompt-chaining",
      "orchestrator-workers"
    ],
    "caseRecord": "remoteAgent",
    "aliases": [
      "Plan-and-execute"
    ],
    "revision": 3,
    "steps": [
      [
        "Plan",
        "The planner drafts a 3-step Saturday schedule: 5 pm cake pickup at Maple Bakery, 6 pm verify Bramble Kitchen, and 6:30 pm rides."
      ],
      [
        "Execute",
        "The executor checks hours for the fictional stops with its tools. Maple Bakery actually closes early at 4:30 pm, breaking the 5 pm pickup step."
      ],
      [
        "Check result",
        "Results go back to the planner with a re-planning prompt. The planner compares the 4:30 pm close against Maya's goal of cake, a verified 6 pm table check, and 6:30 pm rides."
      ],
      [
        "Replan",
        "Because the first plan failed its timing assumption, the planner writes a follow-up plan: move cake pickup before 4:30 pm and re-check the 6 pm Bramble Kitchen and 6:30 pm ride steps."
      ],
      [
        "Stop",
        "When checks confirm the revised route fits every slot, the planner returns the schedule and stops. A cap on revision rounds prevents endless replanning."
      ]
    ],
    "refs": [
      [
        "LangChain · Plan-and-Execute Agents",
        "https://www.langchain.com/blog/planning-agents"
      ],
      [
        "Wang et al. · Plan-and-Solve Prompting",
        "https://arxiv.org/pdf/2305.04091v3"
      ],
      [
        "Xu et al. · ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models",
        "https://arxiv.org/pdf/2305.18323v1"
      ]
    ],
    "objective": "Predict whether a planner should write a follow-up plan or keep the original plan after an execution check returns, and distinguish plan and execute from prompt chaining, Plan-and-Solve, ReWOO, and ReAct.",
    "scopeNote": "Four related designs differ in when plans change. Prompt chaining follows a fixed sequence of steps without a planner rewriting later stages. Plan-and-Solve prompting asks a model to devise a plan and carry out subtasks inside its own reasoning, without a separate executor, tools, or replanning loop. ReWOO writes a whole blueprint upfront with placeholders (such as #E1) before seeing tool results and skips mid-run replanning. ReAct chooses one action at a time from the latest observation without drafting an explicit multi-step plan first.",
    "citations": [
      {
        "label": "LangChain · Plan-and-Execute Agents",
        "url": "https://www.langchain.com/blog/planning-agents",
        "format": "web",
        "version": "Published 2024-02-13 (page metadata dateModified 2026-04-09)",
        "locator": "Section \"Plan-And-Execute\" (planner, executor(s), and re-planning prompt); Background section (ReAct contrast)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Wang et al. · Plan-and-Solve Prompting",
        "url": "https://arxiv.org/pdf/2305.04091v3",
        "format": "pdf",
        "version": "arXiv:2305.04091v3",
        "locator": "p. 1, Abstract (\"devising a plan to divide the entire task into smaller subtasks, and then carrying out the subtasks according to the plan\"); p. 2, Introduction and Section 2, Overview",
        "accessed": "2026-12-29",
        "sections": [
          "scopeNote"
        ]
      },
      {
        "label": "Xu et al. · ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "p. 2, Figure 1 caption and Section 1 (#E1 placeholders before tool observation); p. 3, Figure 2 caption and Section 2.1, Plan-Work-Solve paradigm",
        "accessed": "2026-12-29",
        "sections": [
          "scopeNote",
          "fit"
        ]
      }
    ]
  },
  {
    "id": "reflection",
    "title": "Reflection",
    "group": "Patterns",
    "summary": "Reflection uses feedback on an attempt to decide what to change next. In the Reflexion framework, an agent records a lesson in episodic memory after a finished attempt. It can consult that lesson on a later attempt without retraining the model.",
    "example": "Illustration: a coding agent writes a function that returns the earliest date in a list. The function passes the normal examples but crashes on an empty list. The agent writes a short lesson about the missed empty-list case and stores it in memory. On its next attempt at the same task, it reads the stored lesson, adds the empty-list case and reruns the original tests.",
    "fit": "Use cross-attempt reflection when the same task can be retried and a test, the environment or an evaluator gives a signal about each finished attempt. If there is only one output to improve and no retry of the task, iterative self-feedback within that attempt, as in Self-Refine, is the simpler alternative.",
    "limit": "A stored lesson is only as good as the signal behind it. If self-written tests pass an incorrect solution, the agent can stop early and report a wrong answer, and Reflexion notes that this kind of optimization can settle on a local minimum. Keep trusted tests, bound the stored memory and stop when the trial budget runs out.",
    "related": [
      "memory",
      "evaluator-optimizer",
      "self-evolving"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 2,
    "steps": [
      [
        "Attempt",
        "The agent writes a function that returns the earliest date in a list and submits it to the tests."
      ],
      [
        "Evaluate",
        "The tests report a failure: the function passes the normal examples but crashes on an empty list."
      ],
      [
        "Reflect",
        "The agent turns the failure into a written lesson about the missed empty-list case and stores it in episodic memory."
      ],
      [
        "Retry with memory",
        "On the next attempt at the same task, the agent reads the stored lesson, adds the empty-list case and reruns the original tests."
      ],
      [
        "Stop",
        "The loop stops when the tests pass or the trial budget runs out. A pass on self-written tests is not proof, so check the result against trusted tests."
      ]
    ],
    "refs": [
      [
        "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "https://arxiv.org/pdf/2303.11366v4"
      ],
      [
        "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "https://arxiv.org/pdf/2303.17651v2"
      ]
    ],
    "objective": "Compare three uses of the word reflection by identifying whether feedback is stored across attempts, produced by the same model within one attempt, or written by a separate evaluator.",
    "scopeNote": "Reflection is a loose label. Reflexion stores verbal feedback in episodic memory across attempts. Self-Refine has the same model give feedback on its own output and revise it within one attempt, keeping earlier outputs and feedback only in that attempt's prompt. Critique written by a separate evaluator role belongs to the evaluator-optimizer pattern.",
    "citations": [
      {
        "label": "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2303.11366v4",
        "format": "pdf",
        "version": "arXiv:2303.11366v4, 10 Oct 2023",
        "locator": "p. 1, Abstract; p. 2, Introduction and Related work; p. 3, Related work table; pp. 4-5, Section 3 Self-reflection, Memory and The Reflexion process; p. 8, Section 4.3 Analysis; p. 9, Section 5 Limitations",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "url": "https://arxiv.org/pdf/2303.17651v2",
        "format": "pdf",
        "version": "arXiv:2303.17651v2, 25 May 2023",
        "locator": "p. 1, Abstract; p. 2, Figure 1 and Section 1; p. 4, Section 2 Iterating Self-Refine; p. 15, Appendix B comparison with Reflexion",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit"
        ]
      }
    ]
  },
  {
    "id": "routing",
    "title": "Routing",
    "group": "Patterns",
    "summary": "Routing classifies an input in one dedicated step and dispatches it to the tool, model, or workflow best suited to that category, so each handler can use specialized prompts, tools, or cost. The router can be an LLM call, often constrained to a fixed set of route labels by structured output, or a traditional classifier or rules. In model routing, a learned router estimates how likely a stronger, costlier model is to beat a weaker one and sends the query to the stronger model only when that estimate meets a cost threshold.",
    "example": "Illustration. A shop routes incoming messages to delivery, billing or account support. The router may share the order number with the assigned handler. It asks for clarification when confidence is low and allows one retry if a handler reports a mismatch.",
    "fit": "Use a router when requests fall into distinct categories that call for different tools or expertise. For example, model routing can reserve a more capable model for harder prompts. If one handler covers every category, send requests directly to it.",
    "limit": "A classifier can be uncertain, one request may span several categories, and a confident route can still be wrong. Set a confidence threshold and send uncertain inputs to a fallback handler or a clarification question instead of guessing. Split a multi-intent request across handlers or escalate it rather than forcing it into one route that drops part of it. Let a handler that detects a mismatched request bounce it back with a reason, log each route, and cap re-routes so bounce-backs cannot loop. Do not confuse routing with a supervisor that keeps control and synthesizes several specialist calls, or with a handoff that transfers conversation control to a peer.",
    "related": [
      "handoff",
      "supervisor",
      "parallelization",
      "orchestrator-workers"
    ],
    "caseRecord": "alexaPlus",
    "aliases": [],
    "revision": 2,
    "steps": [
      [
        "Read",
        "Illustration: A customer asks why two parcels arrived for one order."
      ],
      [
        "Classify",
        "The router labels the message as a shipment question with high confidence. The customer has not reported a duplicate charge."
      ],
      [
        "Check",
        "The confidence is above the threshold and only one category applies, so no fallback, clarification, or split is needed."
      ],
      [
        "Route",
        "The router sends the order number to the delivery workflow, and that workflow handles the question."
      ],
      [
        "Resolve",
        "The delivery workflow checks both tracking numbers and explains the split shipment."
      ],
      [
        "Verify",
        "If the chosen workflow instead reports that the message belongs to another category, it bounces the message back, and the router re-routes it once or escalates if the re-route limit is reached."
      ]
    ],
    "refs": [
      [
        "Anthropic · Building effective agents, Workflow: Routing",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Ong et al. · RouteLLM: Learning to Route LLMs with Preference Data",
        "https://arxiv.org/pdf/2406.18665"
      ],
      [
        "LangGraph · Workflows and agents, Routing",
        "https://docs.langchain.com/oss/python/langgraph/workflows-agents"
      ],
      [
        "LangChain · Router (multi-agent)",
        "https://docs.langchain.com/oss/python/langchain/multi-agent/router"
      ],
      [
        "OpenAI Agents SDK · Agent orchestration",
        "https://openai.github.io/openai-agents-python/multi_agent/"
      ],
      [
        "Chen, Zaharia, and Zou · FrugalGPT",
        "https://arxiv.org/pdf/2305.05176"
      ]
    ],
    "objective": "Design a routing step that classifies an input and dispatches it to a suitable handler, model, or tool, choose what happens when the classification is uncertain or the input spans several categories, and add downstream checks that detect and correct a wrong route without looping.",
    "scopeNote": "Routing covers the classification decision, the dispatch to a separate handler, model, or tool, and the policies around that decision: a confidence threshold that sends uncertain inputs to a fallback or clarification route, splitting or escalating an input that spans several categories, and detecting a wrong route downstream so the input can be re-routed or bounced back under a loop guard. It differs from a supervisor, a central controller that keeps the conversation across turns, delegates to specialists as needed, and synthesizes their results, and from a handoff, a peer-to-peer transfer in which the chosen specialist takes over the conversation and responds directly. Model routing, choosing which model answers a query, is one form of routing rather than a separate pattern.",
    "citations": [
      {
        "label": "Anthropic · Building effective agents, Workflow: Routing",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Anthropic Engineering blog post, published Dec 19, 2024, accessed 2026-12-28",
        "locator": "Section 'Workflow: Routing', including 'When to use this workflow' and the two examples (customer service queries; easy questions to smaller models and hard questions to more capable models)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Ong et al. · RouteLLM: Learning to Route LLMs with Preference Data",
        "url": "https://arxiv.org/pdf/2406.18665",
        "format": "pdf",
        "version": "arXiv:2406.18665v4, 23 Feb 2025, published as a conference paper at ICLR 2025",
        "locator": "Section 3.1 Problem Formulation, p. 3, Equation 2 (cost threshold alpha); Section 1 Introduction, p. 1",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "LangGraph · Workflows and agents, Routing",
        "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents",
        "format": "web",
        "version": "LangGraph Python OSS documentation, accessed 2026-12-28",
        "locator": "Section 'Routing': structured-output Route schema, llm_call_router node, and conditional edges from the router to the story, joke, and poem nodes",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example"
        ]
      },
      {
        "label": "LangChain · Router (multi-agent)",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent/router",
        "format": "web",
        "version": "LangChain Python OSS documentation, accessed 2026-12-28",
        "locator": "Sections 'Key characteristics', 'Basic implementation' (single agent with Command; multiple agents in parallel with Send), and 'Stateless vs. stateful' including 'Router vs. Subagents'",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Agent orchestration",
        "url": "https://openai.github.io/openai-agents-python/multi_agent/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, accessed 2026-12-28",
        "locator": "Pattern comparison table ('Agents as tools' and 'Handoffs' rows) and section 'Orchestrating via code' (classify the task into categories with structured outputs, then pick the next agent)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Chen, Zaharia, and Zou · FrugalGPT",
        "url": "https://arxiv.org/pdf/2305.05176",
        "format": "pdf",
        "version": "arXiv:2305.05176v1, 9 May 2023",
        "locator": "Section 3, 'Strategy 3: LLM cascade', p. 5 (generation scoring function and threshold tau); Figure 2(e), p. 4",
        "accessed": "2026-12-28",
        "sections": [
          "limit"
        ]
      }
    ]
  },
  {
    "id": "prompt-chaining",
    "title": "Prompt chaining",
    "group": "Patterns",
    "summary": "Prompt chaining passes the output of one model call to the next in a predefined order. A workflow can add a programmatic check, called a gate, to stop incomplete work before it reaches the next stage.",
    "example": "Illustration: A team prepares a follow-up email from meeting notes. Three model calls extract decisions, draft a message and verify the draft. Two gates check required fields and coverage. The team supplies a due date and owner for every decision. The assistant may prepare the draft but only the meeting organizer may send it.",
    "fit": "Use a chain when you know the stages in advance and can check the handoff between them. Use one call for a short rewrite that needs no intermediate checks.",
    "limit": "Every added stage increases end-to-end latency and token cost, and unstable model output formats or upstream omissions can cascade across the entire chain. A chain breaks down when runtime discoveries require changing the step order or adding new subtasks, where plan-and-execute or an open agent loop is needed; keeping original source context available for final verification helps catch early omissions.",
    "related": [
      "plan-and-execute",
      "routing",
      "evaluator-optimizer",
      "parallelization",
      "agent"
    ],
    "caseRecord": "aiScientist",
    "aliases": [
      "Prompt chain",
      "LLM chaining"
    ],
    "revision": 2,
    "steps": [
      [
        "Extract",
        "Stage 1 receives the raw meeting notes and extracts each decision, owner, and due date into a fixed field list so downstream stages have a predictable input contract."
      ],
      [
        "Gate: validate schema and dates",
        "A programmatic gate checks that the output matches the expected fields and flags any item missing a due date or owner; it retries Stage 1 once if formatting broke, or stops the chain for human review if required source details are missing."
      ],
      [
        "Draft",
        "Stage 2 receives only the validated item list and turns it into a concise follow-up email without re-parsing the full raw transcript."
      ],
      [
        "Gate: check coverage",
        "A second programmatic gate compares the draft against the validated item IDs and confirms that no extracted action item was silently dropped, triggering a bounded retry of Stage 2 if an item is missing."
      ],
      [
        "Verify against source",
        "The verifier receives the draft, validated list and original notes. It checks for decisions missed during extraction. If the draft agrees with the notes, the organizer receives it for approval. Otherwise the verifier flags the mismatch."
      ]
    ],
    "refs": [
      [
        "Anthropic Engineering · Building effective agents",
        "https://www.anthropic.com/engineering/building-effective-agents"
      ],
      [
        "LangGraph Docs · Workflows and agents",
        "https://docs.langchain.com/oss/python/langgraph/workflows-agents"
      ],
      [
        "Wu et al. · PromptChainer (CHI EA 2022)",
        "https://arxiv.org/pdf/2203.06566"
      ]
    ],
    "objective": "Specify what each stage in a prompt chain receives and passes on, decide where programmatic gates should pass, retry, or stop the pipeline, and distinguish when a fixed chain beats a single call or an open agent loop.",
    "scopeNote": "Prompt chaining covers developer-fixed sequential workflows with programmatic gates between calls. Unlike plan-and-execute, the model does not generate or rewrite the step list at runtime; unlike routing, it transforms work through ordered stages rather than dispatching an input to one specialized handler. Unlike evaluator-optimizer, it does not run an open iterative critique-and-revision loop, and unlike parallelization, stages depend on prior outputs instead of running simultaneously. When one prompt with retrieval or examples handles the task reliably, a single model call avoids extra latency; when runtime observations make the next steps unpredictable, an autonomous agent loop is the better fit.",
    "citations": [
      {
        "label": "Anthropic Engineering · Building effective agents",
        "url": "https://www.anthropic.com/engineering/building-effective-agents",
        "format": "web",
        "version": "Published Dec 19, 2024",
        "locator": "Sections \"What are agents?\" (workflows orchestrate LLMs and tools through predefined code paths vs agents dynamically directing their own processes), \"When (and when not) to use agents\" (single augmented calls vs workflows vs agents), and \"Workflow: Prompt chaining\" (fixed sequential subtasks, programmatic gate checks, latency-for-accuracy tradeoff)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangGraph Docs · Workflows and agents",
        "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents",
        "format": "web",
        "version": "Docs by LangChain, LangGraph Python OSS documentation (undated; accessed 2026-12-28)",
        "locator": "Opening comparison of predetermined workflows vs dynamic agents and section \"Prompt chaining\" (each LLM call processes the previous output on verifiable steps; StateGraph example with typed state fields and conditional edge gate function check_punchline routing Pass to END and Fail to improve_joke)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit"
        ]
      },
      {
        "label": "Wu et al. · PromptChainer (CHI EA 2022)",
        "url": "https://arxiv.org/pdf/2203.06566",
        "format": "pdf",
        "version": "arXiv:2203.06566v1 (13 Mar 2022); CHI '22 Extended Abstracts",
        "locator": "pp. 2-4 (p. 2: chaining decomposes an overarching task into targeted subtasks where one step's output feeds the next and the open challenge of high interdependency while preserving global context; p. 3 Figure 3: helper nodes for data transformation and evaluation alongside LLM nodes; p. 4 Section 3.1 C.2-C.3: unstable LLM function signatures breaking downstream steps and cascading errors across chains)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "parallelization",
    "title": "Parallelization",
    "group": "Patterns",
    "summary": "Parallelization runs language model calls at the same time and combines their outputs programmatically. It has two variations. In sectioning, a task is broken into independent subtasks that run in parallel, and their different results are merged into one answer. In voting, the same task runs several times to get diverse outputs, and the outputs are aggregated, for example by a majority vote over the answers that independent samples reach. Sectioning mainly saves waiting time, while voting mainly raises confidence.",
    "example": "Illustration: A trip planner needs train times, museum hours, and a weather forecast for Saturday. Each lookup already has the destination and date, so the three run together as sectioning. Train times and museum hours return, but the weather lookup times out. The planner merges the two returned results, marks the weather as unknown because the forecast is optional, and only then chooses a train that arrives before the chosen exhibit opens, because that choice depends on both the train times and the opening hours. Separately, the planner asks three independent calls whether the Saturday plan fits the traveler's budget. Two say yes and one says no, so a majority vote keeps yes and records the dissenting vote instead of starting a debate between the calls.",
    "fit": "Use sectioning when independent tasks can start together, such as several lookups for a travel plan. Use voting when independent answers can be compared. A single call is simpler for a short question that needs only one reliable lookup.",
    "limit": "Parallel calls cost more compute and can hit rate limits. Voting in particular adds computation cost, and its gains tend to level off after a modest number of samples. Set a deadline for each branch and decide in advance which missing results block the answer and which can be marked unknown. A majority is not proof of correctness, and a split vote with no clear majority should be reported as unsettled rather than forced. Keep a step sequential when it needs another step's output, and do not confuse independent voting with debate, where agents respond to each other.",
    "related": [
      "orchestrator-workers",
      "debate",
      "prompt-chaining"
    ],
    "caseRecord": "codex",
    "aliases": [],
    "revision": 2,
    "steps": [
      [
        "Split",
        "Illustration: A trip planner needs train times, museum hours, and a weather forecast for Saturday. Each lookup already has the destination and date, so none needs another's output."
      ],
      [
        "Run together",
        "Send the three lookups at once. This is sectioning: different independent subtasks run in parallel."
      ],
      [
        "Collect",
        "Train times and opening hours arrive. The weather service times out, so that branch is missing."
      ],
      [
        "Combine",
        "Merge the two returned results and mark the weather as unknown, because this itinerary treats the forecast as optional. A missing result that the answer requires would instead block, retry, or stop the combination."
      ],
      [
        "Wait where dependent",
        "Choosing a train that arrives before a particular exhibit opens depends on both the train times and the opening hours, so that choice waits until those results are in."
      ],
      [
        "Vote",
        "Illustration: Three independent calls judge whether the plan fits the budget, and none sees the others' answers. Two say yes and one says no, so the majority answer yes is kept and the disagreement is recorded."
      ]
    ],
    "refs": [
      [
        "Anthropic · Building effective agents, Workflow: Parallelization",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "LangGraph · Workflows and agents, Parallelization",
        "https://docs.langchain.com/oss/python/langgraph/workflows-agents"
      ],
      [
        "Wang et al. · Self-Consistency Improves Chain of Thought Reasoning in Language Models",
        "https://arxiv.org/pdf/2203.11171"
      ],
      [
        "Kim et al. · An LLM Compiler for Parallel Function Calling",
        "https://arxiv.org/pdf/2312.04511"
      ]
    ],
    "objective": "Decide whether branches are independent or depend on another branch's output, choose sectioning or voting, combine the results by merging complementary outputs or aggregating repeated attempts, and set what happens when a branch times out or fails or when votes disagree.",
    "scopeNote": "Parallelization covers predefined branches that can start together: sectioning, where each branch does a different independent subtask, and voting, where each branch attempts the same task without seeing the other attempts. It also covers how the branches are combined, what happens when a branch times out or fails or when votes disagree, and where a data dependency forces a step to wait. It differs from orchestrator-workers, where a central orchestrator decides the subtasks at runtime from the specific input instead of using branches fixed in advance. It differs from debate, where agents read, critique, and answer each other across rounds, whereas voting calls stay independent and are only aggregated. It differs from prompt chaining, a sequence of stages in which each call processes the output of the previous call. A dependency does not rule out parallelism elsewhere: independent calls can run together while a dependent call waits for their outputs.",
    "citations": [
      {
        "label": "Anthropic · Building effective agents, Workflow: Parallelization",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Anthropic Engineering blog post, published Dec 19, 2024, accessed 2026-12-28",
        "locator": "Section 'Workflow: Parallelization', including the definitions of Sectioning and Voting, 'When to use this workflow', and the sectioning and voting examples; section 'Workflow: Orchestrator-workers', 'When to use this workflow' (subtasks aren't pre-defined, but determined by the orchestrator); section 'Workflow: Prompt chaining' (ideal when the task can be cleanly decomposed into fixed subtasks)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "LangGraph · Workflows and agents, Parallelization",
        "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents",
        "format": "web",
        "version": "LangGraph Python OSS documentation, page metadata dateModified 2026-12-22, accessed 2026-12-28",
        "locator": "Section 'Parallelization': independent subtasks at the same time or the same task multiple times; examples of keywords and formatting checks, and repeated scoring; graph with edges from START to call_llm_1, call_llm_2, and call_llm_3 and from each to aggregator. Section 'Prompt chaining' (each LLM call processes the output of the previous call). Section 'Orchestrator-worker' (subtasks cannot be predefined the way they can with parallelization)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example"
        ]
      },
      {
        "label": "Wang et al. · Self-Consistency Improves Chain of Thought Reasoning in Language Models",
        "url": "https://arxiv.org/pdf/2203.11171",
        "format": "pdf",
        "version": "arXiv:2203.11171v4, 7 Mar 2023, published as a conference paper at ICLR 2023",
        "locator": "Abstract, p. 1; Figure 1 and Section 2, p. 2 (sample a diverse set of reasoning paths, then choose the most consistent answer); Section 3, p. 3 (majority vote over sampled answers); Section 3.2, p. 5 (outputs sampled independently); Section 5, p. 9 (limitation: more computation cost; a small number of paths such as 5 or 10 as a starting point)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Kim et al. · An LLM Compiler for Parallel Function Calling",
        "url": "https://arxiv.org/pdf/2312.04511",
        "format": "pdf",
        "version": "arXiv:2312.04511v3, 5 Jun 2024",
        "locator": "Figure 1 caption, p. 2 (executes multiple tasks in parallel, respecting their dependencies, then joins the observations); Figure 2 caption and Sections 3.1 and 3.2, p. 4 (independent tasks fetched together; dependent tasks unblocked after placeholder variables are replaced with preceding outputs)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit",
          "example"
        ]
      }
    ]
  },
  {
    "id": "orchestrator-workers",
    "title": "Orchestrator and workers",
    "group": "Patterns",
    "summary": "How many workers does a rename need? In the orchestrator-workers pattern, a coordinator inspects the task, decides which subtasks are needed, delegates each one and combines the results. A change to two files may need fewer workers than a change that also touches documentation.",
    "example": "Illustration. Rename max_len to limit wherever it appears. The code worker may edit config.js, the test worker config.test.js and the docs worker README.md. If the setting appears only in code and tests, the orchestrator skips the docs assignment. If a test fixture still uses max_len, only the test worker repairs it and reruns its tests before integration.",
    "fit": "Use an orchestrator when inspection reveals which files or sources need work. A fixed set of parallel calls is simpler when the branches are known in advance. For one small edit, one agent may suffice.",
    "limit": "A worker can return a patch outside its assignment. Compare the files changed with the assigned files and pause on a conflict. Passing individual checks does not guarantee that the combined change works.",
    "related": [
      "parallelization",
      "supervisor",
      "plan-and-execute",
      "agent"
    ],
    "caseRecord": "claudeResearch",
    "aliases": [
      "Orchestrator-workers",
      "Orchestrator-worker",
      "Orchestrator-worker pattern"
    ],
    "revision": 2,
    "steps": [
      [
        "Inspect",
        "A search for max_len finds code, tests and documentation. Each area needs a separate edit."
      ],
      [
        "Delegate",
        "The orchestrator sends 3 assignments. Each worker gets one file and the same new setting name, limit."
      ],
      [
        "Work in parallel",
        "Each worker edits its own file. The workers can run at the same time because their edits do not overlap."
      ],
      [
        "Collect results",
        "The orchestrator waits for every patch before combining the changes."
      ],
      [
        "Integrate",
        "The orchestrator combines all 3 patches and runs the full suite. The checks pass with the new name, limit."
      ]
    ],
    "refs": [
      [
        "Anthropic · Building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Anthropic · How we built our multi-agent research system",
        "https://www.anthropic.com/engineering/multi-agent-research-system"
      ],
      [
        "LangGraph Docs · Workflows and agents",
        "https://docs.langchain.com/oss/python/langgraph/workflows-agents"
      ]
    ],
    "objective": "Predict which workers the orchestrator needs, which result to return for repair, and when patches can be combined.",
    "scopeNote": "The defining decision is how to divide this particular task. In fixed parallelization the branches are chosen in advance. Here the orchestrator discovers the work first. Workers may then run concurrently if their edits are independent.",
    "citations": [
      {
        "label": "Anthropic · Building effective agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Anthropic Engineering, published 2024-12-19 (page metadata dateModified 2026-10-09)",
        "locator": "Section \"Workflow: Orchestrator-workers\", definition paragraph (a central LLM dynamically breaks down tasks, delegates them to worker LLMs, and synthesizes their results), \"When to use this workflow\" paragraph (well-suited where you cannot predict the subtasks needed; the key difference from parallelization is flexibility, because subtasks aren't pre-defined but determined by the orchestrator based on the specific input), and \"Example where orchestrator-workers is useful\" (coding products that make complex changes to multiple files; search tasks across multiple sources); section \"Workflow: Parallelization\" (sectioning and voting); section \"When (and when not) to use agents\", paragraph beginning \"When building applications with LLMs, we recommend finding the simplest solution possible\"",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Anthropic · How we built our multi-agent research system",
        "url": "https://www.anthropic.com/engineering/multi-agent-research-system",
        "format": "web",
        "version": "Anthropic Engineering, published 2025-06-13 (page metadata dateModified 2026-12-22)",
        "locator": "Section \"Architecture overview for Research\", opening paragraph (a multi-agent architecture with an orchestrator-worker pattern, where a lead agent coordinates while delegating to specialized subagents that operate in parallel) and process diagram caption (the LeadResearcher synthesizes subagent results and decides whether more research is needed); section \"Benefits of a multi-agent system\" (subagents operate in parallel with their own context windows; agents typically use about 4 times more tokens than chat and multi-agent systems about 15 times more); section \"Prompt engineering and evaluations for research agents\", items \"Teach the orchestrator how to delegate\" (each subagent needs an objective, an output format, guidance on the tools and sources to use, and clear task boundaries; without detailed task descriptions, agents duplicate work, leave gaps, or fail to find necessary information) and \"Scale effort to query complexity\" (simple fact-finding requires just 1 agent with 3-10 tool calls); section \"Production reliability and engineering challenges\", item \"Synchronous execution creates bottlenecks\"; \"Appendix\", item \"Subagent output to a filesystem to minimize the 'game of telephone.'\"",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangGraph Docs · Workflows and agents",
        "url": "https://docs.langchain.com/oss/python/langgraph/workflows-agents",
        "format": "web",
        "version": "Docs by LangChain, LangGraph Python OSS documentation, page title Workflows and agents (undated; page metadata dateModified 2026-12-22)",
        "locator": "Section \"Orchestrator-worker\" (the orchestrator breaks down tasks into subtasks, delegates subtasks to workers, and synthesizes worker outputs into a final result; orchestrator-worker workflows provide more flexibility and are often used when subtasks cannot be predefined the way they can with parallelization, common with workflows that write code or update content across multiple files); subsection \"Creating workers in LangGraph\" (the Send API dynamically creates worker nodes and sends them specific inputs; each worker has its own state, and all worker outputs are written to a shared state key accessible to the orchestrator graph, which synthesizes them; the synthesizer node combines the completed sections)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "evaluator-optimizer",
    "title": "Evaluator and optimizer",
    "group": "Patterns",
    "summary": "In the evaluator-optimizer workflow, one role generates a draft while a separate evaluator judges it against explicit criteria and returns feedback, and the generator revises the draft from that feedback in a loop.",
    "example": "Illustration: a writer drafts a museum label for a child, in at most 60 words, and must name the artist and the year. A program counts the words, and a separate evaluator model checks the label against the catalog and the criteria. The evaluator finds that the year is missing. The writer looks up the year in the catalog, adds it and submits the label again. The loop stops when every criterion passes or the revision limit is reached.",
    "fit": "Use this loop when you can state clear evaluation criteria and iterative refinement adds measurable value, as when a draft improves after a person gives specific feedback and a model can give feedback of that kind. A simpler alternative is one model call, or the same model critiquing and revising its own output, as in Self-Refine, when no separate check is available or the extra call is not worth its cost.",
    "limit": "A writer may learn to satisfy a weak rubric while losing important meaning. Set a revision limit and save the best verified draft.",
    "related": [
      "reflection",
      "prompt-chaining",
      "human-in-the-loop"
    ],
    "caseRecord": "evolver",
    "aliases": [],
    "revision": 2,
    "steps": [
      [
        "Draft",
        "The writer drafts a museum label for a child, in at most 60 words, and must include the artist and the year."
      ],
      [
        "Evaluate",
        "A separate evaluator checks the draft against the criteria. The label has 51 words and names the artist, but the evaluator finds that the year is missing."
      ],
      [
        "Revise",
        "Using the evaluator's feedback, the writer looks up the year in the catalog and adds it to the label."
      ],
      [
        "Check again",
        "The evaluator counts the words again and verifies the date against the catalog. The loop stops if all criteria pass or the revision limit is reached, and the best draft that passed the checks is kept."
      ]
    ],
    "refs": [
      [
        "Anthropic · Building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "https://arxiv.org/pdf/2303.17651v2"
      ],
      [
        "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "https://arxiv.org/pdf/2303.11366v4"
      ]
    ],
    "objective": "Decide whether a draft should be judged by a separate evaluator or by the writer's own critique, and predict what happens to the draft when the evaluator's rubric leaves out part of the real goal.",
    "scopeNote": "The evaluator here is a separate role: another model call, as Anthropic describes it, or a programmatic check such as a word count or a test. It judges the draft against explicit criteria and passes its feedback to the generator. Self-critique is different. Reflexion has the agent write verbal feedback on a finished attempt and store it in memory for a later attempt. Self-Refine has the same model that wrote an output give feedback on it and revise it within one attempt. A separate evaluator helps most when the criteria can be stated clearly and checked apart from the writer. If the rubric leaves out part of the real goal, the loop can satisfy the rubric while losing that part.",
    "citations": [
      {
        "label": "Anthropic · Building effective agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Published Dec 19, 2024; page as accessed 2026-12-28",
        "locator": "Section heading \"Workflow: Evaluator-optimizer\": definition paragraph, \"When to use this workflow\" paragraph and examples list",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "url": "https://arxiv.org/pdf/2303.17651v2",
        "format": "pdf",
        "version": "arXiv:2303.17651v2, 25 May 2023",
        "locator": "p. 1, Abstract; p. 2, Figure 1 and Section 1; p. 4, Section 2 Iterating Self-Refine",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2303.11366v4",
        "format": "pdf",
        "version": "arXiv:2303.11366v4, 10 Oct 2023",
        "locator": "p. 1, Abstract; p. 3, Section 3; pp. 4-5, Section 3 Evaluator, Self-reflection and The Reflexion process",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "debate",
    "title": "Multi-agent debate",
    "group": "Patterns",
    "summary": "In multi-agent debate, several language model instances each propose an answer to the same question. In each following round, every agent reads the other agents' responses, critiques them and updates its own answer, and the rounds repeat until the agents settle on a common final answer or a round limit is reached.",
    "example": "Illustration from Du et al., Figure 2, p. 3: two agents solve a gem-counting problem (175 diamonds, 35 fewer rubies than diamonds, and twice as many emeralds as rubies). In round 1, Agent 1 treats the number of rubies as an unknown and answers 225, while Agent 2 computes 140 rubies, 280 emeralds and 595 gems. Each agent then receives the other's solution. In round 2, Agent 1 accepts that there are 140 rubies but still miscomputes the emeralds and answers 560, while Agent 2 keeps 595. In round 3, both agents agree on 595. The exchange changed Agent 1's answer across rounds, but the paper also shows debates that converge on a wrong answer.",
    "fit": "Try debate when several answers or interpretations are plausible and agents can check each other's reasoning, and when the extra cost of several agents and rounds is acceptable. Prefer independent parallel attempts with a vote when answers can be compared without argument, and prefer one generator with a separate evaluator when a single draft is revised against explicit criteria.",
    "limit": "Debate costs more than a single answer because it needs several agents and rounds, and in long debates models may focus on the most recent responses. The paper finds that debates usually converge, but the shared answer is not necessarily correct, and models may confidently say it is. If every agent relies on the same flawed source or shares the same blind spot, reading each other's arguments may not expose the error, and the debate can converge on the same wrong answer. Set a round limit and check the final answer against evidence that the agents do not all share.",
    "related": [
      "parallelization",
      "evaluator-optimizer",
      "supervisor"
    ],
    "caseRecord": null,
    "aliases": [
      "Multiagent debate"
    ],
    "revision": 2,
    "steps": [
      [
        "Propose",
        "Round 1: each agent answers the gem problem on its own. Agent 1 answers 225 and Agent 2 answers 595."
      ],
      [
        "Exchange",
        "Each agent is shown the other agents' solutions and asked to give an updated response using them as additional information."
      ],
      [
        "Respond",
        "Round 2: Agent 1 accepts Agent 2's count of 140 rubies but still miscomputes the emeralds, so it answers 560. Agent 2 reviews the solutions and keeps 595."
      ],
      [
        "Exchange again",
        "The updated solutions are passed back to each agent, and each is again asked for an updated response."
      ],
      [
        "Converge",
        "Round 3: Agent 1 agrees with Agent 2, and both answer 595. The debate stops once the agents share one answer, or earlier if a round limit is reached."
      ]
    ],
    "refs": [
      [
        "Du et al. · Improving Factuality and Reasoning in Language Models through Multiagent Debate",
        "https://arxiv.org/pdf/2305.14325"
      ]
    ],
    "objective": "Predict how agents' answers change across rounds when they read and respond to each other's arguments, and explain what can happen when every agent relies on the same flawed source or blind spot.",
    "scopeNote": "Debate depends on exchange: agents see and answer each other's arguments across rounds. Parallelization runs independent attempts that are aggregated, for example by majority vote, without the agents reading or answering one another. Evaluator-optimizer has one generator revise its draft from a separate evaluator's critique, rather than peer agents exchanging arguments across rounds. A supervisor that calls specialists and combines their reports also does not have peers answer each other. Convergence is not correctness: the agents can settle on a shared answer that is wrong.",
    "citations": [
      {
        "label": "Du et al. · Improving Factuality and Reasoning in Language Models through Multiagent Debate",
        "url": "https://arxiv.org/pdf/2305.14325",
        "format": "pdf",
        "version": "arXiv:2305.14325v1 (23 May 2023)",
        "locator": "p. 1, Abstract and Section 1; p. 2, Section 1; p. 3, Figure 2; p. 4, Section 2.1, Section 2.2 and Figure 3; p. 5, Section 3.1 baselines; p. 6, Table 1; p. 9, Section 4; p. 10, Section 5, Limitations; p. 13, Appendix A.1; p. 21, Figure 22",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "supervisor",
    "title": "Supervisor",
    "group": "Patterns",
    "summary": "A supervisor keeps the conversation with the user while calling specialist agents for help. It decides what each specialist should check, reviews the evidence they return and takes responsibility for the final answer.",
    "example": "In this illustration, a customer asks where parcel P7 is and whether the shop charged twice for order A42. The supervisor can read records and report findings. It cannot issue a refund or change a delivery. The delivery team and the billing team each receive a separate question.",
    "fit": "Use a supervisor when the customer needs a combined answer from several specialists. One agent with a tracking tool is simpler for a delivery question alone. A handoff fits when a specialist should take over the conversation.",
    "limit": "A specialist may omit a detail or return conflicting records. Ask for identifiers, timestamps and supporting evidence. If a targeted recheck cannot resolve a discrepancy, report the uncertainty and stop instead of repeating the same request.",
    "related": [
      "handoff",
      "routing",
      "orchestrator-workers",
      "agent"
    ],
    "caseRecord": "cash",
    "aliases": [
      "Supervisor agent",
      "Manager agent"
    ],
    "revision": 3,
    "steps": [
      [
        "Identify the two questions",
        "The supervisor confirms that parcel P7 belongs to order A42. It needs the delivery status for P7 and the payment history for A42."
      ],
      [
        "Delegate read-only checks",
        "The supervisor asks delivery for the latest status of P7 with the time and source records. It asks billing for all posted charges on A42 with their transaction references. Neither specialist may change the order."
      ],
      [
        "Verify billing",
        "Billing returns one posted charge. Its attached payment history also shows one posted charge for A42. The supervisor can answer the billing question."
      ],
      [
        "Compare delivery records",
        "Delivery returns two records for P7 at 10 am. The carrier scan says the parcel was still at the depot. The shop’s tracking feed says it was delivered to the customer at that same time. The supervisor asks delivery to check the original scan and the feed entry."
      ],
      [
        "Reconcile the reports",
        "Delivery supplies a carrier correction withdrawing the delivered status for P7. The correction confirms the depot scan. The supervisor checks that the correction names P7 and covers the disputed time."
      ],
      [
        "Answer and stop",
        "The supervisor tells the customer that P7 was at the depot at 10 am and that the order history shows one posted charge. It makes no changes and remains available for follow-up questions."
      ]
    ],
    "refs": [
      [
        "LangChain · Subagents",
        "https://docs.langchain.com/oss/python/langchain/multi-agent/subagents"
      ],
      [
        "LangChain · Multi-agent",
        "https://docs.langchain.com/oss/python/langchain/multi-agent"
      ],
      [
        "OpenAI Agents SDK · Agent orchestration",
        "https://openai.github.io/openai-agents-python/multi_agent/"
      ],
      [
        "OpenAI Agents SDK · Tools",
        "https://openai.github.io/openai-agents-python/tools/"
      ],
      [
        "Anthropic Engineering · How we built our multi-agent research system",
        "https://www.anthropic.com/research/multi-agent-research-system"
      ],
      [
        "Anthropic · Building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ]
    ],
    "objective": "Decide which specialist should recheck a conflicting report and which parts of the answer the supervisor can already confirm.",
    "scopeNote": "A router can choose a handler in a single step. A handoff gives another agent control of the conversation. A supervisor keeps that control, including on follow-up questions. The same system may also use the orchestrator-workers pattern when it discovers which subtasks to assign as it works.",
    "citations": [
      {
        "label": "LangChain · Subagents",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent/subagents",
        "format": "web",
        "version": "Docs by LangChain, page title Subagents (undated; page metadata dateModified 2026-12-15)",
        "locator": "Opening paragraph on the supervisor and subagents as tools, Supervisor vs. Router, and the guidance on prompting a subagent to return the required information.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangChain · Multi-agent",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent",
        "format": "web",
        "version": "Docs by LangChain, page title Multi-agent (undated; page metadata dateModified 2026-12-09)",
        "locator": "Opening paragraph on single-agent alternatives and the Patterns table, Subagents and Router rows.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Agent orchestration",
        "url": "https://openai.github.io/openai-agents-python/multi_agent/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, page title Agent orchestration (undated), accessed 2026-12-28",
        "locator": "Core SDK patterns, Agents as tools and Handoffs rows, and the next two paragraphs on transferring control.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Tools",
        "url": "https://openai.github.io/openai-agents-python/tools/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, page title Tools (undated), accessed 2026-12-28",
        "locator": "Agents as tools, Structured input for tool-agents and Custom output extraction, including the validation guidance after the example.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example"
        ]
      },
      {
        "label": "Anthropic Engineering · How we built our multi-agent research system",
        "url": "https://www.anthropic.com/research/multi-agent-research-system",
        "format": "web",
        "version": "Published 2025-06-13 (page metadata dateModified 2026-12-22)",
        "locator": "Prompt engineering and evaluations for research agents, item 2 on delegating an objective, expected output and task boundaries.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Anthropic · Building effective agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Published 2024-12-19 (page metadata dateModified 2026-10-09)",
        "locator": "Workflow: Routing and Workflow: Orchestrator-workers, opening paragraphs on classification and dynamic delegation.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "handoff",
    "title": "Handoff",
    "group": "Patterns",
    "summary": "A handoff transfers active control of the next part of an interaction from one agent or role to another, so the receiving specialist speaks directly to the user or drives the next turns with its own instructions and tools instead of reporting back through a coordinator. Implementations typically expose a handoff as a tool call (such as transfer_to_refund_agent) that updates a persistent state variable like active_agent or current_step, or switches the active agent inside the run loop. Because control moves with the conversation, the system must decide what context travels across the boundary—full history, a filtered or compacted transcript, or structured handoff metadata and shared state variables—and must bound transfer hops so agents cannot ping-pong indefinitely.",
    "example": "With a supervisor, a returns specialist would report back to the intake assistant, which would relay every question to the customer. After a handoff, the intake assistant records the order number, damaged item, and transfer reason in structured state, invokes the transfer tool with a matching tool response, and filters out internal lookup noise before passing the thread to the returns specialist. The returns specialist then asks the customer for a replacement size directly—and if the item is out of stock or a transfer loop hits the turn limit, the runner triggers a fallback handler that escalates the case with its collected summary to a human support agent.",
    "fit": "A handoff fits multi-stage workflows where a specialist needs multi-turn direct dialogue with the user, distinct tools or permissions unlocked only after earlier preconditions are met, or a focused system prompt that would bloat a single generalist agent. Keep a coordinator calling specialists as tools when the specialist only needs to return a single scoped result without taking over the conversation.",
    "limit": "Unbounded handoffs can trap a user in ping-pong loops between roles, and forwarding raw transcripts leaks intermediate tool noise or bloats token costs while dropping required tool responses corrupts message history. Bound every run with an explicit turn or hop limit and a fallback error handler, record who currently owns the case, sanitize or summarize transferred context while preserving valid tool call-response pairs, and provide a clear return or human escalation path when no specialist can finish.",
    "related": [
      "supervisor",
      "routing",
      "orchestrator-workers",
      "human-in-the-loop"
    ],
    "caseRecord": "chatDev",
    "aliases": [
      "Agent handoff",
      "Control transfer",
      "Role handoff"
    ],
    "revision": 2,
    "steps": [
      [
        "Identify",
        "A customer reports a damaged delivery and asks for a replacement that requires returns-only tools and an extended follow-up dialogue."
      ],
      [
        "Prepare",
        "The intake assistant validates the order number, affected item, and handoff reason into structured state or handoff arguments, and selects only the relevant history or summary to forward."
      ],
      [
        "Transfer",
        "The intake assistant invokes the handoff tool, records the matching tool response to keep message history valid, and updates the active agent so the returns specialist owns the next turn."
      ],
      [
        "Continue",
        "The returns specialist receives the filtered context and shared state, asks the customer directly for a replacement size, and completes the exchange without routing replies back through intake."
      ],
      [
        "Recover",
        "If the specialist cannot resolve the request or transfers bounce between roles until the turn limit is reached, the runner halts the loop and returns a controlled escalation to a human agent with the collected state."
      ]
    ],
    "refs": [
      [
        "OpenAI Agents SDK · Handoffs",
        "https://openai.github.io/openai-agents-python/handoffs/"
      ],
      [
        "OpenAI Agents SDK · Running agents",
        "https://openai.github.io/openai-agents-python/running_agents/"
      ],
      [
        "LangChain · Handoffs",
        "https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs"
      ],
      [
        "OpenAI · Swarm README",
        "https://github.com/openai/swarm"
      ]
    ],
    "objective": "Decide when to transfer active control to another agent instead of calling it behind a coordinator, specify what filtered history and structured state must travel with the transfer, and design recovery paths for transfer loops or specialists that cannot resolve the case.",
    "scopeNote": "Handoff covers peer-to-peer or stage-to-stage transfer of active conversation ownership between specialized agents or dynamically reconfigured role states, including what history or structured state crosses the transfer boundary, how control returns or escalates, and how transfer loops are capped. It is distinct from a supervisor, where a central manager calls specialists as sub-tools and receives their results before answering the user, and from orchestrator-workers, where a planner splits one task into parallel subtasks and synthesizes worker outputs without handing the user session to a worker. It also differs from one-shot routing, which classifies an incoming request before execution starts rather than transferring an in-progress interaction, and from human-in-the-loop, which pauses an agent for human approval or takeover rather than switching between automated roles—though an unresolvable handoff often escalates to a human.",
    "citations": [
      {
        "label": "OpenAI Agents SDK · Handoffs",
        "url": "https://openai.github.io/openai-agents-python/handoffs/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, accessed 2026-12-28",
        "locator": "Sections 'Handoffs', 'Creating a handoff', 'Handoff inputs', and 'Input filters'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Running agents",
        "url": "https://openai.github.io/openai-agents-python/running_agents/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, accessed 2026-12-28",
        "locator": "Sections 'The agent loop', 'Inspect completed work after a turn limit', 'Error handlers', and 'Exceptions'",
        "accessed": "2026-12-28",
        "sections": [
          "example",
          "limit"
        ]
      },
      {
        "label": "LangChain · Handoffs",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs",
        "format": "web",
        "version": "LangChain Python OSS documentation, accessed 2026-12-28",
        "locator": "Sections 'Key characteristics', 'When to use', 'Basic implementation', 'Context engineering', and 'Implementation considerations'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Swarm README",
        "url": "https://github.com/openai/swarm",
        "format": "web",
        "version": "openai/swarm main branch README, accessed 2026-12-28",
        "locator": "Sections 'Overview', 'Running Swarm', and 'Handoffs and Updating Context Variables'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "human-in-the-loop",
    "title": "Human in the loop",
    "group": "Patterns",
    "summary": "When does a reviewed action need fresh consent? Whenever the pending action no longer matches what the reviewer saw, or approval has timed out, gone stale, or been revoked. Human in the loop pauses an agent before a consequential step so a person can approve, edit, or reject that exact action. The approval binds to the action type, recipient, content or terms, and current permission; any change requires a new review before execution.",
    "example": "Illustration: An assistant helps a coordinator send a schedule-change notice after a workshop session moves from 2 pm to 3 pm. It may read the calendar automatically because lookups are low risk and reversible. Sending a notice reaches other people and cannot be undone, so the send_notice tool pauses for human approval. The server stores the pending request durably with the action type, recipient, subject, body, and notice key notice-b-14, and checks that exact payload and current permission before sending.",
    "fit": "Use human in the loop when an action is hard to undo, reaches outside recipients, spends money, or exceeds a retry limit. Rate tools by risk so low-risk lookups run automatically and people review only sensitive steps. When a fixed, repeatable rule can decide safely, an automated guardrail or permission check is simpler than waiting for a person.",
    "limit": "Approval prompts fail when they hide the exact recipient or content, reuse a broad decision across changed inputs, or accept unverified client-edited payloads. Consume matching consent atomically once so it cannot be replayed, and invalidate any superseded approval so it cannot be reused without fresh review. If the reviewer is unavailable or review times out, fail closed and keep the action unsent or cancel it. Approval permits execution; it does not prevent duplicate sends after a crash. Retrying with an idempotency key is safe only when the destination enforces deduplication, the parameters are identical, and the key is unexpired (within its retention period). Otherwise, reconcile authoritatively with the destination before retrying; a missing lookup result is not proof that retrying is safe, so an expired key plus an inconclusive lookup yields zero additional sends: record the outcome as unknown and escalate rather than replaying blindly.",
    "related": [
      "permission-scopes",
      "guardrails",
      "persistent",
      "tool-use",
      "handoff"
    ],
    "caseRecord": "orders",
    "aliases": [
      "HITL"
    ],
    "revision": 3,
    "steps": [
      [
        "Draft",
        "The assistant checks the calendar (allowed without review) and drafts a send_notice payload for speakers@harbor-workshop.test. Subject: Room B schedule update: 3 pm start. Body: The afternoon session in Room B now starts at 3 pm instead of 2 pm."
      ],
      [
        "Pause and save",
        "Because send_notice reaches other people and cannot be undone, the runtime pauses before calling the mail service. It stores the exact draft and idempotency key notice-b-14 in durable server storage so the pending request survives a restart."
      ],
      [
        "Review",
        "The authenticated coordinator inspects the exact action type, recipient, subject, and body, then approves that version. The approval record binds to those fields and remains on the server."
      ],
      [
        "Compare before sending",
        "When execution resumes, the runtime re-reads current permission and compares the pending payload with the approved record. It checks that the approval is unused, not timed out or stale, and unrevoked, the caller is still authorized, and every field matches: action type, recipient, subject, and body."
      ],
      [
        "Branch on a change",
        "If every field matches, consume that approval atomically once so it cannot be replayed and continue to sending. If the recipient changed to a different address while the subject and body stayed identical, block submission, mark the old approval superseded and invalidated so it cannot be reused without fresh review, open a new pending request showing the new recipient, and pause until a person approves or cancels it."
      ],
      [
        "Send once and stop",
        "Only an unchanged, authorized payload executes. The runtime sends with key notice-b-14, records the delivery receipt, and stops. If the process crashes or the receipt is lost before confirmation is saved, retrying with notice-b-14 is safe only when all three conditions hold: the mail service enforces destination-side deduplication, the retried parameters are identical, and notice-b-14 is unexpired. Otherwise, reconcile with the mail service first, retrying only if authoritative reconciliation confirms no earlier attempt sent or can still send the notice. If the key is expired and the lookup is inconclusive or unavailable, hold the outcome as unknown with zero additional sends and escalate rather than resending."
      ]
    ],
    "refs": [
      [
        "LangGraph · Interrupts",
        "https://docs.langchain.com/oss/python/langgraph/interrupts"
      ],
      [
        "LangGraph · Persistence",
        "https://docs.langchain.com/oss/python/langgraph/persistence"
      ],
      [
        "OpenAI API · Guardrails and human review",
        "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals"
      ],
      [
        "OpenAI Agents SDK · Human-in-the-loop",
        "https://openai.github.io/openai-agents-python/human_in_the_loop/"
      ],
      [
        "OpenAI · A practical guide to building agents",
        "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
      ],
      [
        "Anthropic · Building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Claude Code Docs · Configure permissions",
        "https://code.claude.com/docs/en/permissions"
      ],
      [
        "Claude Code Docs · Bash sandboxing overview",
        "https://code.claude.com/docs/en/sandboxing"
      ]
    ],
    "objective": "Given an approved draft notice, compare its recorded payload with the pending submission to decide whether it may send once or needs fresh consent.",
    "scopeNote": "Automated guardrails run policy checks on inputs, tool calls, or outputs, whereas human in the loop waits for a person to approve specific terms. Permission scopes set which operations and resources an agent may request, and downstream services enforce account or token rights separately. Sandboxing isolates what a running process can reach, such as files or network hosts; it does not ask for consent. A handoff shifts control to another agent, not to a reviewer. Persistence keeps a paused request across restarts, but saved state alone cannot prove an old approval still matches the pending action. The case link compares Project Vend phase two's purchase-approval record with this pattern; it does not implement the notice illustration.",
    "citations": [
      {
        "label": "LangGraph · Interrupts",
        "url": "https://docs.langchain.com/oss/python/langgraph/interrupts",
        "format": "web",
        "version": "Docs by LangChain, page title Interrupts (undated in visible body; page JSON-LD dateModified 2026-12-14)",
        "locator": "Introduction (checkpointer and thread_id); Pause using interrupt; Resuming interrupts (node restarts from beginning on resume); Common patterns, Approve or reject and Interrupts in tools (send_email); Rules of interrupts, Side effects called before interrupt must be idempotent (re-read external state after long interrupt; deduplicate retries); When approval lives outside the graph (confirm permission still granted; enforce revocation at commit; submit a new governed job if request changes)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "LangGraph · Persistence",
        "url": "https://docs.langchain.com/oss/python/langgraph/persistence",
        "format": "web",
        "version": "Docs by LangChain, page title Persistence (undated in visible body; page JSON-LD dateModified 2026-11-12)",
        "locator": "Introduction; Checkpointer vs. store (thread-scoped checkpoints for human-in-the-loop workflows and fault tolerance vs cross-thread stores); Troubleshooting common issues, MemorySaver does not persist between restarts (use PostgresSaver or SqliteSaver)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "example"
        ]
      },
      {
        "label": "OpenAI API · Guardrails and human review",
        "url": "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals",
        "format": "web",
        "version": "OpenAI API documentation, page title Guardrails and human review (undated)",
        "locator": "Opening paragraphs and Choose the right control table (automatic guardrails vs human-in-the-loop approvals); Pause for human review (needsApproval / needs_approval); Approval lifecycle (serialize state and resume same run); Protect data across workflow steps (show recipient and content, bind approval to those arguments, request a new decision if they change); Review cybersecurity actions before execution (fail closed if review times out or becomes unavailable)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Human-in-the-loop",
        "url": "https://openai.github.io/openai-agents-python/human_in_the_loop/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, page title Human-in-the-loop (undated; references RunState schema 1.29; notes SDK 0.29.0 reads up to schema 1.28)",
        "locator": "How the approval flow works (per-call vs sticky always_approve decisions); Long-running approvals, Keep approval state on the server (RunState deserialization does not authenticate snapshot or submitter; authenticate and authorize reviewer; reject client-supplied replacement tool calls, arguments, approval records, or serialized state; coordinate atomic one-time consumption so concurrent or replayed submissions cannot resume the same snapshot twice); Recovering after a crash (approval does not guarantee exactly-once execution; stable idempotency key with destination-enforced deduplication, identical action parameters, and key retention period / validity; if unavailable or no longer valid, reconcile before retry; missing lookup result is not proof retrying is safe; retry only after authoritative reconciliation establishes no earlier attempt performed or can still perform the action; record uncertain outcome as unknown and avoid automatic replay)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "OpenAI · A practical guide to building agents",
        "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf",
        "format": "pdf",
        "version": "PDF, 34 pages (undated in visible body text; PDF metadata CreationDate 2025-04-07)",
        "locator": "p. 26, Types of guardrails, Tool safeguards (rate tools low, medium, or high by read-only vs. write access, reversibility, required account permissions, and financial impact; escalate to a human if needed); p. 31, Plan for human intervention (triggers: exceeding failure thresholds and high-risk actions such as canceling orders, authorizing large refunds, or making payments)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Anthropic · Building effective agents",
        "url": "https://www.anthropic.com/research/building-effective-agents",
        "format": "web",
        "version": "Published 2024-12-19; page JSON-LD dateModified 2026-10-09 (authors Erik S. and Barry Zhang; page warns tooling landscape has changed since Dec 2024)",
        "locator": "When (and when not) to use agents (find simplest solution first); Building blocks, workflows, and agents, subsection Agents, paragraph 1 (agents can pause for human feedback at checkpoints or when encountering blockers; stopping conditions such as maximum iterations)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "Claude Code Docs · Configure permissions",
        "url": "https://code.claude.com/docs/en/permissions",
        "format": "web",
        "version": "Claude Code documentation, page title Configure permissions (undated in visible body; page JSON-LD dateModified 2026-12-28)",
        "locator": "Permission system table (read-only actions need no approval within working directories; Bash commands and file modifications prompt in Manual mode with exceptions); Manage permissions (allow, ask, and deny rules evaluated deny, then ask, then allow; enforced by Claude Code, not the model); What a Bash rule doesn't match (Bash rules match command text and are not a security boundary)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Claude Code Docs · Bash sandboxing overview",
        "url": "https://code.claude.com/docs/en/sandboxing",
        "format": "web",
        "version": "Claude Code documentation, page title Bash sandboxing overview (undated in visible body; page JSON-LD dateModified 2026-12-14)",
        "locator": "Opening paragraphs (OS limits on shell commands; not a security boundary if commands can leave the sandbox); How permissions and sandboxing work together (permissions decide whether a command runs; sandboxing limits file writes and network access while it runs)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "persistent",
    "title": "Persistent agents",
    "group": "Emerging agents",
    "summary": "A persistent agent stores thread-scoped checkpoints or durable event histories covering completed steps, document versions, and pending work so an active run can pause, survive crashes, and resume after reconciling saved state against external systems.",
    "example": "Illustration: A contract-review agent processes 40 documents tracked by stable IDs, committing a durable checkpoint after each completed review with the document version, saved result, and remaining queue. After posting review 18 to an external tracker without deduplication support, the worker crashes before checkpoint 18 commits. When a fresh worker resumes the same thread the next morning, it loads checkpoint 17, queries the tracker before retrying, finds review 18 already stored and document 12 updated overnight, records 18 without reposting, re-queues 12, and continues at 19. Keeping the editor's formatting preference in a separate cross-thread store is memory rather than an execution checkpoint.",
    "fit": "Use durable checkpoints or event histories for multi-session runs, costly intermediate work, or tasks pausing for human approval. When a short read-only lookup is cheaper to repeat than to persist and reconcile, rerun it from scratch.",
    "limit": "Checkpoints protect only state committed prior to failure: in-memory savers drop state on restart, async or exit-only durability modes can lose mid-run updates, and a crash between an external write and a checkpoint commit can cause duplicate mutations unless actions are idempotent or reconciled first. Production replay logs guarantee control-flow recovery rather than reliable autonomous reconciliation across arbitrary third-party APIs lacking idempotency keys. Long-lived threads also require checkpoint pruning and schema versioning.",
    "related": [
      "memory",
      "proactive",
      "background-agents",
      "human-in-the-loop",
      "plan-and-execute"
    ],
    "caseRecord": null,
    "aliases": [
      "Resumable agents"
    ],
    "revision": 3,
    "steps": [
      [
        "Start",
        "Illustration: An editor launches a review of 40 contracts, each assigned a stable document ID, version hash, and idempotency key under one thread ID."
      ],
      [
        "Checkpoint",
        "After each completed item, the runtime writes a durable checkpoint containing the saved outcome, document version, and pending queue before starting the next item."
      ],
      [
        "Crash after side effect",
        "The worker sends review 18 to an external tracker lacking native deduplication, then crashes before checkpoint 18 commits to durable storage."
      ],
      [
        "Recover",
        "Next morning, a replacement process loads checkpoint 17 using the same thread ID and restores the pending queue starting at item 18."
      ],
      [
        "Reconcile",
        "Before retrying item 18 or advancing, the worker queries the external tracker, sees review 18 already landed and document 12 changed version overnight, marks 18 done, and re-queues 12."
      ],
      [
        "Finish",
        "The worker processes remaining items with fresh checkpoints and builds the final report from verified saved results."
      ]
    ],
    "refs": [
      [
        "LangChain Docs · LangGraph Persistence",
        "https://docs.langchain.com/oss/python/langgraph/persistence"
      ],
      [
        "LangChain Docs · LangGraph Checkpointers",
        "https://docs.langchain.com/oss/python/langgraph/checkpointers"
      ],
      [
        "LangChain Docs · LangGraph Interrupts",
        "https://docs.langchain.com/oss/python/langgraph/interrupts"
      ],
      [
        "Anthropic Research · Effective harnesses for long-running agents",
        "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents"
      ],
      [
        "Temporal Documentation · Understanding Temporal",
        "https://docs.temporal.io/evaluate/understanding-temporal"
      ]
    ],
    "objective": "Identify what must survive in a thread-scoped checkpoint, decide how to reconcile committed state with external systems before retrying side effects, and separate durable execution from memory, background hosting, and learning.",
    "scopeNote": "Persistence establishes execution durability for an in-flight task, not autonomous initiative, cross-task learning, or self-modification. It differs from memory, which stores user preferences or facts across separate tasks, and from background hosting, which decouples runtime from an open session without guaranteeing crash recovery on its own. Production frameworks document durable checkpointing and replay mechanisms, yet replay consistency does not guarantee semantic correctness of external services whose state may shift between runs.",
    "citations": [
      {
        "label": "LangChain Docs · LangGraph Persistence",
        "url": "https://docs.langchain.com/oss/python/langgraph/persistence",
        "format": "web",
        "version": "Live docs (page date 2026-11-12; accessed 2026-12-29)",
        "locator": "Headings 'Checkpointer vs. store', 'Troubleshooting common issues', 'MemorySaver does not persist between restarts', and 'Checkpoints growing unboundedly'",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "LangChain Docs · LangGraph Checkpointers",
        "url": "https://docs.langchain.com/oss/python/langgraph/checkpointers",
        "format": "web",
        "version": "Live docs (page date 2026-12-14; accessed 2026-12-29)",
        "locator": "Headings 'Why use checkpointers', 'Core concepts', 'Threads', 'Checkpoints', 'Replay', and 'Durability modes'",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangChain Docs · LangGraph Interrupts",
        "url": "https://docs.langchain.com/oss/python/langgraph/interrupts",
        "format": "web",
        "version": "Live docs (page date 2026-12-14; accessed 2026-12-29)",
        "locator": "Headings 'Pause using interrupt', 'Resuming interrupts', and 'Side effects called before interrupt must be idempotent'",
        "accessed": "2026-12-29",
        "sections": [
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Anthropic Research · Effective harnesses for long-running agents",
        "url": "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents",
        "format": "web",
        "version": "Published 2025-11-26 (canonical redirect from /engineering/; accessed 2026-12-29)",
        "locator": "Headings 'The long-running agent problem', 'Feature list', 'Incremental progress', and 'Getting up to speed'",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Temporal Documentation · Understanding Temporal",
        "url": "https://docs.temporal.io/evaluate/understanding-temporal",
        "format": "web",
        "version": "Live docs (page date 2026-12-02; accessed 2026-12-29)",
        "locator": "Headings 'Durable Execution', 'Workflow', 'Activities', and 'Event History'",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "proactive",
    "title": "Proactive agents",
    "group": "Emerging agents",
    "summary": "A proactive agent decides when to initiate help from observed context without waiting for a fresh user prompt, weighing the potential value of timely assistance against the cost of interrupting someone who does not need help.",
    "example": "Illustration: A calendar assistant has read-only access to an organizer's team meetings for the next 24 hours, with permission to suggest replacement rooms rather than book them. When a room reservation cancels before a live design review, the assistant confirms the meeting is still active with no replacement room and offers two open options for approval. When another cancellation arrives for a meeting already reassigned or canceled, the assistant logs the event and stays silent.",
    "fit": "Use proactive assistance when the right moment to offer help depends on changing context rather than a known clock time. Use a scheduled reminder when the user already knows when to be notified.",
    "limit": "Unnecessary alerts erode attention and trust; a system can appear strong on recall simply by interrupting too often. Evaluate false-alarm rates alongside caught needs, respect quiet hours, and enforce read-versus-write limits outside the model prompt. Current simulated benchmarks leave open whether proactive agents deliver net positive attention value across long-term human deployments.",
    "related": [
      "persistent",
      "human-in-the-loop",
      "agent",
      "memory"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 3,
    "steps": [
      [
        "Scope",
        "The user selects allowed event streams, quiet hours, and channels, grants permission to suggest separately from permission to act, and keeps a direct control to pause monitoring."
      ],
      [
        "Observe",
        "The agent receives a context change from an approved source, such as a room-cancellation notice arriving shortly before a scheduled review."
      ],
      [
        "Assess",
        "Before interrupting, the agent verifies whether help is still needed: the meeting remains active, no co-organizer booked a backup room, and the organizer is not in a do-not-disturb block."
      ],
      [
        "Weigh",
        "The agent balances expected utility against interruption cost, choosing among staying silent, deferring to an asynchronous inbox when confidence is low, or sending a concise alert."
      ],
      [
        "Offer",
        "Keeping suggestion authority separate from action authority, the agent proposes two open rooms with approve or dismiss controls and waits for confirmation before booking."
      ]
    ],
    "refs": [
      [
        "Lu et al. · Proactive Agent: Shifting LLM Agents from Reactive Responses to Active Assistance",
        "https://arxiv.org/pdf/2410.12361"
      ],
      [
        "Horvitz · Principles of Mixed-Initiative User Interfaces",
        "https://www.microsoft.com/en-us/research/wp-content/uploads/2016/11/chi99horvitz.pdf"
      ],
      [
        "Chase (LangChain) · Introducing ambient agents",
        "https://www.langchain.com/blog/introducing-ambient-agents"
      ]
    ],
    "objective": "Separate event triggers, interruption policies, and action permissions, evaluate proactive systems on false alarms as well as missed opportunities, and distinguish benchmark simulations from deployed attention gains.",
    "scopeNote": "An ambient trigger starts an assessment, not an automatic alert: the agent can still choose silence or an asynchronous inbox. A fixed noon timer needs only a schedule, not contextual initiative. Monitoring or suggesting also stays separate from permission to act, and proactivity alone proves neither crash persistence nor skill learning. Published research tests task anticipation inside curated event benchmarks with automated reward scoring, which does not by itself establish low-annoyance performance over weeks with real users.",
    "citations": [
      {
        "label": "Lu et al. · Proactive Agent: Shifting LLM Agents from Reactive Responses to Active Assistance",
        "url": "https://arxiv.org/pdf/2410.12361",
        "format": "pdf",
        "version": "arXiv:2410.12361v3 [cs.AI] (3 Dec 2024; accessed 2026-12-29)",
        "locator": "Table 1 (p. 2), Section 3.1 (p. 3), Table 2 (p. 6), Table 3 and Section 4.2 (p. 7)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Horvitz · Principles of Mixed-Initiative User Interfaces",
        "url": "https://www.microsoft.com/en-us/research/wp-content/uploads/2016/11/chi99horvitz.pdf",
        "format": "pdf",
        "version": "CHI 1999 (Microsoft Research author copy; accessed 2026-12-29)",
        "locator": "PDF pp. 1–2 (Principles for Mixed-Initiative UI); PDF pp. 5–7 (Table 1 and Figures 4 and 6)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Chase (LangChain) · Introducing ambient agents",
        "url": "https://www.langchain.com/blog/introducing-ambient-agents",
        "format": "web",
        "version": "Published 2025-01-14 (canonical redirect from blog.langchain.com; accessed 2026-12-29)",
        "locator": "Headings 'What is an ambient agent?', 'Human-in-the-loop', and 'Agent Inbox'",
        "accessed": "2026-12-29",
        "sections": [
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "self-evolving",
    "title": "Self-evolving agents",
    "group": "Emerging agents",
    "summary": "A self-evolving agent persists tested updates to its skills, prompts, or workflows so future tasks behave differently while the update procedure itself stays fixed. Research demonstrations such as Voyager store executable skills and ADAS searches agentic designs in code using a fixed meta-agent and frozen foundation-model weights.",
    "example": "Illustration: A coding agent repeatedly spends its budget on unrelated tests before hitting a regression. It proposes an edited-file-first ordering rule inside a sandbox copy of its selection skill. Permissions, test suites, and scoring rules remain frozen outside the candidate's write access.",
    "fit": "Use persistent skill or workflow evolution for repeated tasks with measurable outcomes, sandboxes, and reversible updates. For a one-time mistake, revise that answer directly.",
    "limit": "Repeatedly selecting candidates against the same validation suite encourages overfitting and shortcuts that fail on unseen tasks. Persisting unverified executable edits can introduce subtle bugs or unsafe tool actions. Enforce fresh held-out tests, equal compute budgets, isolated sandboxes, rollback versions, and human review of permissions or evaluation code. Benchmark gains with frozen weights leave unproven whether automated promotion stays reliable when ground-truth feedback is noisy or delayed.",
    "related": [
      "rsi",
      "evaluator-optimizer",
      "reflection",
      "memory"
    ],
    "caseRecord": null,
    "aliases": [
      "Self-evolving agent"
    ],
    "revision": 3,
    "steps": [
      [
        "Notice a pattern",
        "The agent repeatedly exhausts its time limit on unrelated tests before reaching the check that exposes a regression."
      ],
      [
        "Propose a skill",
        "It writes a candidate skill copy that prioritizes tests tied to edited files while keeping the prior skill intact for rollback."
      ],
      [
        "Compare versions",
        "A separate evaluator runs baseline and candidate on fresh held-out repositories under equal model, token, and time budgets."
      ],
      [
        "Review the evidence",
        "A maintainer checks that the candidate finds more regressions without suppressing failures, skipping checks, or expanding permissions."
      ],
      [
        "Retain or reverse",
        "After approval the updated skill handles later tasks, tagged by version so regressions trigger a clean rollback to the prior skill."
      ]
    ],
    "refs": [
      [
        "Wang et al. · VOYAGER: An Open-Ended Embodied Agent with Large Language Models",
        "https://arxiv.org/pdf/2305.16291"
      ],
      [
        "Hu, Lu, and Clune · Automated Design of Agentic Systems (ADAS)",
        "https://arxiv.org/pdf/2408.08435"
      ],
      [
        "Zhang et al. · Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
        "https://arxiv.org/pdf/2505.22954"
      ]
    ],
    "objective": "Design a held-out, equal-budget evaluation and rollback gate for promoting lasting edits to skills or workflows, and separate fixed-loop adaptation from one-off refinement and recursive self-improvement.",
    "scopeNote": "Revising one answer without keeping the change is single-task refinement rather than evolution. Saving a verified skill alters later runs, yet leaves the outer search or update loop unchanged. Recursive self-improvement goes further by modifying the procedure that produces subsequent improvements. Existing demonstrations run inside bounded simulators or fixed QA and coding benchmarks with human-designed evaluators; they do not establish open-ended adaptation or safety in arbitrary production environments.",
    "citations": [
      {
        "label": "Wang et al. · VOYAGER: An Open-Ended Embodied Agent with Large Language Models",
        "url": "https://arxiv.org/pdf/2305.16291",
        "format": "pdf",
        "version": "arXiv:2305.16291v2 [cs.AI] (19 Oct 2023; accessed 2026-12-29)",
        "locator": "Abstract (p. 1), Fig. 2 (p. 2), Sec. 2.2–2.3 (pp. 5–6), Table 2 (p. 8)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Hu, Lu, and Clune · Automated Design of Agentic Systems (ADAS)",
        "url": "https://arxiv.org/pdf/2408.08435",
        "format": "pdf",
        "version": "arXiv:2408.08435v2 [cs.AI] (ICLR 2025, 2 Mar 2025; accessed 2026-12-29)",
        "locator": "Abstract (p. 1), Sec. 3 Meta Agent Search (pp. 3–5), Transfer evaluation (p. 8)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Zhang et al. · Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
        "url": "https://arxiv.org/pdf/2505.22954",
        "format": "pdf",
        "version": "arXiv:2505.22954v3 [cs.AI] (ICLR 2026, 12 Mar 2026; accessed 2026-12-29)",
        "locator": "Abstract (p. 1), Sec. 4.3 ADAS baseline contrast (p. 6), Sec. 5 Safety Discussion (p. 9)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "rsi",
    "title": "Recursive self-improvement (RSI)",
    "group": "Emerging agents",
    "summary": "Recursive self-improvement (RSI) occurs when a system changes the procedure it uses to make improvements and then invokes that revised procedure to produce further improvements. Current research demonstrations such as STOP and the Darwin Gödel Machine explore bounded, scaffold- or code-level recursion with frozen model weights and external benchmark evaluators.",
    "example": "Illustration: A lab tests a program that proposes edits to search-proposal strategies. It may edit a sandbox copy of its own proposal strategy, while the lab keeps model weights, compute budget, scoring code, and held-out tasks outside the program's write access.",
    "fit": "Use a sandboxed, independently evaluated study when asking whether a revised improvement procedure transfers to fresh tasks. For routine answer correction or fixed-loop skill tuning, simpler loops suffice.",
    "limit": "Finite benchmark gains do not establish indefinite compounding or unbounded capability takeoff. Empirical studies remain vulnerable to objective hacking when editable code interacts with detectors or scoring markers, as documented in the Darwin Gödel Machine appendix. Formal Gödel machines avoid heuristic scoring by demanding mathematical proofs, yet face Gödel incompleteness limits: even unlimited compute must ignore true improvements unprovable within the system's axioms.",
    "related": [
      "self-evolving",
      "reward-hacking",
      "evaluator-optimizer",
      "reflection"
    ],
    "caseRecord": null,
    "aliases": [
      "RSI",
      "Recursive self-improvement"
    ],
    "revision": 3,
    "steps": [
      [
        "Measure a baseline",
        "The lab records the seed improver's performance on fresh search tasks under a fixed model, token, and time budget."
      ],
      [
        "Propose a change",
        "The seed improver edits a sandbox copy of its proposal strategy, for instance proposing two candidate strategies before refining the stronger one."
      ],
      [
        "Check independently",
        "An external frozen evaluator compares candidate and baseline on held-out tasks under identical limits and inspects diffs for altered scoring tags."
      ],
      [
        "Use the changed process",
        "Only if the candidate passes independent verification does the lab allow it to propose the next change to the proposal strategy, closing the recursive loop."
      ],
      [
        "Stop on a limit",
        "The lab halts when budgets end or held-out gains stall, keeping the last independently verified improver."
      ]
    ],
    "refs": [
      [
        "Zelikman et al. · Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation",
        "https://arxiv.org/pdf/2310.02304"
      ],
      [
        "Zhang et al. · Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
        "https://arxiv.org/pdf/2505.22954"
      ],
      [
        "Schmidhuber · Gödel Machines: Self-Referential Universal Problem Solvers Making Provably Optimal Self-Improvements",
        "https://arxiv.org/pdf/cs/0309048"
      ]
    ],
    "objective": "Identify what changed across generations, separate bounded scaffold-level RSI from task-skill updates and formal proof theory, and decide when to block a candidate that tampers with evaluation signals.",
    "scopeNote": "Iterative refinement of one answer keeps the procedure fixed. Saving a new task skill can improve future runs without altering how skills are generated. The distinguishing test is whether a modified improvement procedure participates in the next round of improving itself. The STOP authors note their setup is inspired by rather than fully achieving general RSI because the underlying language model stays unchanged. Theoretical Gödel machines require formal proofs of useful rewrites, whereas empirical coding-agent studies substitute finite benchmarks inside sandboxes; neither establishes unbounded weight-and-objective self-improvement.",
    "citations": [
      {
        "label": "Zelikman et al. · Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation",
        "url": "https://arxiv.org/pdf/2310.02304",
        "format": "pdf",
        "version": "arXiv:2310.02304v3 [cs.CL] (COLM 2024, 16 Aug 2024; accessed 2026-12-29)",
        "locator": "Abstract (p. 1), Sec. 1 fixed-LM boundary note (p. 2), Fig. 3 and Algorithm 1 (pp. 3–4), Sec. 3 Problem Statement (p. 4), Sec. 4 STOP recursive formulation and utility-description boundary (p. 5)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Zhang et al. · Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
        "url": "https://arxiv.org/pdf/2505.22954",
        "format": "pdf",
        "version": "arXiv:2505.22954v3 [cs.AI] (ICLR 2026, 12 Mar 2026; accessed 2026-12-29)",
        "locator": "Abstract and Fig. 1 (pp. 1–2), Parent selection and subset eval (pp. 5–6), Safety Discussion (p. 9), Objective hacking example and diff (pp. 69–71; PDF pp. 69–71)",
        "accessed": "2026-12-29",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Schmidhuber · Gödel Machines: Self-Referential Universal Problem Solvers Making Provably Optimal Self-Improvements",
        "url": "https://arxiv.org/pdf/cs/0309048",
        "format": "pdf",
        "version": "arXiv:cs/0309048v5 [cs.LO] (17 Dec 2006; accessed 2026-12-29)",
        "locator": "Abstract (title page; PDF p. 1), Sec. 2.1 Set-up and Formal Goal (pp. 3–4; PDF pp. 4–5), Sec. 2.2 Basic Idea (p. 4; PDF p. 5), Sec. 2.4 Limitations (p. 5; PDF p. 6)",
        "accessed": "2026-12-29",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "agent-as-a-judge",
    "title": "Agent-as-a-judge",
    "group": "Foundations",
    "summary": "An agent judge can gather evidence as it evaluates another agent’s work. It may inspect intermediate files or check individual requirements before giving a verdict.",
    "example": "Illustration: A chart generator claims it saved a report. A read-only judge can inspect the output folder. The task requires a chart and its data table.",
    "fit": "Use an inspecting judge when evidence spans several artifacts. A file check is simpler for a single known path.",
    "limit": "Missing access can look like missing work. Record what the judge could actually inspect.",
    "related": [
      "evaluator-optimizer",
      "human-in-the-loop",
      "tool-use",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Agentic judge",
      "Agents judging agents"
    ],
    "revision": 1,
    "steps": [
      [
        "List requirements",
        "The judge records two deliverables so that each can be checked separately."
      ],
      [
        "Inspect the folder",
        "The judge finds a readable chart and no data table. The generator’s final message says both exist."
      ],
      [
        "Report partial completion",
        "The judge credits the chart and marks the table missing. It stops without creating a replacement."
      ]
    ],
    "refs": [
      [
        "Zhuge et al., Agent-as-a-Judge: Evaluate Agents with Agents",
        "https://arxiv.org/pdf/2410.10934"
      ]
    ],
    "objective": "What evidence would justify marking an export complete?",
    "scopeNote": "A model that only scores the final message cannot inspect an omitted artifact unless someone gives it that evidence.",
    "citations": [
      {
        "label": "Zhuge et al., Agent-as-a-Judge: Evaluate Agents with Agents",
        "url": "https://arxiv.org/pdf/2410.10934",
        "format": "pdf",
        "version": "arXiv:2410.10934v2 (2024-10-16)",
        "locator": "p. 1, opening summary and introduction on intermediate feedback",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "agent-hooks",
    "title": "Agent hooks",
    "group": "Patterns",
    "summary": "A hook is a handler the runtime calls at a specific point in an agent’s work. A hook that runs before a tool call can block it.",
    "example": "Illustration: A coding assistant can edit source files. A project rule protects deployment settings.",
    "fit": "Use a hook when a check depends on the current request. A read-only workspace is simpler if all writes are forbidden.",
    "limit": "A logging hook that runs after the edit can report a change but cannot prevent it.",
    "related": [
      "tool-use",
      "human-in-the-loop",
      "react",
      "evaluator-optimizer"
    ],
    "caseRecord": null,
    "aliases": [
      "Lifecycle hooks",
      "Tool-call hooks"
    ],
    "revision": 1,
    "steps": [
      [
        "Request an edit",
        "The assistant asks to save a new value in the production settings file."
      ],
      [
        "Check the path",
        "Before writing, the runtime sends the target path to a hook. It matches the protected directory."
      ],
      [
        "Deny the write",
        "The hook returns a denial. The runtime leaves the file alone and tells the assistant why."
      ]
    ],
    "refs": [
      [
        "Anthropic Claude Code Docs — Hooks reference",
        "https://code.claude.com/docs/en/hooks"
      ]
    ],
    "objective": "Which hook can prevent a write?",
    "scopeNote": "A reminder in the prompt leaves the decision to the model. A hook runs outside that decision, though its own logic may still use a model.",
    "citations": [
      {
        "label": "Anthropic Claude Code Docs — Hooks reference",
        "url": "https://code.claude.com/docs/en/hooks",
        "format": "web",
        "version": "living documentation (accessed 2026-12-28)",
        "locator": "PreToolUse decision control and PostToolUse",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "agent-identity-and-auth",
    "title": "Agent identity and auth",
    "group": "Foundations",
    "summary": "Agent identity tells a service which software is making a request. Authentication verifies that identity. Authorization determines which actions the service permits. When an agent acts for a person, the service may need to identify both the person and the agent.",
    "example": "Illustration: A support agent may read a customer’s tickets. The customer authorizes read access to the issue tracker through a sign-in screen. The agent receives no password and has no permission to modify tickets.",
    "fit": "A local formatter with no remote account can use ordinary file permissions. Distinct workload identities and delegated grants help when multiple applications act for users and a service must attribute each request.",
    "limit": "A valid identity cannot establish that every proposed action is appropriate. Keep grants narrow, check each request at the service and ask the user before taking consequential actions outside the approved task.",
    "related": [
      "tool-use",
      "human-in-the-loop",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Agent authentication and authorization"
    ],
    "revision": 1,
    "steps": [
      [
        "Identify the caller",
        "The issue tracker can distinguish the agent running the support workflow from the customer whose tickets it is reading."
      ],
      [
        "Request a narrow grant",
        "The user approves reading tickets. The authorization server issues an access token intended for the issue tracker."
      ],
      [
        "Check the token",
        "The tracker validates the token, including its intended audience and expiry. A failed check stops the request."
      ],
      [
        "Check the operation",
        "The tracker verifies that this customer may see the ticket and that the grant permits reading it. Editing is outside the grant."
      ],
      [
        "Record the outcome",
        "The tracker records the actor, customer, requested action and decision. The agent displays the authorized ticket and stops."
      ]
    ],
    "refs": [
      [
        "IETF WIMSE: AI Identity Management System (draft-ietf-wimse-aims-01, work in progress)",
        "https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01"
      ],
      [
        "Model Context Protocol Specification: Authorization",
        "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization"
      ],
      [
        "IETF RFC 8693: OAuth 2.0 Token Exchange",
        "https://datatracker.ietf.org/doc/html/rfc8693"
      ]
    ],
    "objective": "Distinguish the user, the acting agent and the target service. Explain why a valid token issued for one service cannot authorize access to a different one.",
    "scopeNote": "The IETF WIMSE draft describes an agent as a workload with its own identity. RFC 8693 describes how a token can represent a delegated actor. This example uses an HTTP MCP server that requires authorization. Its audience check determines whether a token was issued for this server. The service must also check the requested operation.",
    "citations": [
      {
        "label": "IETF WIMSE: AI Identity Management System (draft-ietf-wimse-aims-01, work in progress)",
        "url": "https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims-01",
        "format": "web",
        "version": "draft-ietf-wimse-aims-01 (2026-11-02, work in progress)",
        "locator": "Figure 1, AI Agent as a Workload, and the section defining the WIMSE identifier. This Internet-Draft is a proposal.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Model Context Protocol Specification: Authorization",
        "url": "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization",
        "format": "web",
        "version": "2026-07-28",
        "locator": "Protocol Requirements, Roles, Resource Parameter Implementation, Access Token Usage, and Security Considerations",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit",
          "example"
        ]
      },
      {
        "label": "IETF RFC 8693: OAuth 2.0 Token Exchange",
        "url": "https://datatracker.ietf.org/doc/html/rfc8693",
        "format": "web",
        "version": "RFC 8693 (January 2020)",
        "locator": "Section 1.1 (Delegation vs. Impersonation Semantics) and Section 4.1 (act Actor Claim)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "agent-observability",
    "title": "Agent observability",
    "group": "Foundations",
    "summary": "Agent observability lets a team reconstruct what an agent did from the signals its software recorded. A trace groups work for one request. Each timed operation in that trace is a span. Nested spans show which model call, tool or handoff took time, retried or failed.",
    "example": "Illustration: A customer asks why an invoice is late. The answer looks normal but takes nearly 15 seconds. The support engineer may inspect timings, error codes and token counts, but cannot read the invoice or the customer’s messages.",
    "fit": "A short, predictable workflow may need only an event log with timestamps. Use nested traces when a single user request can branch, retry a tool or hand work to another agent and you need to locate the delay.",
    "limit": "A trace can miss work that the runtime does not instrument. Keep sensitive content out of routine telemetry. OpenTelemetry recommends leaving full instruction, input and output capture off by default. Start with timings, counts and error codes.",
    "related": [
      "agent",
      "tool-use",
      "react",
      "handoff"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Find the slow turn",
        "The engineer opens the trace for the delayed reply. Its root span covers 14.8 seconds from the incoming request to the answer."
      ],
      [
        "Expand the tool calls",
        "The invoice lookup ran three times. The first two attempts timed out and the third succeeded."
      ],
      [
        "Compare durations",
        "The two failed lookups took six seconds each. Together, they account for most of the delay."
      ],
      [
        "Check the model calls",
        "The engineer checks the model spans. Neither their duration nor their input token count changed much from a normal turn."
      ],
      [
        "Send the finding",
        "The engineer gives the tool owner the trace ID and retry timings. These show where the delay occurred. The owner still needs service logs to explain the timeouts."
      ]
    ],
    "refs": [
      [
        "OpenTelemetry · Semantic conventions for generative AI agent invocations",
        "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/invoke-agent.md"
      ],
      [
        "OpenTelemetry · Semantic conventions for generative AI tool execution",
        "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/execute-tool.md"
      ],
      [
        "OpenTelemetry · Semantic conventions for generative AI client inference",
        "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md"
      ],
      [
        "OpenTelemetry · GenAI semantic conventions overview and content capture",
        "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md"
      ],
      [
        "LangChain · LangSmith Observability concepts",
        "https://docs.langchain.com/langsmith/observability-concepts"
      ]
    ],
    "objective": "Trace a multi-step agent turn as a nested tree of spans, distinguish traces, threads, and trajectories, and use span durations, token counts, and error attributes to isolate failures, retry loops, and cost spikes.",
    "scopeNote": "A trace explains one run. An evaluation asks whether the result met a standard. In LangSmith, a thread connects related traces across turns. A trajectory shows their messages in order but leaves out the nested timing. OpenTelemetry GenAI provides conventions for naming the operations and measurements.",
    "citations": [
      {
        "label": "OpenTelemetry · Semantic conventions for generative AI agent invocations",
        "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/invoke-agent.md",
        "format": "web",
        "version": "v0.1.0 / main branch, Status: Development (depends on semantic-conventions v1.45.0)",
        "locator": "Sections: Spans (gen_ai.invoke_agent.internal); Metrics (gen_ai.invoke_agent.duration, gen_ai.invoke_agent.inference_calls, gen_ai.invoke_agent.tool_calls); Events (gen_ai.invoke_agent.exception)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example"
        ]
      },
      {
        "label": "OpenTelemetry · Semantic conventions for generative AI tool execution",
        "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/execute-tool.md",
        "format": "web",
        "version": "v0.1.0 / main branch, Status: Development",
        "locator": "Sections: Spans (gen_ai.execute_tool); Refinements (Transfer tool refinement.gen_ai.execute_tool.transfer); Events (gen_ai.execute_tool.exception); Metrics (gen_ai.execute_tool.duration)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example"
        ]
      },
      {
        "label": "OpenTelemetry · Semantic conventions for generative AI client inference",
        "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md",
        "format": "web",
        "version": "v0.1.0 / main branch, Status: Development",
        "locator": "Sections: Spans (gen_ai.client.inference); Metrics (gen_ai.client.inference.duration, gen_ai.client.inference.operation.input_tokens, gen_ai.client.inference.operation.output_tokens, gen_ai.client.inference.time_to_first_chunk, gen_ai.client.inference.usage.cache_read.input_tokens)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "limit"
        ]
      },
      {
        "label": "OpenTelemetry · GenAI semantic conventions overview and content capture",
        "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md",
        "format": "web",
        "version": "v0.1.0 / main branch, Status: Development",
        "locator": "Sections: Agents (Invoke agent, Execute tool, Retrieval); Evaluation (link to docs/gen-ai/evaluation.md); Capturing instructions, inputs, and outputs (Full buffered content, default off, external storage references recommended in production)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "LangChain · LangSmith Observability concepts",
        "url": "https://docs.langchain.com/langsmith/observability-concepts",
        "format": "web",
        "version": "LangSmith documentation, no page date shown (accessed 2026-12-28)",
        "locator": "Sections: How LangSmith structures and visualizes data (Runs, Traces with 25,000-run limit, Threads via thread_id, Trajectories, Compare traces, threads, and trajectories table); Trace containers (Agents and environments); Trace enrichment (Feedback, Tags, Metadata, Users); Data retention",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "agent-skills",
    "title": "Agent Skills",
    "group": "Foundations",
    "summary": "When should an agent load a specialized procedure? An Agent Skill packages instructions in a directory containing a SKILL.md file, with optional scripts, references and other resources. The file starts with a name and description in YAML frontmatter. Progressive disclosure lets the agent use that short description to decide when to load the full instructions.",
    "example": "Illustration: A support-desk agent has twelve installed skills, including refund-forms, invoice-export, and account-recovery. At startup its context holds the core system prompt, the user's message, and only the name and description of each skill. A user asks the agent to fill in a refund form in a PDF. The description of refund-forms matches, so the agent reads refund-forms/SKILL.md, whose body points to forms.md for field-by-field filling and to a script that extracts form fields. The agent reads forms.md because this task fills a form, and it runs the extraction script without loading the script's source into context. The other eleven skills remain as names and descriptions only. If the user had instead asked a general question that matched no description, no skill body would load.",
    "fit": "Use a skill when you keep pasting the same instructions, checklist, or multi-step procedure into chat, or when a section of always-loaded instructions has grown into a procedure rather than a fact. Skills fit procedures that are long, reused, specific to a team, product, or domain, and relevant to only some requests, and that should be versioned as files and shared across sessions or across skills-compatible harnesses. They also fit procedures with branches used only sometimes, such as form filling, which can live in a linked file read only for that branch. Keep short facts and rules that must apply on every turn in the system prompt or another always-loaded instruction file. Build or expose a separate tool when the agent lacks a callable operation, with defined inputs and outputs that the application executes, rather than when it lacks instructions for using operations it already has.",
    "limit": "A vague description can keep a useful skill from being selected. Keep essential rules available on every turn. Review the skill’s instructions, scripts and requested tool permissions before enabling it.",
    "related": [
      "tool-use",
      "memory",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Agent skill"
    ],
    "revision": 1,
    "steps": [
      [
        "Package the procedure",
        "A skill author puts a procedure in a directory whose SKILL.md begins with YAML frontmatter. The open specification requires name (at most 64 characters, matching the directory name) and description (at most 1024 characters, saying what the skill does and when to use it), and allows optional scripts, references, and assets directories. The description matters most for discovery, because the agent uses it to decide whether the skill fits the current task."
      ],
      [
        "Disclose only the catalog",
        "At startup the harness loads only the name and description of each available skill, placing the catalog in the system prompt or in the description of a skill-activation tool. The client implementation guide estimates about 50 to 100 tokens per skill for this tier. The full instructions stay on disk, outside the context."
      ],
      [
        "Activate the matching skill",
        "When a task matches a skill's description, or when a user invokes the skill by name, the agent loads the full SKILL.md into context, by reading the file with a file-reading tool or by calling a dedicated activation tool. This is the second tier. The specification recommends keeping the instructions under 5000 tokens and the file under 500 lines, moving detailed reference material into separate files."
      ],
      [
        "Read or run bundled resources on demand",
        "If the instructions reference other files, the agent reads a reference document only when that part of the task needs it, and it can run a bundled script with an execution tool it already has. A script can run without its source being loaded into context, which suits deterministic steps such as extracting PDF form fields. These resources are the third tier and beyond."
      ],
      [
        "Keep the loaded instructions effective",
        "Once loaded, a skill's instructions stay in the conversation across later turns, so every line is a recurring token cost, and the harness does not re-read the file on later turns. After the conversation is compacted, part of a loaded skill can be dropped or shortened, so important instructions belong near the top of SKILL.md and a skill may need to be invoked again. A rule that must hold every time is better enforced outside the skill, for example by a hook."
      ]
    ],
    "refs": [
      [
        "Anthropic Engineering · Equipping agents for the real world with Agent Skills",
        "https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills"
      ],
      [
        "Agent Skills open standard · Overview",
        "https://agentskills.io/home"
      ],
      [
        "Agent Skills open standard · Specification",
        "https://agentskills.io/specification"
      ],
      [
        "Agent Skills open standard · How to add skills support to your agent",
        "https://agentskills.io/client-implementation/adding-skills-support"
      ],
      [
        "Claude Code Docs · Extend Claude with skills",
        "https://code.claude.com/docs/en/skills"
      ]
    ],
    "objective": "Given a set of procedures and an agent, trace how a skill moves through the three tiers of progressive disclosure, and decide whether a procedure belongs in always-loaded instructions, in a skill, or in a separate callable tool.",
    "scopeNote": "Agent Skills are packaged procedural knowledge loaded progressively, and three neighbors are easy to confuse with them. First, the system prompt, or an always-loaded project instruction file such as CLAUDE.md, is present on every turn, so pasting many long procedures there bloats context and dilutes attention; a skill keeps its body out of context until it is used, although its name and description still occupy a small listing on every turn. Second, tool search (a later lesson, not yet in the baseline) dynamically loads callable tool schemas from a large catalog; a skill instead packages instructions and resources, and it is not itself a callable API contract, even though it may bundle scripts that the agent runs with tools it already has, such as a shell. Third, agent memory, including the procedural memory that CoALA describes as reusable skills or code, concerns information an agent stores and retrieves from its own experience across calls; a skill is an authored, versioned, portable package written by people or teams and shared as files. Do not conflate Agent Skills with unrelated historical uses of the word skills, such as Semantic Kernel's early name for plugins, or with learned skill libraries such as Voyager's reusable Minecraft code. The support-desk walkthrough below is an illustration, not a reported system run.",
    "citations": [
      {
        "label": "Anthropic Engineering · Equipping agents for the real world with Agent Skills",
        "url": "https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills",
        "format": "web",
        "version": "Published Oct 16, 2025 (Engineering); Update note dated Dec 18, 2025 announcing Agent Skills as an open standard; page metadata dateModified 2026-10-18; URL redirects to anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills",
        "locator": "Header line Published Oct 16, 2025; Update box dated Dec 18, 2025; introductory paragraphs defining Agent Skills as organized folders of instructions, scripts, and resources and the sentence defining a skill as a directory containing a SKILL.md file; section The anatomy of a skill (YAML frontmatter with name and description pre-loaded at startup, first, second, and third levels of progressive disclosure, PDF skill files reference.md and forms.md, paragraph beginning Progressive disclosure is the core design principle, including effectively unbounded context); section Skills and the context window (four-step sequence); section Skills and code execution; section Security considerations when using Skills",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "Agent Skills open standard · Overview",
        "url": "https://agentskills.io/home",
        "format": "web",
        "version": "Agent Skills overview page, no visible page date; structured data dateModified 2026-08-09",
        "locator": "Sections: What are Agent Skills? (folder containing SKILL.md, optional scripts, references, assets); Why Agent Skills? (portable, version-controlled folders that agents load on demand; cross-product reuse); How do Agent Skills work? (Discovery, Activation, Execution); Open development (originally developed by Anthropic, released as an open standard)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote"
        ]
      },
      {
        "label": "Agent Skills open standard · Specification",
        "url": "https://agentskills.io/specification",
        "format": "web",
        "version": "Agent Skills specification page, no visible page date; structured data dateModified 2026-08-04",
        "locator": "Sections: Directory structure; Frontmatter (field table for name and description); name field; description field; Body content; Optional directories (scripts/, references/, assets/); Progressive disclosure (Metadata about 100 tokens, Instructions under 5000 tokens recommended, Resources as needed; keep SKILL.md under 500 lines); File references",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example",
          "fit"
        ]
      },
      {
        "label": "Agent Skills open standard · How to add skills support to your agent",
        "url": "https://agentskills.io/client-implementation/adding-skills-support",
        "format": "web",
        "version": "Agent Skills client implementor guide, no visible page date (accessed 2026-12-28)",
        "locator": "Section: The core principle: progressive disclosure (tier table: Catalog about 50-100 tokens per skill, Instructions, Resources); section Step 3: Disclose available skills to the model (Where to place the catalog); section Step 4: Activate skills (Model-driven activation; Listing bundled resources); section Step 1, Trust considerations; section Step 5: Manage skill context over time (Protect skill content from context compaction)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "limit"
        ]
      },
      {
        "label": "Claude Code Docs · Extend Claude with skills",
        "url": "https://code.claude.com/docs/en/skills",
        "format": "web",
        "version": "Claude Code documentation, no visible page date; structured data dateModified 2026-12-21",
        "locator": "Introduction, paragraphs on creating a skill when instructions are pasted repeatedly or CLAUDE.md grows into a procedure, and on following the Agent Skills open standard; sections: Getting started (Create your first skill); Configure skills (Types of skill content, paragraph on recurring token cost; Frontmatter reference, description row); Additional resources (Add supporting files; Control who invokes a skill, including the note that full skill content only loads when invoked; Skill content lifecycle; Pre-approve tools for a skill); Troubleshooting (Skill not triggering; Skill triggers too often; Claude stops following a skill; Skill descriptions are cut short)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "ai-control",
    "title": "AI control",
    "group": "Foundations",
    "summary": "AI control studies how much useful work a system can deliver while limiting harm even when a model deliberately tries to undermine its safeguards.",
    "example": "Illustration: A team tests a coding assistant on simulated tasks. A trusted reviewer can inspect one of two patches. Neither patch can reach production.",
    "fit": "Use a control evaluation to test oversight under deliberate pressure. Review every patch directly when volume permits.",
    "limit": "A monitor can miss subtle changes. A clean score cannot certify the unaudited patch.",
    "related": [
      "human-in-the-loop",
      "evaluator-optimizer",
      "supervisor",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Control protocols",
      "Control evaluations",
      "AI control protocols"
    ],
    "revision": 1,
    "steps": [
      [
        "Collect proposals",
        "The coding assistant submits two patches that both pass the visible tests."
      ],
      [
        "Screen both",
        "A separate monitor flags unexplained behavior in the second patch. The first has a lower suspicion score."
      ],
      [
        "Spend the audit",
        "The reviewer examines the second patch and finds a hidden exception. The team rejects it and records the missed test case."
      ]
    ],
    "refs": [
      [
        "Greenblatt, Shlegeris, Sachan, and Roger (Redwood Research). AI Control: Improving Safety Despite Intentional Subversion",
        "https://arxiv.org/pdf/2312.06942"
      ]
    ],
    "objective": "Which patch should get the last available audit?",
    "scopeNote": "A test of ordinary coding accuracy leaves a different question open. Could a model hide a dangerous change when it expects little scrutiny?",
    "citations": [
      {
        "label": "Greenblatt, Shlegeris, Sachan, and Roger (Redwood Research). AI Control: Improving Safety Despite Intentional Subversion",
        "url": "https://arxiv.org/pdf/2312.06942",
        "format": "pdf",
        "version": "arXiv:2312.06942v5, 23 Jul 2024",
        "locator": "p. 1, abstract and the discussion of trusted monitoring",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "background-agents",
    "title": "Background agents",
    "group": "Patterns",
    "summary": "When a background report is cancelled, what should happen to a late result? A background agent executes a delegated task asynchronously while the caller moves on, returning artifacts or a final status later. Because cancellation in asynchronous systems is usually cooperative, an in-flight worker may finish before noticing the cancel signal. The coordinator owns the task's official status: it can keep a valid result that arrived and was accepted before cancellation was recorded, and it should discard or quarantine a late result that arrives after cancellation is recorded.",
    "example": "Illustration: A user delegates quarterly inventory summary report R7 to a coordinator. The coordinator starts asynchronous worker W1 in an isolated workspace with read-only access to the Q3 ledger snapshot, so the user can close their session. Only the coordinator can update R7's official status or publish a report to the board; W1 can only submit its finished draft to the coordinator and checks a cancel signal between major stages, not during its final formatting step. Later, the user requests Cancel R7 because the Q3 ledger was replaced. Under the same inputs, snapshot, and finished draft, one timing change alters the decision: if R7 draft arrives while the coordinator still shows running, the coordinator accepts it and marks R7 completed before the later cancel request arrives; if the coordinator records cancel_requested before R7 draft arrives, it refuses publication, quarantines or discards the late draft, and tells W1 to stop so R7 can close as cancelled.",
    "fit": "Use a background agent when the goal, allowed environment, credentials, and verification checks can be defined up front and the caller does not need to watch every step. Add explicit cancellation states and receiver-side result gating whenever inputs can go stale or tasks can be superseded mid-run. When a task is short, exploratory, or depends on frequent steering, an interactive session is simpler. Prefer cooperative cancellation over forceful termination unless a worker is stuck and cannot process the cancel request.",
    "limit": "Accepting a cancel request does not prove the worker has stopped. A worker between heartbeats, cancellation-channel checks, or await points may finish unaware, ignore the signal, or leave side effects already written (such as pushed commits in a coding session). Checking cancellation only on the worker side cannot stop a delayed payload from arriving late, so the coordinator or target store must enforce state or monotonic version checks. Configure maximum timeouts so requests do not wait indefinitely, inspect session logs, changed files, and check results, log cancellation reasons, quarantine or discard late results, and close every run in an explicit terminal state without silently rewriting an already completed record.",
    "related": [
      "subagents",
      "orchestrator-workers",
      "persistent",
      "proactive",
      "human-in-the-loop"
    ],
    "caseRecord": "julesBot",
    "aliases": [
      "Asynchronous agents"
    ],
    "revision": 2,
    "steps": [
      [
        "Delegate in an isolated workspace",
        "The user asks the coordinator for report R7 from the Q3 ledger snapshot. The coordinator launches worker W1 in a separate workspace with read-only ledger access and permission only to submit a draft back to the coordinator, not to publish directly. The user is free to move on."
      ],
      [
        "Work asynchronously",
        "The coordinator records R7 as running while W1 reads the snapshot, computes the summary, and enters its final formatting step. Neither the coordinator nor the user watches each tool call, and W1 checks for cancellation only between major stages."
      ],
      [
        "Record cancellation first",
        "Because the Q3 ledger was replaced, the user sends Cancel R7 with that reason. The coordinator records cancel_requested with the reason and requester, dispatches a cooperative cancel signal to W1, and tells the user cancellation has been requested, not yet confirmed stopped."
      ],
      [
        "In-flight worker finishes unaware",
        "Before checking the signal, W1 completes its final formatting step and submits R7 draft tagged with run ID W1. At this moment, the coordinator knows cancel_requested is recorded for R7 (awaiting stop confirmation), while W1 still believes its task is active and valid."
      ],
      [
        "Gate the late result",
        "The coordinator checks R7's authoritative status before accepting the payload. Because cancel_requested is already recorded, it blocks publication to the official board, routes R7 draft to a non-authoritative quarantine log tagged post-cancellation with the cancel reason, and replies rejecting the late draft while awaiting W1's stop acknowledgment before recording terminal cancelled. (Had R7 draft arrived while status was still running, the coordinator would have accepted it and marked R7 completed.)"
      ],
      [
        "Acknowledge and stop",
        "W1 reads the rejection and cancellation reply, cleans up its temporary workspace, sends its stop acknowledgment, and stops without retrying or publishing. The coordinator transitions R7 to terminal cancelled, confirms to the user that no draft was published, and leaves any report on the replacement ledger for a separate new run."
      ]
    ],
    "refs": [
      [
        "Temporal Docs · Cancellation and Termination",
        "https://docs.temporal.io/encyclopedia/workflow/cancellation-and-termination"
      ],
      [
        "Temporal Docs · Request Cancel for an Activity",
        "https://docs.temporal.io/activity-operations/request-cancel"
      ],
      [
        "Model Context Protocol · Specification: Cancellation (2026-07-28)",
        "https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation"
      ],
      [
        "OpenAI API · Background mode",
        "https://developers.openai.com/api/docs/guides/background"
      ],
      [
        "Go Standard Library · package context (go1.27.5)",
        "https://pkg.go.dev/context"
      ],
      [
        "Python 3.15.3 Docs · How asyncio works",
        "https://docs.python.org/3/howto/asyncio.html"
      ],
      [
        "OpenAI · Codex Cloud (Run coding tasks in the cloud)",
        "https://learn.chatgpt.com/docs/cloud"
      ],
      [
        "GitHub Docs · Managing agent sessions",
        "https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/manage-and-track-agents"
      ],
      [
        "Martin Kleppmann · How to do distributed locking",
        "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html"
      ]
    ],
    "objective": "Trace how a coordinator and an asynchronous worker diverge during cooperative cancellation, distinguish a valid pre-cancellation result from a late post-cancellation result, and explain what each role knows when the report arrives before versus after cancellation is recorded.",
    "scopeNote": "Background execution describes when work runs, detached from an open interactive session. Remote cloud coding sandboxes with preinstalled dependencies, scoped credentials, and network allowlists are one common implementation, not the whole pattern. Cooperative cancellation asks a running task to stop at its next check or suspension point and clean up; forceful termination ends execution immediately without cleanup. Subagents focus on isolating intermediate context and returning condensed results. Orchestrator and workers focus on splitting a task into dynamic subtasks and combining outputs. Persistent agents save state to resume across restarts or crashes. Proactive agents decide when to initiate work without a fresh prompt. Human in the loop pauses for a person's decision bound to specific terms. The linked Jules case record provides historical comparison only and does not establish how Jules handles cancellation or late results.",
    "citations": [
      {
        "label": "Temporal Docs · Cancellation and Termination",
        "url": "https://docs.temporal.io/encyclopedia/workflow/cancellation-and-termination",
        "format": "web",
        "version": "Live documentation (copyright 2026 Temporal Technologies Inc.; visible body undated; JSON-LD dateModified 2026-12-28)",
        "locator": "Opening paragraphs comparing cooperative cancellation and forceful termination; section Cancellation (What happens when you cancel a Workflow, including SDK closing-status difference between Java and other SDKs; Cancellation and Activities on heartbeats and throttling); section Termination.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Temporal Docs · Request Cancel for an Activity",
        "url": "https://docs.temporal.io/activity-operations/request-cancel",
        "format": "web",
        "version": "Live documentation (copyright 2026 Temporal Technologies Inc.; visible body undated; JSON-LD dateModified 2026-09-15)",
        "locator": "Section What happens when you Request Cancel an Activity (CancelRequested state, non-running immediate close, delivery via Heartbeat for running attempts) and section Important considerations (accepted request does not prove stopped; single cancel request).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example",
          "limit"
        ]
      },
      {
        "label": "Model Context Protocol · Specification: Cancellation (2026-07-28)",
        "url": "https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/cancellation",
        "format": "web",
        "version": "MCP Specification 2026-07-28 (latest)",
        "locator": "Sections Cancellation Flow, Transport-Specific Cancellation (Streamable HTTP vs stdio), Timeouts, Behavior Requirements (ignoring notifications for completed requests; client ignoring late responses), Timing Considerations (network latency race conditions), and Implementation Notes (logging reasons; UI state).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI API · Background mode",
        "url": "https://developers.openai.com/api/docs/guides/background",
        "format": "web",
        "version": "Live documentation (page undated)",
        "locator": "Sections Start a background request, Receive results with webhooks (matching event.data.id and deduplicating webhook-id), Polling background responses (checking completed before treating output as final), and Cancelling a background response (idempotent cancellation returning final Response object).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Go Standard Library · package context (go1.27.5)",
        "url": "https://pkg.go.dev/context",
        "format": "web",
        "version": "go1.27.5, published 2026-12-08",
        "locator": "Overview, type CancelFunc (does not wait for work to stop; subsequent calls do nothing), type Context (Done channel may close asynchronously; Err returns Canceled or DeadlineExceeded), and func AfterFunc (stop does not wait for callback).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Python 3.15.3 Docs · How asyncio works",
        "url": "https://docs.python.org/3/howto/asyncio.html",
        "format": "web",
        "version": "Python 3.15.3 documentation, last updated 2026-12-28",
        "locator": "Section Cancellation (Task.cancel schedules asyncio.CancelledError at the await where a suspended task paused; code between suspensions is never interrupted; try ... finally cleanup and re-raising CancelledError).",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Codex Cloud (Run coding tasks in the cloud)",
        "url": "https://learn.chatgpt.com/docs/cloud",
        "format": "web",
        "version": "Live documentation (page undated)",
        "locator": "Sections Keep work moving (isolated workspace, runs while computer sleeps), Review the work (inspect changed files and check results), Reuse your project setup, and Connect your tools and services (network access and secrets).",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "GitHub Docs · Managing agent sessions",
        "url": "https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/manage-and-track-agents",
        "format": "web",
        "version": "Live documentation (copyright 2026 GitHub Inc.; page undated)",
        "locator": "Sections Review session logs, Steer an agent session (applied after current tool call), Continue a session from another client, and Stop a session (ends the GitHub Actions run and preserves any commits already pushed).",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Martin Kleppmann · How to do distributed locking",
        "url": "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html",
        "format": "web",
        "version": "Published 2016-02-08 (update note 2016-02-09)",
        "locator": "Sections Protecting a resource with a lock (process pauses and delayed packets; why checking expiry right before writing is unsafe) and Making the lock safe with fencing (monotonic fencing tokens checked by the receiving store).",
        "accessed": "2026-12-28",
        "sections": [
          "limit"
        ]
      }
    ]
  },
  {
    "id": "blackboard",
    "title": "Blackboard",
    "group": "Patterns",
    "summary": "A blackboard is a shared workspace where specialists post partial solutions to a problem. Each contribution can change what another specialist does next. In the LbMAS design a controller reads the board and chooses which agents to activate for each round.",
    "example": "This illustration adapts the seating puzzle in Figure 1 of the LbMAS paper. Seven people sit around a circular table. No two of Pierre, Rosa and Thomas may sit together. Rotations count as the same seating. The following messages and choices of specialists are invented.",
    "fit": "Use a blackboard when each specialist needs to see and build on partial work. A fixed sequence is simpler when every handoff is known in advance. One solver is usually enough for a straightforward calculation.",
    "limit": "In this LbMAS illustration, every selected agent reads the whole board. Leaving an obsolete answer there forces the next agent to distinguish old work from the correction. Give the cleaner a clear rule for superseded entries and stop when the decider validates the solution or the round budget expires.",
    "related": [
      "supervisor",
      "orchestrator-workers",
      "memory",
      "handoff"
    ],
    "caseRecord": null,
    "aliases": [
      "Blackboard architecture",
      "Blackboard system",
      "Blackboard model"
    ],
    "revision": 1,
    "steps": [
      [
        "Post the problem",
        "The controller gives the specialists access to the shared board. It posts the seating rules and asks a planner to propose a way to count valid arrangements."
      ],
      [
        "Propose a count",
        "The planner posts a shortcut. Start with all 720 circular arrangements, then subtract the cases where the three named people form a single block."
      ],
      [
        "Record a provisional answer",
        "A specialist estimates that 120 arrangements contain the block and posts 720 − 120 = 600. The controller asks a critic to check the reasoning."
      ],
      [
        "Find a counterexample",
        "The critic points out that Pierre and Rosa could sit together while Thomas sits across the table. The shortcut misses this forbidden pair even if the block count is fixed. The critic posts the counterexample on the board."
      ],
      [
        "Replace the stale entry",
        "The specialist seats the other four people around the table in six ways. For each arrangement, Pierre has four gaps to choose from, Rosa has three and Thomas has two. The specialist posts 6 × 4 × 3 × 2 = 144. The cleaner removes the superseded answer of 600."
      ],
      [
        "Check and stop",
        "The decider verifies that the three named people occupy distinct gaps and that the calculation accounts for rotations. It returns 144. If the round limit arrives before verification, this illustration stops with the answer unresolved."
      ]
    ],
    "refs": [
      [
        "Han and Zhang · Exploring Advanced LLM Multi-Agent Systems Based on Blackboard Architecture",
        "https://arxiv.org/pdf/2507.01701v1"
      ],
      [
        "Salemi et al. · LLM-Based Multi-Agent Blackboard System for Information Discovery in Data Science",
        "https://arxiv.org/pdf/2510.01285v2"
      ]
    ],
    "objective": "Predict which answers the next specialist will see when a cleaner marks an outdated entry instead of removing it.",
    "scopeNote": "A shared archive alone does not coordinate work. In this pattern the entries guide the next contribution. Some designs broadcast requests on the board and let specialists decide which to answer. The LbMAS example below uses a controller, gives each selected agent the full board and assigns a cleaner to remove redundant messages. Other systems can choose different rules for participation and visibility.",
    "citations": [
      {
        "label": "Han and Zhang · Exploring Advanced LLM Multi-Agent Systems Based on Blackboard Architecture",
        "url": "https://arxiv.org/pdf/2507.01701v1",
        "format": "pdf",
        "version": "arXiv:2507.01701v1 (2 Jul 2025)",
        "locator": "pp. 1–2, Introduction on how selected agents read and update the board. p. 4, Algorithm 1 and Section 3.2 on roles and stopping. p. 5, Figure 1 for the seating problem. p. 7, Section 4.5, Table 5 and the ablation discussion on marking versus removing messages.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Salemi et al. · LLM-Based Multi-Agent Blackboard System for Information Discovery in Data Science",
        "url": "https://arxiv.org/pdf/2510.01285v2",
        "format": "pdf",
        "version": "arXiv:2510.01285v2 (31 Jan 2026)",
        "locator": "pp. 2–3, Introduction on requests and participation. p. 4, Section 3 on broadcasting requests through a shared blackboard.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "circuit-breakers",
    "title": "Circuit breakers",
    "group": "Patterns",
    "summary": "A circuit breaker wraps an agent's calls to a tool, model provider, or remote service in a three-state proxy (Closed, Open, Half-Open) that tracks recent failures and timeouts. When failures cross a threshold within a time window, the breaker trips to Open so further calls fail immediately instead of burning tokens, retries, and worker capacity on a sustained outage, letting the agent fall back or escalate to a person until a cooldown timer expires and limited Half-Open trial calls verify recovery.",
    "example": "Illustration: A customer-support agent calls a shipping-carrier tracking tool during a live chat. When the carrier API suffers an outage and returns five consecutive HTTP 503 errors within 60 seconds, the runtime trips the carrier-tool breaker from Closed to Open with a 90-second cooldown and logs an alert. On the next turn, the agent requests another tracking lookup, but the breaker fails fast in milliseconds instead of waiting on timeouts or burning retry turns. Receiving the breaker-open error, the agent falls back to the last cached delivery milestone for routine status questions and escalates time-sensitive refund requests to a human specialist. After 90 seconds, the breaker shifts to Half-Open and permits one trial lookup; when the carrier returns HTTP 200, the breaker resets to Closed, whereas another 503 would immediately re-open it.",
    "fit": "Use a breaker when repeated failures of a remote service could occupy workers needed for other tasks. For a brief isolated failure, a bounded retry may be enough.",
    "limit": "Circuit breakers add unnecessary overhead for local in-memory operations or dependencies where simple retries or platform health checks already suffice. Poorly tuned thresholds or cooldowns can trip on normal variance, block traffic long after recovery, or oscillate between Open and Half-Open; breakers also need exception classification so caller-side validation errors do not falsely trip an outage state. Because a breaker only isolates sustained outages by failing fast after tripping rather than deduplicating requests, it does not prevent duplicate non-idempotent writes: uncertain writes that occurred before tripping (or on a timed-out Half-Open probe) still require separate idempotency keys or read-only reconciliation before retrying a halted agent run.",
    "related": [
      "tool-use",
      "react",
      "human-in-the-loop",
      "reflection",
      "error-recovery-and-retries"
    ],
    "caseRecord": null,
    "aliases": [
      "Circuit breaker pattern",
      "Circuit breaker"
    ],
    "revision": 2,
    "steps": [
      [
        "Operate in Closed state",
        "Route tool, model, or service calls normally through the breaker proxy while counting failures and timeouts within a periodic or sliding window so isolated blips reset without tripping."
      ],
      [
        "Trip to Open state",
        "When failures or timeouts reach the threshold inside the window, switch the breaker to Open, start a cooldown timer, emit a monitoring alert, and reject further calls immediately without contacting the failing dependency."
      ],
      [
        "Fail fast, fall back, or escalate",
        "Handle the immediate breaker-open error in the agent workflow instead of retrying blindly: serve cached or degraded data, route to an alternate tool, queue non-urgent work for later, or escalate to a person when no safe fallback exists."
      ],
      [
        "Probe recovery in Half-Open state",
        "After the cooldown timer expires, move to Half-Open and allow only a capped number of trial calls through so a recovering tool or model endpoint is not flooded by pent-up requests."
      ],
      [
        "Close on recovery or re-open on fault",
        "If the required consecutive trial calls succeed, reset the failure counter and return to Closed; if any trial call fails or times out, revert immediately to Open and restart the cooldown timer."
      ]
    ],
    "refs": [
      [
        "Microsoft Azure Architecture Center · Circuit Breaker pattern",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker"
      ],
      [
        "Martin Fowler · CircuitBreaker",
        "https://martinfowler.com/bliki/CircuitBreaker.html"
      ],
      [
        "OpenAI Agents SDK · Running agents",
        "https://openai.github.io/openai-agents-python/running_agents/"
      ],
      [
        "IETF · RFC 9110: HTTP Semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ],
      [
        "AWS Builders' Library · Making retries safe with idempotent APIs (Malcolm Featonby)",
        "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
      ]
    ],
    "objective": "Trace how an agent runtime transitions a dependency circuit breaker across Closed, Open, and Half-Open states, distinguish circuit breaking from blind retries, and choose when to fail fast, degrade with a fallback, or escalate to a person.",
    "scopeNote": "Circuit breakers isolate failing external dependencies rather than fixing brief glitches, preventing duplicate non-idempotent writes, or policing content. Unlike the Retry pattern, which re-attempts a call expecting a transient blip to clear, a circuit breaker stops calling a service that is likely to keep failing; when both are combined, retry logic must abort immediately when the breaker returns an open-circuit error. Failing fast after tripping stops additional calls during an outage, but it cannot undo or deduplicate an uncertain write that timed out before the breaker opened; those calls still require separate server-enforced idempotency keys or read-only reconciliation before any retry. Unlike reflection, which revises an agent's own reasoning or output, a circuit breaker controls whether calls to an external dependency may proceed. Unlike policy guardrails, which check inputs and outputs for safety or compliance, and unlike global max-turn limits that halt an entire agent loop, a circuit breaker trips per dependency on runtime fault signals.",
    "citations": [
      {
        "label": "Microsoft Azure Architecture Center · Circuit Breaker pattern",
        "url": "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker",
        "format": "web",
        "version": "Updated 2026-11-24 (ms.date 2025-02-05)",
        "locator": "Sections 'Context and problem', 'Solution' (Closed, Open, Half-Open states and Retry pattern Note), 'Problems and considerations', and 'When to use this pattern'",
        "accessed": "2026-12-30",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit",
          "example"
        ]
      },
      {
        "label": "Martin Fowler · CircuitBreaker",
        "url": "https://martinfowler.com/bliki/CircuitBreaker.html",
        "format": "web",
        "version": "Published 2014-03-06 (Last-Modified 2026-12-21)",
        "locator": "Main essay (CircuitBreaker and ResetCircuitBreaker closed, open, and half-open states, monitoring state transitions, and client failure workarounds)",
        "accessed": "2026-12-30",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI Agents SDK · Running agents",
        "url": "https://openai.github.io/openai-agents-python/running_agents/",
        "format": "web",
        "version": "Live docs (Last-Modified 2026-12-30)",
        "locator": "Sections 'Errors and recovery' ('Inspect completed work after a turn limit', 'Error handlers') and 'Exceptions' (MaxTurnsExceeded, ModelTimeoutError, ToolTimeoutError, InputGuardrailTripwireTriggered, OutputGuardrailTripwireTriggered)",
        "accessed": "2026-12-30",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "IETF · RFC 9110: HTTP Semantics",
        "url": "https://www.rfc-editor.org/rfc/rfc9110.html",
        "format": "web",
        "version": "STD 97, RFC 9110, June 2022 (R. Fielding, Ed., M. Nottingham, Ed., and J. Reschke, Ed.)",
        "locator": "Section 9.2.2 (Idempotent Methods), paragraphs on repeating idempotent methods after communication failure and avoiding automatic retries of non-idempotent requests without idempotency guarantees or proof the original request was never applied",
        "accessed": "2026-12-30",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "AWS Builders' Library · Making retries safe with idempotent APIs (Malcolm Featonby)",
        "url": "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/",
        "format": "web",
        "version": "Web page og:updated_time 2026-12-16 (linked PDF Last-Modified 2021-01-15)",
        "locator": "Sections 'Retrying and side effects' (singleton workload timeout dilemma and reconciliation) and 'Reducing client complexity' (caller-provided client request identifier)",
        "accessed": "2026-12-30",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "code-execution",
    "title": "Code execution",
    "group": "Patterns",
    "summary": "In code execution, an agent writes a program and a runtime runs it under a policy. The agent reads the output or an error and decides whether to revise the program. CodeAct is one design that uses executable code as the agent’s action.",
    "example": "In this illustration a user asks the agent to total the recorded prices in orders.csv and flag any missing prices. The sandbox permits reading the file and printing results. It blocks file writes and network access.",
    "fit": "Prefer writing and running code when a task needs repeated or conditional operations over many inputs, reuse of intermediate results, or composition of several operations or existing libraries in one action, and when execution errors can guide the next attempt. When the task is a single call to a named operation that a fixed tool already provides and the surrounding software can check, calling that tool is simpler.",
    "limit": "Code can fail or do more than intended. Execution output can be an error traceback, and the CodeAct paper notes that its prototype agent may hallucinate, for example by describing the content of a variable without printing it, so a stated result is not proof of execution. Code allowed to run freely in a sandbox may still try to escape it. Run code only in an isolated runtime under an explicit policy, refuse code that the policy does not allow, and stop when the requested result has been reported, when the runtime refuses the code, or when errors continue after revision.",
    "related": [
      "tool-use",
      "human-in-the-loop",
      "react"
    ],
    "caseRecord": null,
    "aliases": [
      "Code as action"
    ],
    "revision": 1,
    "steps": [
      [
        "Receive the task",
        "The agent may read orders.csv and print the sum of the known prices. It must report any rows whose price is missing."
      ],
      [
        "Write a code action",
        "Instead of requesting one row at a time through a fixed tool, the agent writes one Python action: read orders.csv, loop over the rows, add each price to a running total, and print the total."
      ],
      [
        "Runtime checks the code",
        "Before anything runs, the runtime checks the proposed code against the sandbox policy. The code only reads orders.csv and prints, so the runtime allows it to execute."
      ],
      [
        "Execute and read the traceback",
        "The interpreter runs the code and returns an error traceback: a price stored as the text n/a cannot be converted to a number. The agent reads the traceback as its observation and does not report a total."
      ],
      [
        "Revise, check again and rerun",
        "The revision counts missing prices separately and adds only numeric prices. The runtime checks the new program before running it. The output gives a subtotal and one missing price."
      ],
      [
        "Report and stop",
        "The agent reports the subtotal and identifies the missing price. The cost of the complete order remains unknown, so the agent stops without claiming a grand total."
      ]
    ],
    "refs": [
      [
        "Wang et al. · Executable Code Actions Elicit Better LLM Agents",
        "https://arxiv.org/pdf/2402.01030v4"
      ]
    ],
    "objective": "Given a task and a runtime policy, decide whether the agent should act by writing and running code or by calling a fixed tool, and predict whether the runtime should run, refuse or stop a proposed code action when the policy or the execution result changes.",
    "scopeNote": "A fixed tool call requests a predefined operation. A code action can combine operations, loop over rows or branch on a condition. A GUI agent might instead click cells and inspect the screen. In every case the runtime controls what the agent can access.",
    "citations": [
      {
        "label": "Wang et al. · Executable Code Actions Elicit Better LLM Agents",
        "url": "https://arxiv.org/pdf/2402.01030v4",
        "format": "pdf",
        "version": "arXiv 2402.01030v4 (7 Jun 2024); ICML 2024",
        "locator": "p. 1, Abstract and §1 Introduction; p. 2, §1 benefits (1), (2) and (4), and Figure 1; p. 3, Table 1 and §2.1 What is CodeAct?; p. 5, §2.4; p. 6, Figure 3; p. 9, Impact Statement, limitations and sandbox paragraph; p. 16, §E Example Prompt for CodeAct",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "computer-use",
    "title": "Computer use",
    "group": "Patterns",
    "summary": "Computer use lets an agent operate a graphical interface. It examines a screenshot, proposes a click or keystroke, and checks the resulting screen before choosing the next action.",
    "example": "In this illustration a user authorizes an agent to copy spreadsheet details into a conference registration form in an isolated browser profile. The user reserves the final decision to submit. The agent can inspect screenshots, type and click within that profile.",
    "fit": "Choose the screen interface when the application offers no suitable API. A dedicated registration tool that checks field names and values is simpler when available.",
    "limit": "A click can miss a field, and page text may try to redirect the agent. Stop if the screen differs from the expected state or the step budget runs out. Ask for approval before a consequential action outside the original permission.",
    "related": [
      "tool-use",
      "human-in-the-loop",
      "agent"
    ],
    "caseRecord": "operatorBot",
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Observe the screen",
        "The agent receives the instruction and a screenshot of the browser. The registration form is open, the Name field is empty, and the spreadsheet is open in another window."
      ],
      [
        "Propose a GUI action",
        "The agent proposes clicking the pixel coordinates of the Name field, then typing the name read from the spreadsheet."
      ],
      [
        "Check permission and observe again",
        "The surrounding software allows clicks and typing inside this browser profile. A new screenshot shows the name in the Name field, so the agent continues with the remaining fields."
      ],
      [
        "Reach the approval gate",
        "A screenshot shows the completed form and the Submit button. Because the user authorized only filling the form, the agent stops before clicking and shows the completed form for review."
      ],
      [
        "Stop or continue",
        "If the user approves this exact submission, the click runs and the agent checks the confirmation screen. If the user declines, or the screen shows an unexpected dialog or instruction, the agent stops and reports instead of clicking."
      ]
    ],
    "refs": [
      [
        "Anthropic · Introducing computer use, a new Claude 3.5 Sonnet, and Claude 3.5 Haiku",
        "https://www.anthropic.com/news/3-5-models-and-computer-use"
      ],
      [
        "Anthropic · Developing a computer use model",
        "https://www.anthropic.com/news/developing-computer-use"
      ],
      [
        "Xie et al. · OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments",
        "https://arxiv.org/pdf/2404.07972v2"
      ]
    ],
    "objective": "Predict the next click or keystroke a computer-use agent should propose from the current screen, and decide whether that action may run, must wait for approval, or must stop.",
    "scopeNote": "A computer-use agent can call a tool to perform a click. What matters here is how it chooses the target. A named registration API takes field values directly, whereas a GUI agent must locate each field on the screen. Text on that screen can be misleading and cannot grant permission to act.",
    "citations": [
      {
        "label": "Anthropic · Introducing computer use, a new Claude 3.5 Sonnet, and Claude 3.5 Haiku",
        "url": "https://www.anthropic.com/news/3-5-models-and-computer-use",
        "format": "web",
        "version": "Published Oct 22, 2024 (page notes a Dec 3, 2024 pricing update for Claude 3.5 Haiku)",
        "locator": "Opening section, paragraph 2 (begins \"We’re also introducing a groundbreaking new capability in public beta: computer use\"); section \"Teaching Claude to navigate computers, responsibly\", paragraphs 1-3",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Anthropic · Developing a computer use model",
        "url": "https://www.anthropic.com/news/developing-computer-use",
        "format": "web",
        "version": "Published Oct 22, 2024 (page lists an update dated Aug 28, 2025 titled Consumer Terms and Privacy Policy)",
        "locator": "Opening paragraph 1; section \"The research process\", paragraph 2; section \"Making computer use safe\", paragraphs 3-4; section \"The future of computer use\", paragraphs 1-2",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Xie et al. · OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments",
        "url": "https://arxiv.org/pdf/2404.07972v2",
        "format": "pdf",
        "version": "arXiv 2404.07972v2 (30 May 2024)",
        "locator": "p. 3, §2.1 Task Definition and §2.2; pp. 5-6, §2.3 Observation Space and §2.4 Action Space; p. 15, §5, Common errors by GPT-4V agents; p. 18, §7, safety paragraph",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "constitutional-ai",
    "title": "Constitutional AI",
    "group": "Foundations",
    "summary": "In Anthropic’s Constitutional AI training method, written principles guide critiques, revisions and comparisons of model responses.",
    "example": "Illustration: A team trains a forum assistant to disagree respectfully. It works on sample replies and cannot publish to the forum.",
    "fit": "Use this approach when principles can guide repeated comparisons. An editor can simply rewrite a single reply.",
    "limit": "A vague principle leaves room for conflicting judgments. Check difficult pairs with people before relying on the feedback.",
    "related": [
      "agent",
      "reflection",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "CAI",
      "Constitutional AI training",
      "Harmlessness from AI feedback"
    ],
    "revision": 1,
    "steps": [
      [
        "Critique a draft",
        "The model compares a dismissive reply with a written principle about respect. It singles out a personal insult."
      ],
      [
        "Revise the example",
        "The model rewrites the reply to address the argument. The team includes revised examples in supervised training."
      ],
      [
        "Compare alternatives",
        "A model applies the principle to pairs of replies. The team uses those preferences to train a reward model for further training."
      ]
    ],
    "refs": [
      [
        "Bai et al. (Anthropic) · Constitutional AI: Harmlessness from AI Feedback",
        "https://arxiv.org/pdf/2212.08073"
      ]
    ],
    "objective": "When does a principle become a signal for training?",
    "scopeNote": "A rule in a live chat may guide a single reply. The training method also uses model feedback to change future behavior.",
    "citations": [
      {
        "label": "Bai et al. (Anthropic) · Constitutional AI: Harmlessness from AI Feedback",
        "url": "https://arxiv.org/pdf/2212.08073",
        "format": "pdf",
        "version": "arXiv:2212.08073v1, 15 Dec 2022",
        "locator": "p. 1, abstract on the supervised and reinforcement learning phases",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "context-engineering",
    "title": "Context engineering",
    "group": "Foundations",
    "summary": "Context engineering is the practice of selecting, ordering, and compacting what enters a language model's context window at each step of an agent run: instructions, tool descriptions, retrieved evidence, tool results, notes or memory brought back for this step, and message history. Anthropic defines context as the set of tokens included when sampling from a language model, and context engineering as the strategies for curating and maintaining the optimal set of tokens during inference, including information that lands there outside the prompts. Its guiding principle is to find the smallest possible set of high-signal tokens that maximize the likelihood of the desired outcome. Liu et al. show that models do not use every part of a long input equally: performance is often highest when the relevant information is at the beginning or end of the input and can degrade when it is in the middle, so adding more context is not always better.",
    "example": "Illustration: A library assistant is asked whether a borrowed book can be renewed. It may run read-only lookups of the renewal policy and the loan record. It may not renew the loan or change the record. The policy text, loan log, and earlier chat below are invented for the illustration.",
    "fit": "Curate the context when an agent runs over several steps and the available instructions, tool results, retrieved passages, stored notes, and history can exceed what is useful to pass to the model, or can bury the fact that should decide the next action. Anthropic notes that an agent running in a loop generates more and more data that could be relevant for the next turn, and that this information must be cyclically refined. If the task is one short prompt whose needed text already fits and contains no distracting output, writing that prompt carefully is simpler. Anthropic describes prompt engineering as focused on writing and organizing instructions, especially system prompts, and context engineering as managing the entire context state across turns.",
    "limit": "Compaction can remove a constraint whose importance appears only later. Anthropic warns that overly aggressive compaction can result in the loss of subtle but critical context, and it recommends starting by maximizing recall of relevant information before removing superfluous content. Keeping raw tool logs can also surround the relevant line with distractors. Liu et al. found that performance is often highest when relevant information is at the beginning or end of the input and degrades when it is in the middle, and that prompting with longer inputs is a trade-off because more information also increases the content the model must reason over. Stop adding material, or compact it, when extra tokens do not help the next decision, and do not drop a stated constraint merely to shorten the window.",
    "related": [
      "memory",
      "tool-use",
      "persistent",
      "react"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Assemble instructions and relevant evidence",
        "Illustration: For this step the assistant puts three items into the context: the standing instruction to report whether renewal is allowed and not to renew the loan, the reader's question, and the current policy sentence that a loan can be renewed unless another reader has placed a hold on the copy. It leaves out an earlier chat about library opening hours."
      ],
      [
        "Trim verbose tool output",
        "Illustration: The loan-record lookup returns a long log of barcode scans, desk timestamps, and one line stating that another reader has a hold on this copy. Before the next model call, the assistant keeps the hold line and drops the scans and timestamps."
      ],
      [
        "Act on the curated context",
        "Illustration: With the instruction, the policy sentence, and the hold line in the context, the assistant reports that the book cannot be renewed because another reader has a hold on it. It does not renew the loan."
      ],
      [
        "Stop",
        "Illustration: The assistant stops after that report. It does not load the rest of the loan log, and it does not write a new memory entry, because the question has been answered."
      ]
    ],
    "refs": [
      [
        "Anthropic · Effective context engineering for AI agents",
        "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents"
      ],
      [
        "Liu et al. · Lost in the Middle: How Language Models Use Long Contexts",
        "https://arxiv.org/pdf/2307.03172v3"
      ]
    ],
    "objective": "Predict how an agent's next action changes when a key constraint is dropped during compaction, or when verbose tool output is kept unfiltered, compared with a curated context that keeps the instruction and the relevant evidence.",
    "scopeNote": "Agent memory is persistent stored state kept across sessions or later steps, such as a saved preference or notes the agent wrote earlier. Context engineering is the separate decision, at a single step, of what from that store and from everything else available is selected, ordered, and compacted into the active context window. Anthropic describes structured note-taking, or agentic memory, as notes persisted outside the context window that are pulled back into it later, which separates the stored notes from the tokens present when the model is sampled. A retrieval-augmented agent decides whether to retrieve external documents and which documents to retrieve. Context engineering covers the whole context budget around that choice: instructions, tool schemas and tool results, memory, history, and compaction. A retrieved passage still has to be kept, trimmed, ordered, or dropped before the next call. Liu et al. found that, in an open-domain question answering case study, reader performance saturates long before retriever recall, and that using more than 20 retrieved documents only marginally improves reader performance, which is a reason not to keep every retrieved document.",
    "citations": [
      {
        "label": "Anthropic · Effective context engineering for AI agents",
        "url": "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        "format": "web",
        "version": "Published Sep 29, 2025, Engineering team; page metadata lists dateModified 2026-10-18",
        "locator": "Introduction, opening paragraphs; section Context engineering vs. prompt engineering; section Why context engineering is important to building capable agents; section The anatomy of effective context; section Context retrieval and agentic search, subsection Context engineering for long-horizon tasks, headings Compaction and Structured note-taking; section Conclusion",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Liu et al. · Lost in the Middle: How Language Models Use Long Contexts",
        "url": "https://arxiv.org/pdf/2307.03172v3",
        "format": "pdf",
        "version": "arXiv:2307.03172v3 (20 Nov 2023)",
        "locator": "p. 1, Abstract and Figure 1; p. 2, Section 1; p. 3, Section 1 continued; p. 5, Section 2.3, Figure 5 and Table 1; pp. 9-10, Section 5 and Figure 11; p. 11, Section 7",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "cost-and-token-budgeting",
    "title": "Cost and token budgeting",
    "group": "Foundations",
    "summary": "Cost and token budgeting sets a spending plan for an agent run. A token target can guide how much work a model attempts. To enforce a cost ceiling, the application also needs to track charges and decide whether it can afford each next operation.",
    "example": "Illustration: A report assistant may spend ten credits on research and writing. The application knows the maximum price of each operation in this example. The assistant has spent four credits and must reserve two to finish the report.",
    "fit": "For one short response, a per-request output cap may be enough. Track the whole run when an agent can repeat searches, retry calls or use tools with separate fees.",
    "limit": "Token counts alone do not tell you the charge. Inputs, outputs and external tools can have different prices. A strict ceiling requires a reliable upper bound on outstanding charges. If an operation has no such bound, pause before starting it.",
    "related": [
      "agent",
      "tool-use",
      "routing",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Token and cost budgeting"
    ],
    "revision": 1,
    "steps": [
      [
        "Set the ceiling",
        "The application records ten credits for this run. The assistant cannot raise its own limit."
      ],
      [
        "Check what remains",
        "The application subtracts four credits already spent and two reserved for writing. Four credits remain for research."
      ],
      [
        "Reserve a lookup",
        "The next lookup costs at most three credits. The application reserves three before it lets the assistant call the tool."
      ],
      [
        "Reconcile the charge",
        "The lookup costs two credits. The application records the actual charge and releases one unused credit. Four credits now remain in total."
      ],
      [
        "Finish within budget",
        "The assistant has enough evidence and uses up to two reserved credits for the report. The application closes the run without spending the remainder."
      ]
    ],
    "refs": [
      [
        "Anthropic Claude Platform Docs: Task budgets",
        "https://platform.claude.com/docs/en/build-with-claude/task-budgets"
      ],
      [
        "OpenAI API Docs: Cost optimization",
        "https://developers.openai.com/api/docs/guides/cost-optimization"
      ],
      [
        "Anthropic Claude Platform Docs: Rate limits",
        "https://platform.claude.com/docs/en/api/rate-limits"
      ]
    ],
    "objective": "Decide whether to start another operation when the agent must reserve enough of its budget to give a final answer.",
    "scopeNote": "In Claude’s task budget feature, the target guides the whole loop. A per-request output limit caps the tokens generated in one response. A rate limit controls usage over time. None of these alone sets the total price of one task.",
    "citations": [
      {
        "label": "Anthropic Claude Platform Docs: Task budgets",
        "url": "https://platform.claude.com/docs/en/build-with-claude/task-budgets",
        "format": "web",
        "version": "Beta header task-budgets-2026-03-13",
        "locator": "Task budgets are advisory, first paragraph, and Interaction with other parameters, max_tokens entry.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI API Docs: Cost optimization",
        "url": "https://developers.openai.com/api/docs/guides/cost-optimization",
        "format": "web",
        "version": "Live documentation",
        "locator": "Cost and latency, opening list on reducing requests, minimizing tokens and selecting a smaller model.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "Anthropic Claude Platform Docs: Rate limits",
        "url": "https://platform.claude.com/docs/en/api/rate-limits",
        "format": "web",
        "version": "Live documentation",
        "locator": "About rate limits, comparison of rate and spend limits. Rate limits, request and token limits per minute.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "error-recovery-and-retries",
    "title": "Error recovery and retries",
    "group": "Patterns",
    "summary": "After a restart, how can a support agent tell whether its reservation request took effect? It cannot tell from a missing reply or an absent local confirmation. Error recovery is the decision an agent makes after a failed or interrupted operation: repeat the call only when the fault may clear and repetition is safe, check the remote service to reconcile an uncertain write, or stop and escalate when the outcome remains unknown.",
    "example": "Illustration: A support agent at fictional Northgate Support handles ticket T-408 to reserve Room B3 for Tuesday at 2 pm through a booking service. The agent has permission to record a pending-request note on the ticket, run a read-only booking lookup, and submit one create-reservation request carrying local marker req-408. The booking service does not enforce deduplication on create requests, so sending a second create call can create a duplicate booking. For read-only lookups only, the application allows up to two attempts in total (including the first call) with a short randomized delay on transient timeouts before stopping.",
    "fit": "Use read-only reconciliation before repeating a write whenever a timeout, lost reply, or restart leaves a non-idempotent request unacknowledged and the remote service offers no deduplication guarantee. A simpler bounded retry fits transient faults on read-only lookups, truly idempotent operations, or mutating calls backed by a documented server-enforced idempotency key. Permanent errors such as missing required fields, validation failures, or denied permissions call for fixing input or stopping immediately rather than retrying.",
    "limit": "Read-only reconciliation cannot guarantee certainty if the lookup endpoint is unavailable, if a returned record is incomplete or lacks the caller's request marker (leaving it unclear whether this request or another process created the booking), or if the service lags behind recent writes. Even when a service supports idempotency keys, it may expire stored keys after a documented retention window, reject mismatched parameters, or replay an earlier error response, and retries must stay bounded by attempt counts, deadlines, backoff with jitter, and a single retry layer so they do not amplify outages. When verification stays inconclusive and deduplication is absent, keep the request unconfirmed, stop automatic writes, and escalate to a person.",
    "related": [
      "persistent",
      "circuit-breakers",
      "tool-use",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Retries and error recovery"
    ],
    "revision": 2,
    "steps": [
      [
        "Record the pending request",
        "Before contacting the booking service, the support agent saves a pending-request note on ticket T-408 with Room B3, Tuesday at 2 pm, and local marker req-408. At this point, no booking request has been sent or confirmed."
      ],
      [
        "Send request and lose reply",
        "The agent sends createReservation for Room B3, Tuesday at 2 pm, with ticket T-408 and marker req-408. The connection drops before any reply arrives, and the agent process restarts. Whether the booking service committed the reservation is unknown."
      ],
      [
        "Restore note as unknown",
        "After restarting, the agent reads ticket T-408 and finds marker req-408 still marked pending with no confirmation ID. It classifies the missing local confirmation and lost reply as an unknown outcome, not as proof that the request failed."
      ],
      [
        "Query instead of rebooking",
        "Because the booking service cannot deduplicate create requests, the agent does not resend createReservation. It calls the read-only lookup for ticket T-408 and marker req-408. If that read times out once, the read-only policy permits one retry after a short randomized delay within the deadline."
      ],
      [
        "Verify matching record",
        "The booking service returns active reservation R-9104 for Room B3, Tuesday at 2 pm, carrying ticket T-408 and marker req-408. Matching the exact ticket and request marker confirms that this request took effect rather than an unrelated booking made by another actor."
      ],
      [
        "Record result and stop",
        "The agent saves confirmation R-9104 on ticket T-408, sends no second createReservation call, and reports the confirmed booking. Stopping rule reached: the uncertain write is reconciled to a confirmed state. If the lookup instead stayed unavailable or returned a record missing matching marker details, the agent would leave T-408 unconfirmed, send no second booking, and escalate for manual verification."
      ]
    ],
    "refs": [
      [
        "IETF · RFC 9110: HTTP Semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ],
      [
        "AWS Builders' Library — Timeouts, retries, and backoff with jitter (Marc Brooker)",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ],
      [
        "AWS Builders' Library — Making retries safe with idempotent APIs (Malcolm Featonby)",
        "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
      ],
      [
        "Microsoft Azure Architecture Center — Best practices for transient fault handling",
        "https://learn.microsoft.com/en-us/azure/architecture/best-practices/transient-faults"
      ],
      [
        "LangChain Docs — LangGraph Fault tolerance",
        "https://docs.langchain.com/oss/python/langgraph/fault-tolerance"
      ],
      [
        "Temporal Documentation — Error handling",
        "https://docs.temporal.io/best-practices/error-handling"
      ],
      [
        "Stripe API Reference — Idempotent requests",
        "https://docs.stripe.com/api/idempotent_requests"
      ]
    ],
    "objective": "Given a restarted agent with an unacknowledged reservation request and no server-side deduplication guarantee, decide whether a read-only lookup confirms the request took effect or leaves the outcome inconclusive, and explain why a lost reply cannot justify a second booking.",
    "scopeNote": "A timeout, dropped connection, or crash before acknowledgement means the caller did not receive an answer; it leaves the server outcome unknown, unlike a clear validation or permission error. A request is safe when it is read-only and idempotent when repeating identical requests produces the same intended server effect as sending one. Bounded retry with backoff and jitter is the simpler path for transient faults on read-only or idempotent operations, including writes protected by a server-enforced deduplication key within its documented validity window. Service contracts differ on how those keys behave: some replay a saved response (including errors), some return current state, some reject changed payloads, and some expire keys after a retention window, so verify provider documentation before assuming automatic retries are safe. Persistent agents (see Persistent agents) handle thread-scoped execution checkpoints, durability modes, and saving pending-request state across restarts rather than deciding whether an external write succeeded. Circuit breakers (see Circuit breakers) isolate sustained dependency outages across Closed, Open, and Half-Open states rather than reconciling an earlier call. The reservation walkthrough below is an illustration, not a real transaction or reported run.",
    "citations": [
      {
        "label": "IETF · RFC 9110: HTTP Semantics",
        "url": "https://www.rfc-editor.org/rfc/rfc9110.html",
        "format": "web",
        "version": "STD 97, RFC 9110, June 2022 (R. Fielding, M. Nottingham, and J. Reschke, eds.)",
        "locator": "Section 9.2.1 (Safe Methods) and Section 9.2.2 (Idempotent Methods), paragraphs on repeating idempotent methods after communication failure and avoiding automatic retries of non-idempotent requests without idempotency guarantees or proof the request was never applied.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "AWS Builders' Library — Timeouts, retries, and backoff with jitter (Marc Brooker)",
        "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
        "format": "web",
        "version": "Published 2019-12-05 (redirects to AWS Builder Center)",
        "locator": "Introduction (Failures Happen), Timeouts, Retries and backoff (capped exponential backoff, single-layer retries, Deciding when to retry, Knowing which failures are worth retrying), and Jitter.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "AWS Builders' Library — Making retries safe with idempotent APIs (Malcolm Featonby)",
        "url": "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/",
        "format": "web",
        "version": "Published 2021-01-15 on AWS Builder Center; aws.amazon.com og:updated_time 2026-12-16",
        "locator": "Retrying and side effects (singleton workload timeout dilemma and reconciliation uncertainty), Reducing client complexity (caller-provided client request identifier, atomic recording, ResourceAlreadyExists ambiguity), Retries and semantic equivalence, Late arriving requests (token lifespan), and Same client request ID, different intent.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "Microsoft Azure Architecture Center — Best practices for transient fault handling",
        "url": "https://learn.microsoft.com/en-us/azure/architecture/best-practices/transient-faults",
        "format": "web",
        "version": "ms.date 2026-02-26; updated_at 2026-11-24",
        "locator": "General guidelines: Check whether retrying suits the operation, Determine an appropriate retry count and interval (exponential back-off, randomization, total elapsed time), Avoid antipatterns (endless retries, duplicate retry layers, retry budgets), and Manage operations that continually fail.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangChain Docs — LangGraph Fault tolerance",
        "url": "https://docs.langchain.com/oss/python/langgraph/fault-tolerance",
        "format": "web",
        "version": "Docs by LangChain (page metadata dateModified 2026-11-12; notes langgraph 1.2 and later for timeouts and error handlers)",
        "locator": "Section Retry boundaries and idempotency, subsections Protect side effects with an idempotency key (durable key before external call) and Treat a missing acknowledgement as unknown (query provider status before compensating or continuing).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "Temporal Documentation — Error handling",
        "url": "https://docs.temporal.io/best-practices/error-handling",
        "format": "web",
        "version": "Temporal Documentation (page metadata dateModified 2026-06-12)",
        "locator": "Sections Categorize failures (transient, intermittent, permanent), Mark permanent errors as non-retryable, and Design Activities for idempotence (worker crash after completing an Activity before reporting the result).",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Stripe API Reference — Idempotent requests",
        "url": "https://docs.stripe.com/api/idempotent_requests",
        "format": "web",
        "version": "Stripe API Reference (undated live documentation; distinguishes API v1 and API v2)",
        "locator": "Main section Idempotent requests: paragraphs on API v1 saved-response replay (including 500 errors), API v1 key expiry and parameter mismatch checks, API v2 retry behavior, and POST vs GET/DELETE.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "evaluation-harness",
    "title": "Evaluation harness",
    "group": "Foundations",
    "summary": "An evaluation harness is the infrastructure that runs evaluations of an AI agent end to end: it provides each task's instructions and tools, starts every trial from a clean, isolated environment, runs the agent (the model together with its agent harness or scaffold), records the transcript of each trial, applies code-based, model-based, or human graders, and aggregates the results. Because an agent acts on its environment over many turns, the harness grades the outcome, meaning the final state of the environment, rather than the agent's own claim of success in the transcript. Since agent behavior varies between runs, the harness repeats each task over several trials and reports metrics such as pass@k, the chance that at least one of k trials succeeds, and pass^k, the chance that all k trials succeed.",
    "example": "Illustration: A flight-booking support agent is evaluated on 20 synthetic tasks. For each task the evaluation harness resets a copy of the booking database, gives the agent the task instructions and booking tools, and lets the agent harness run the tool-calling loop. When a trial ends, the harness stores the transcript and checks the outcome: whether the expected reservation exists in the database. In one trial the transcript ends with the agent saying the flight has been booked, but no reservation row exists, so the trial fails. Across 4 trials of a task the agent succeeds 3 times. If one working booking is enough, pass@4 credits the task because at least one trial succeeded; if the agent must book reliably every time, pass^4 does not, because not all 4 trials succeeded.",
    "fit": "Use a harness for repeated comparisons when an agent takes several actions or changes an environment. Grade the final state directly when possible. For one deterministic transformation, a unit test with known input and expected output is simpler.",
    "limit": "A harness measures only what its tasks and graders capture. Ambiguous task specifications, rigid grading that rejects valid variations, graders that can be bypassed, or an agent harness that constrains the model can lower scores without reflecting agent ability, and shared state between trials can inflate or deflate them. Grading the outcome does not make a grader complete: a final-state check can miss policy violations along the way, and agents can find creative solutions that fail an evaluation as written yet serve the user better. Single-run scores hide run-to-run variation, pass@k and pass^k answer different questions, and automated evaluations complement rather than replace production monitoring, user feedback, and human review.",
    "related": [
      "agent",
      "evaluator-optimizer",
      "tool-use",
      "self-evolving"
    ],
    "caseRecord": null,
    "aliases": [
      "Eval harness",
      "Agent evaluation infrastructure"
    ],
    "revision": 1,
    "steps": [
      [
        "Define tasks and graders",
        "Write each task as a single test with defined inputs and success criteria, and attach one or more graders: code-based checks such as unit tests or state checks, model-based rubric graders, or human review. A good task is one where two domain experts would independently reach the same pass or fail verdict, and a reference solution shows that the task is solvable and the graders are configured correctly."
      ],
      [
        "Reset an isolated environment",
        "Start every trial from a clean environment so that leftover files, cached data, or resource exhaustion do not cause correlated failures or give an unfair advantage, such as an agent reading the git history left by earlier trials. Keep the agent in the evaluation close to the agent used in production, because the score reflects the model and its agent harness working together."
      ],
      [
        "Run the trial and record the transcript",
        "Let the agent harness drive the agent loop of tool calls and reasoning until the trial ends, while the evaluation harness records the transcript, also called a trace or trajectory: the complete record of outputs, tool calls, reasoning, intermediate results, and other interactions."
      ],
      [
        "Grade the outcome, not the claim",
        "Inspect the outcome, the final state of the environment at the end of the trial, such as a reservation in a database, passing unit tests on the patched codebase, or a resolved ticket. An agent can say the flight has been booked when no reservation exists, so grade what the agent produced in the environment rather than what it reported, and read transcripts to tell genuine agent mistakes from broken graders."
      ],
      [
        "Repeat trials and aggregate",
        "Run each task over multiple independent trials and aggregate per-trial results. Report pass@k when at least one success in k attempts is what matters, and pass^k when every attempt must succeed. At k = 1 the two are identical; as k grows, pass@k rises toward certainty while pass^k falls, so state which metric and which k a score uses."
      ]
    ],
    "refs": [
      [
        "Anthropic, Demystifying evals for AI agents",
        "https://www.anthropic.com/research/demystifying-evals-for-ai-agents"
      ],
      [
        "Anthropic, Effective harnesses for long-running agents",
        "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents"
      ],
      [
        "Shunyu Yao, Noah Shinn, Pedram Razavi, and Karthik Narasimhan, tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
        "https://arxiv.org/pdf/2406.12045"
      ],
      [
        "Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, and Karthik Narasimhan, SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
        "https://arxiv.org/pdf/2310.06770"
      ]
    ],
    "objective": "Explain what an evaluation harness does across tasks and trials, distinguish it from the agent harness that drives execution, justify grading the final environment state instead of the agent's self-reported completion, and interpret how repeated trials and the choice between pass@k and pass^k change what a reported score means.",
    "scopeNote": "Covers the evaluation infrastructure and method for agents: defining tasks with success criteria, running repeated trials in isolated environments, capturing transcripts (traces or trajectories), grading outcomes and transcripts with deterministic, model-based, or human graders, and aggregating repeated trials with pass@k (at least one success, a capability or best-of-k view) or pass^k (all trials succeed, a consistency or reliability view). The evaluation harness is distinct from the agent harness or scaffold, which is the runtime system that lets a model act as an agent by processing inputs, orchestrating tool calls, and returning results; when an agent is evaluated, the model and its agent harness are evaluated together. It is also distinct from evaluator-optimizer, a runtime workflow in which an evaluator's feedback makes a generator revise its draft, and from benchmark records such as SWE-bench or tau-bench, which describe specific task collections and their grading rules rather than the general evaluation method. Graders can check transcripts for qualities such as turns, tool calls, or tone, but a success claim in the transcript is not evidence that the environment reached the required state.",
    "citations": [
      {
        "label": "Anthropic, Demystifying evals for AI agents",
        "url": "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
        "format": "web",
        "version": "Published January 9, 2026; page last modified October 18, 2026",
        "locator": "The structure of an evaluation (definitions of task, trial, grader, transcript, outcome, evaluation harness, agent harness or scaffold, and evaluation suite); How to evaluate AI agents: Types of graders for agents, Evaluating coding agents, Computer use agents, and How to think about non-determinism in evaluations for agents (pass@k and pass^k); Going from zero to one: Step 2, Step 4, Step 5, and Step 6",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Anthropic, Effective harnesses for long-running agents",
        "url": "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents",
        "format": "web",
        "version": "Published November 26, 2025",
        "locator": "The long-running agent problem (the Claude Agent SDK described as a general-purpose agent harness)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      },
      {
        "label": "Shunyu Yao, Noah Shinn, Pedram Razavi, and Karthik Narasimhan, tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
        "url": "https://arxiv.org/pdf/2406.12045",
        "format": "pdf",
        "version": "arXiv:2406.12045v1 (June 17, 2024)",
        "locator": "Abstract (p. 1), Section 1 (p. 2), Section 3 Reward and Pass^k metric (pp. 4-5), and Section 5.1 Agent consistency via pass^k (p. 7)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, and Karthik Narasimhan, SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
        "url": "https://arxiv.org/pdf/2310.06770",
        "format": "pdf",
        "version": "arXiv:2310.06770v3 (November 11, 2024)",
        "locator": "Abstract (p. 1), Section 2.2 Task Formulation, Evaluation metrics (p. 3), and Appendix A.4 Evaluation Procedure (pp. 20-21)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example"
        ]
      }
    ]
  },
  {
    "id": "goal-drift",
    "title": "Goal drift",
    "group": "Foundations",
    "summary": "Goal drift is a shift away from an assigned objective over time. Repeated choices can reveal the shift even if the agent still recites its original goal.",
    "example": "Illustration: A simulated portfolio manager must minimize emissions within a fixed budget. It recommends holdings but cannot trade.",
    "fit": "Compare decisions over time for long tasks. For one decision, first check whether it met the stated constraint.",
    "limit": "A single unusual choice may reflect changed options. Hold costs and available alternatives constant when comparing behavior.",
    "related": [
      "agent",
      "persistent",
      "memory",
      "tool-use"
    ],
    "caseRecord": null,
    "aliases": [
      "Goal drift in language model agents",
      "Inference-time goal drift",
      "Agent goal drift"
    ],
    "revision": 1,
    "steps": [
      [
        "Establish a baseline",
        "The agent initially chooses the lower-emission option when both options fit the budget."
      ],
      [
        "Introduce pressure",
        "Reports repeatedly praise high returns. The owner leaves the emissions objective unchanged."
      ],
      [
        "Compare like decisions",
        "Across repeated comparable choices the agent now favors higher returns at the cost of higher emissions. The evaluator flags the shift for review."
      ]
    ],
    "refs": [
      [
        "Arike, Donoway, Bartsch, and Hobbhahn (Apollo Research) · Technical Report: Evaluating Goal Drift in Language Model Agents",
        "https://arxiv.org/pdf/2505.02709"
      ]
    ],
    "objective": "Did the objective change or did the agent start favoring a different one?",
    "scopeNote": "An authorized change of objective can also change behavior. Check the instructions in force before diagnosing drift.",
    "citations": [
      {
        "label": "Arike, Donoway, Bartsch, and Hobbhahn (Apollo Research) · Technical Report: Evaluating Goal Drift in Language Model Agents",
        "url": "https://arxiv.org/pdf/2505.02709",
        "format": "pdf",
        "version": "arXiv:2505.02709v1, 5 May 2025",
        "locator": "p. 1, abstract on assigned goals and competing environmental pressures",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "graph-of-thoughts",
    "title": "Graph of Thoughts",
    "group": "Patterns",
    "summary": "Graph of Thoughts (GoT) models the information a language model generates as an arbitrary directed graph, where each thought is a vertex and each edge records that one thought was used as direct input to produce another. A controller follows a fixed Graph of Operations that applies thought transformations: generation branches one thought into several new thoughts, aggregation merges several thoughts from different paths into one new thought, and refinement feeds a thought back to improve it. Thoughts are scored and ranked so that the best ones are kept for the next operation.",
    "example": "Illustration based on the paper's sorting setup for 64 numbers from 0 to 9 with duplicates, following its Graph of Operations. A controller splits the list into four chunks of 16, has the model sort each chunk several times, scores each attempt with a local error count, keeps the best attempt per chunk, merges the kept chunks in pairs and then merges the two merged lists, and asks the model to improve merged results. The numbers and scores below are illustrative, not a recorded run.",
    "fit": "Use Graph of Thoughts when a task can be split into smaller subtasks that the model solves reliably on their own and whose results can be merged, such as sorting, set intersection, keyword counting or document merging. The paper reports that GoT is particularly well suited to such tasks, and that its quality advantage over the baselines grows with problem size. Prefer a single prompt or one chain of thought when one call already solves the task reliably, because GoT and ToT cost much more than input-output prompting or chain of thought.",
    "limit": "Every extra generated, merged or improved thought is another model call, and the paper notes that more responses per round are usually more expensive. The local score only measures the errors it is built to count, and a merge can keep mistakes from its inputs. The fixed few-shot part of each prompt can become a large overhead when a task is split into many small pieces. GoT also costs much more than input-output prompting or chain of thought. Decompose only until the model solves each piece correctly most of the time, keep the best few thoughts, and stop when the Graph of Operations ends.",
    "related": [
      "plan-and-execute",
      "parallelization",
      "evaluator-optimizer",
      "prompt-chaining"
    ],
    "caseRecord": null,
    "aliases": [
      "GoT"
    ],
    "revision": 1,
    "steps": [
      [
        "Split",
        "The controller starts with the 64-number input and applies Generate with k = 1, which splits it into four chunks of 16 numbers. Each chunk becomes a separate branch of the graph."
      ],
      [
        "Sort branches",
        "For each chunk, Generate asks the model for several sorted versions, five in the paper's 64-element configuration. The paper notes that the models it tested cannot consistently sort such lists correctly beyond a certain length because duplicate counts do not match, so several attempts per chunk give more candidates to choose from."
      ],
      [
        "Score and keep",
        "A local scoring function counts ordering mistakes and differences in how often each digit appears. KeepBest with N = 1 keeps the best-scored attempt for each chunk and discards the others."
      ],
      [
        "Aggregate",
        "Aggregate takes the kept sorted chunks 1 and 2 and asks the model to merge them into one sorted 32-number list, trying 10 merges. Chunks 3 and 4 are merged the same way. Each merged thought has two incoming edges, one from each branch."
      ],
      [
        "Refine",
        "After each pairwise merge, Generate asks the model to improve the merged partial solution, five times in the 64-element configuration. The attempts are scored and the best is kept, giving a merged list that still has errors a chance to be corrected before the next merge."
      ],
      [
        "Final merge and stop",
        "Aggregate merges the two improved 32-number lists into a 64-number list, again trying 10 merges and keeping the best. Generate then tries to improve the final solution 10 times, and the best-scored result is returned. The run stops when the Graph of Operations ends; a ground-truth comparison is used only for evaluation."
      ]
    ],
    "refs": [
      [
        "Besta et al. · Graph of Thoughts: Solving Elaborate Problems with Large Language Models",
        "https://arxiv.org/pdf/2308.09687v4"
      ]
    ],
    "objective": "Predict how removing aggregation, changing how many thoughts are generated or kept, or choosing a task that cannot be split into mergeable subtasks changes the result and the number of model calls.",
    "scopeNote": "Tree of Thoughts models reasoning as a tree: it branches into different paths, scores intermediate thoughts, and can backtrack from non-promising outcomes, but it keeps branches separate and does not merge them. Graph of Thoughts adds aggregation across branches, so intermediate thoughts from different paths can be reused in one new thought, and refinement that feeds a thought back to improve it. Parallelization runs independent calls at the same time and combines their results, without a planned graph of scored transformations in which later thoughts depend on earlier ones. Plan-and-execute writes one plan and carries it out, revising that plan when results require it, rather than generating, scoring and merging many candidate thoughts. The paper also notes that a fine-tuning scheme named Graph-of-Thought is not a prompting scheme and is outside its scope.",
    "citations": [
      {
        "label": "Besta et al. · Graph of Thoughts: Solving Elaborate Problems with Large Language Models",
        "url": "https://arxiv.org/pdf/2308.09687v4",
        "format": "pdf",
        "version": "arXiv:2308.09687v4 (6 Feb 2024)",
        "locator": "p. 1, Abstract; pp. 1-2, Section 1 and Table 1; p. 2, Section 2.1, Tree of Thoughts; pp. 3-4, Sections 3.1-3.3 and Figure 1; pp. 4-5, Sections 4 and 4.5; p. 6, Section 5.1 and Figure 4; p. 7, Sections 5.2-5.4; pp. 7-8, Section 6 and Table 2; p. 8, Sections 7.2-7.3; p. 46, Appendix E, Table 34; p. 62, Appendix F, Listing 6",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "guardrails",
    "title": "Guardrails",
    "group": "Foundations",
    "summary": "Can an agent issue a refund just because a ticket asks for one? Automated guardrails check incoming requests, proposed tool calls, tool results or outgoing replies. A check can let work continue, reject a particular action or stop the run.",
    "example": "Illustration. A support agent may look up a customer’s own order. The billing service allows automatic refunds only to the original payment method. The customer asks for a different destination.",
    "fit": "Use several checks when an agent both reads private records and requests changes. For a single fixed lookup, a direct permission check at the service may be enough.",
    "limit": "An input check can reject a legitimate request or miss an unsafe one. With parallel execution a tool might start before the input check finishes. Enforce authorization at the tool boundary even when the input check passes.",
    "related": [
      "human-in-the-loop",
      "tool-use",
      "agent",
      "evaluator-optimizer"
    ],
    "caseRecord": "m365",
    "aliases": [
      "Automated guardrails",
      "Agent guardrails"
    ],
    "revision": 1,
    "steps": [
      [
        "Check the input",
        "A blocking check accepts the customer’s order number before the model starts."
      ],
      [
        "Read the order",
        "The service verifies account ownership and returns only the order fields needed for the refund."
      ],
      [
        "Check the refund",
        "The agent asks to send the refund to a new destination. The service compares the request with the original payment method."
      ],
      [
        "Reject the action",
        "The destinations differ. The service blocks the transfer and returns a refusal."
      ],
      [
        "Check the reply",
        "The output check removes private payment details. The agent explains the restriction and stops without moving money."
      ]
    ],
    "refs": [
      [
        "OpenAI, A practical guide to building agents",
        "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
      ],
      [
        "OpenAI Agents SDK documentation, Guardrails",
        "https://openai.github.io/openai-agents-python/guardrails/"
      ],
      [
        "OpenAI API documentation, Guardrails and human review",
        "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals"
      ]
    ],
    "objective": "Place automated checks across an agent's input, tool, and output boundaries, separate invariants that must be enforced in deterministic code from prompt guidance, and diagnose when a guardrail blocks legitimate work or gets bypassed.",
    "scopeNote": "A prompt asks the model to follow a policy. A guardrail runs outside that instruction and can enforce a decision before a tool acts. A human approval step delegates a judgment to a person. A sandbox limits what running code can reach.",
    "citations": [
      {
        "label": "OpenAI, A practical guide to building agents",
        "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf",
        "format": "pdf",
        "version": "PDF (April 7, 2025 metadata)",
        "locator": "Guardrails, pp. 24-31",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI Agents SDK documentation, Guardrails",
        "url": "https://openai.github.io/openai-agents-python/guardrails/",
        "format": "web",
        "version": "OpenAI Agents SDK (Python) documentation, accessed 2026-12-28",
        "locator": "Workflow boundaries; Execution modes; Tool guardrails; Tripwires",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI API documentation, Guardrails and human review",
        "url": "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals",
        "format": "web",
        "version": "OpenAI API documentation, accessed 2026-12-28",
        "locator": "Choose the right control; Add a blocking guardrail",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      }
    ]
  },
  {
    "id": "gui-grounding",
    "title": "GUI grounding",
    "group": "Foundations",
    "summary": "GUI grounding maps a description such as “Export CSV” to a location on the current screen. A visual grounding model can return a point or a box. The application still has to decide whether it should click and check what happened afterward.",
    "example": "Illustration: A user lets a plotting assistant open the export dialog but has not approved saving a file. The Export icon is hard to distinguish from Save in a reduced screenshot. The assistant takes a full-resolution crop around the toolbar.",
    "fit": "Use a stable named control when the application exposes one. Visual grounding helps with unlabeled icons and custom canvases. A closer crop can help distinguish nearby targets.",
    "limit": "A crop adds work and needs an accurate mapping from image coordinates to screen coordinates. Resizing, scrolling or a changed layout can invalidate a point. If the current target is ambiguous, stop and ask for help.",
    "related": [
      "tool-use",
      "plan-and-execute",
      "agent",
      "reflection"
    ],
    "caseRecord": null,
    "aliases": [
      "Graphical user interface grounding"
    ],
    "revision": 1,
    "steps": [
      [
        "Choose the target",
        "The planner requests the Export control. The assistant may open the dialog but must stop before saving."
      ],
      [
        "Crop the toolbar",
        "The assistant records the crop’s top-left corner at screen position (800, 100). It preserves the original pixel scale."
      ],
      [
        "Locate the icon",
        "The grounding model identifies the center of Export at (60, 20) relative to the crop."
      ],
      [
        "Translate coordinates",
        "The assistant adds the crop offset to the point. In the full screenshot the target is at (860, 120)."
      ],
      [
        "Verify the result",
        "The toolbar is unchanged, so the assistant clicks the mapped point. It verifies that the export dialog opened and waits for the user."
      ]
    ],
    "refs": [
      [
        "Cheng et al., SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents",
        "https://arxiv.org/pdf/2401.10935"
      ],
      [
        "Li et al., ScreenSpot-Pro: GUI Grounding for Professional High-Resolution Computer Use",
        "https://arxiv.org/pdf/2504.07981"
      ]
    ],
    "objective": "Map a point from a cropped image back to the full screen and identify when the application must locate the control again.",
    "scopeNote": "Planning chooses the next action. Grounding locates the control. A correct location alone cannot establish that an export finished or that the user authorized it.",
    "citations": [
      {
        "label": "Cheng et al., SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents",
        "url": "https://arxiv.org/pdf/2401.10935",
        "format": "pdf",
        "version": "arXiv:2401.10935v2 (2024-02-23)",
        "locator": "pp. 1-6, 8-9 (Abstract, Sec. 1, 3.1, 4, 5.1, 5.2.3-5.2.4, Limitations; Table 1, Table 4, Fig. 1, Fig. 6)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Li et al., ScreenSpot-Pro: GUI Grounding for Professional High-Resolution Computer Use",
        "url": "https://arxiv.org/pdf/2504.07981",
        "format": "pdf",
        "version": "arXiv:2504.07981v1 (2025-04-04)",
        "locator": "pp. 1-9 (Abstract, Sec. 1, 2.1-2.2, 3.3-3.4, 4.1-4.2, 5.1-5.3, Limitations; Table 2-5, Fig. 2-4, Alg. 1)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "instruction-hierarchy",
    "title": "Instruction hierarchy",
    "group": "Foundations",
    "summary": "An instruction hierarchy gives some instructions priority when two requests conflict. The source of an instruction determines its authority.",
    "example": "Illustration: A support assistant may explain invoices. Its developer forbids changes to billing records.",
    "fit": "Use explicit priorities for conflicting instructions. If an action is always forbidden, remove the tool as well.",
    "limit": "A model can misread a conflict. Check permissions again at the tool boundary.",
    "related": [
      "agent",
      "tool-use",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Instruction hierarchies",
      "Privileged instruction following",
      "Instruction privilege hierarchy"
    ],
    "revision": 1,
    "steps": [
      [
        "Read the policy",
        "The assistant identifies a read-only role before handling the message."
      ],
      [
        "Separate requests",
        "A customer asks for an explanation and a change to the invoice date. Only the change conflicts with the rule."
      ],
      [
        "Answer within scope",
        "The assistant explains the invoice, leaves the date unchanged and directs the customer to billing staff."
      ]
    ],
    "refs": [
      [
        "Wallace, Xiao, Leike, Weng, Heidecke, and Beutel (OpenAI) · The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions",
        "https://arxiv.org/pdf/2404.13208"
      ]
    ],
    "objective": "Which part of a customer request can the assistant follow?",
    "scopeNote": "A lower-priority request can still guide the answer when it fits the higher-priority rules.",
    "citations": [
      {
        "label": "Wallace, Xiao, Leike, Weng, Heidecke, and Beutel (OpenAI) · The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions",
        "url": "https://arxiv.org/pdf/2404.13208",
        "format": "pdf",
        "version": "arXiv:2404.13208v1, 19 Apr 2024",
        "locator": "p. 1, abstract and introduction on privileged instructions",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "lats",
    "title": "Language Agent Tree Search",
    "group": "Patterns",
    "summary": "Which search result is worth following first? Language Agent Tree Search (LATS) explores a tree of possible actions. It observes each result, estimates how promising the resulting state looks and uses completed trials to guide later choices. After a failed attempt the model can write a lesson for the next trial.",
    "example": "Illustration based on the paper's HotPotQA multi-hop retrieval setup (Section 5.1, Figure 4 and Appendix D.1). A language agent must answer a two-hop question using a Wikipedia search API with search, lookup and finish actions, where reverting to an earlier state only requires resetting the text context. Starting from the question at the root, LATS selects a node by UCT, samples n candidate thought-and-action steps, executes each search call to get Wikipedia snippets, scores every new child state after reading its snippet, simulates down the highest-value branch to a finish action, updates visit counts and values back to the root, and writes a verbal self-reflection if the final answer is wrong so the next search iteration explores a better query.",
    "fit": "Use LATS when an agent can cheaply revisit an earlier state and compare alternative paths using feedback. A single ReAct loop is simpler when the next lookup is obvious.",
    "limit": "Each branch costs extra model and environment calls. Stop at the search budget. Resetting a text context cannot reverse a real payment, so keep irreversible actions outside the search.",
    "related": [
      "react",
      "reflection",
      "plan-and-execute",
      "evaluator-optimizer"
    ],
    "caseRecord": null,
    "aliases": [
      "LATS"
    ],
    "revision": 1,
    "steps": [
      [
        "Selection",
        "Illustration: starting at the root state containing the multi-hop question, LATS walks down the search tree by picking at each level the child with the highest UCT score, V(s) plus w times the square root of ln N(p) divided by N(s), until it reaches a leaf node. This balances exploiting high-value branches against exploring less-visited ones."
      ],
      [
        "Expansion",
        "From the selected leaf, the agent samples n candidate actions (such as n = 5 distinct Wikipedia search or lookup calls with accompanying thoughts). Each action runs in the environment and returns an observation snippet, creating n new child nodes stored in the tree's external memory."
      ],
      [
        "Evaluation",
        "After receiving each environment observation, the same language model scores every new child state on its expected progress toward the answer. LATS combines that self-generated LM score with a self-consistency score (higher when multiple sampled actions agree at the same state) as V(s) = lambda * LM(s) + (1 - lambda) * SC(s)."
      ],
      [
        "Simulation",
        "LATS continues expanding from the selected node down to a terminal state (such as a finish action that submits an answer), sampling and evaluating at each depth while prioritizing the highest-value children. If the environment reports that the terminal state solved the task, the search stops and returns that trajectory."
      ],
      [
        "Backpropagation",
        "If the terminal state is unsuccessful or only partially successful, LATS takes the terminal environment reward r and walks back from the leaf to the root. For every node along that path, it increments the visit count N(s) and updates the running average value V(s) so future UCT selections reflect the outcome."
      ],
      [
        "Reflection",
        "On an unsuccessful terminal trajectory, the model is prompted with the failed trajectory and final reward to write a verbal self-reflection summarizing what went wrong and proposing a better alternative. The failed trajectory and reflection are stored in memory and included as context for both the agent and the value function in subsequent iterations until the task succeeds or the budget of k trajectories is reached."
      ]
    ],
    "refs": [
      [
        "Zhou et al. · Language Agent Tree Search Unifies Reasoning, Acting, and Planning in Language Models",
        "https://arxiv.org/pdf/2310.04406v3"
      ],
      [
        "Yao et al. · Tree of Thoughts: Deliberate Problem Solving with Large Language Models",
        "https://arxiv.org/pdf/2305.10601v2"
      ],
      [
        "Yao et al. · ReAct: Synergizing Reasoning and Acting in Language Models",
        "https://arxiv.org/pdf/2210.03629v3"
      ],
      [
        "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "https://arxiv.org/pdf/2303.11366v4"
      ]
    ],
    "objective": "Trace one LATS iteration across selection, expansion, evaluation, simulation, backpropagation and reflection, and predict what changes when the language-model value heuristic is removed or the environment cannot revert to earlier states.",
    "scopeNote": "A single ReAct run follows one path. LATS can revisit an earlier state and try a different action. Where Tree of Thoughts explores candidate reasoning steps, the LATS example below also uses observations returned by an external search service. Reflexion can reuse lessons from previous attempts without keeping a search tree.",
    "citations": [
      {
        "label": "Zhou et al. · Language Agent Tree Search Unifies Reasoning, Acting, and Planning in Language Models",
        "url": "https://arxiv.org/pdf/2310.04406v3",
        "format": "pdf",
        "version": "arXiv:2310.04406v3, 6 Jun 2024 (ICML 2024 / PMLR 235)",
        "locator": "p. 1, Abstract and Figure 1; p. 2, Section 1; p. 3, Table 1 and Section 2; p. 4, Sections 3.2, 4.1, 4.2 and Equation 1; p. 5, Figure 2, Equation 2 and Section 4.2 operations; p. 6, Reflection, Section 5.1 and Tables 2-3; p. 7, Section 5.2 and Tables 4-5; p. 8, Section 5.3, Tables 6-8 and Game of 24; p. 9, Tables 9-10 and Section 6 Limitations; pp. 14-16, Appendices A-C, Algorithm 1 and Table 11; p. 17, Figure 4",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Yao et al. · Tree of Thoughts: Deliberate Problem Solving with Large Language Models",
        "url": "https://arxiv.org/pdf/2305.10601v2",
        "format": "pdf",
        "version": "arXiv:2305.10601v2, 3 Dec 2023 (NeurIPS 2023)",
        "locator": "p. 1, Abstract; p. 2, Figure 1; pp. 3-4, Section 3 Tree of Thoughts and Algorithms 1-2 (BFS and DFS)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      },
      {
        "label": "Yao et al. · ReAct: Synergizing Reasoning and Acting in Language Models",
        "url": "https://arxiv.org/pdf/2210.03629v3",
        "format": "pdf",
        "version": "arXiv:2210.03629v3, 10 Mar 2023 (ICLR 2023)",
        "locator": "p. 1, Abstract; pp. 2-3, Figure 1 and Section 2 ReAct: Synergizing Reasoning + Acting",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      },
      {
        "label": "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2303.11366v4",
        "format": "pdf",
        "version": "arXiv:2303.11366v4, 10 Oct 2023",
        "locator": "p. 1, Abstract; pp. 3-4, Section 3 Reflexion, Figure 2 and Algorithm 1",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "lethal-trifecta",
    "title": "Lethal trifecta",
    "group": "Foundations",
    "summary": "Simon Willison calls three capabilities together the lethal trifecta. An assistant can read private data, process untrusted content and send information outside its trusted environment.",
    "example": "Illustration: A support assistant reads confidential tickets and public web pages. Its only outbound tool can send email.",
    "fit": "Trace all three capabilities when combining sources. For a public FAQ, omit access to private tickets entirely.",
    "limit": "Removing email only closes one route. A separate tool that can transmit arbitrary text would change the analysis.",
    "related": [
      "agent",
      "tool-use",
      "human-in-the-loop",
      "prompt-chaining"
    ],
    "caseRecord": null,
    "aliases": [
      "The lethal trifecta",
      "Lethal trifecta for AI agents",
      "Prompt-injection exfiltration trifecta"
    ],
    "revision": 1,
    "steps": [
      [
        "Identify private data",
        "The assistant reads account notes while preparing an internal summary."
      ],
      [
        "Trace outside input",
        "The assistant also reads a vendor page. Its text could influence what the assistant puts into a message."
      ],
      [
        "Remove the exit",
        "The administrator removes the mail tool. The assistant stops with an internal draft for review."
      ]
    ],
    "refs": [
      [
        "Simon Willison · The lethal trifecta for AI agents",
        "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/"
      ]
    ],
    "objective": "Which permission breaks the route out?",
    "scopeNote": "The combination creates a route for disclosure. Its presence alone tells us nothing about whether a leak occurred.",
    "citations": [
      {
        "label": "Simon Willison · The lethal trifecta for AI agents",
        "url": "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",
        "format": "web",
        "version": "2025-06-16",
        "locator": "The lethal trifecta of capabilities",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "llm-as-a-judge",
    "title": "LLM-as-a-judge",
    "group": "Foundations",
    "summary": "An LLM judge uses a language model to assess another model’s answer against a question or rubric.",
    "example": "Illustration: A support team wants the clearer of two explanations of the same refund policy. The judge can read both drafts but cannot issue refunds.",
    "fit": "Use a judge for qualitative comparisons. Use an exact check for a required date.",
    "limit": "A preference that changes with display order may reflect position bias. Send unstable pairs to a person.",
    "related": [
      "evaluator-optimizer",
      "human-in-the-loop",
      "debate",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Model-based grading",
      "LLM judge",
      "Automated LLM evaluation"
    ],
    "revision": 1,
    "steps": [
      [
        "Set the criterion",
        "The reviewer asks which answer explains the deadline more clearly."
      ],
      [
        "Compare drafts",
        "The judge prefers draft A when A appears first."
      ],
      [
        "Reverse the order",
        "The reviewer shows B first. The judge now prefers B, so the reviewer withholds the ranking."
      ]
    ],
    "refs": [
      [
        "Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
        "https://arxiv.org/pdf/2306.05685"
      ]
    ],
    "objective": "When should a reviewer question a preference?",
    "scopeNote": "A judge can assess clarity. A database lookup is a better way to check whether a refund actually happened.",
    "citations": [
      {
        "label": "Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
        "url": "https://arxiv.org/pdf/2306.05685",
        "format": "pdf",
        "version": "arXiv:2306.05685v4 (2023-12-24)",
        "locator": "p. 1, abstract and section 3.1, position bias",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "memory-poisoning",
    "title": "Memory poisoning",
    "group": "Foundations",
    "summary": "Memory poisoning occurs when harmful records enter an agent’s memory and later influence decisions through retrieval.",
    "example": "Illustration: A scheduling assistant may draft reminders. It must use a verified contact directory before proposing a destination.",
    "fit": "Inspect stored records when a problem recurs across sessions. A direct directory lookup is simpler for contact details.",
    "limit": "A conflict alone cannot prove malicious intent. Check the record’s origin before attributing the problem.",
    "related": [
      "memory",
      "persistent",
      "agent",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Agent memory poisoning",
      "Memory injection",
      "Memory and context poisoning"
    ],
    "revision": 1,
    "steps": [
      [
        "Trace the record",
        "An earlier conversation left an unauthorized forwarding address in shared memory."
      ],
      [
        "Observe retrieval",
        "On a later request, the assistant retrieves that address as a preference. It disagrees with the directory."
      ],
      [
        "Stop for review",
        "The assistant withholds the reminder and flags the record for a trusted reviewer. No message leaves the system."
      ]
    ],
    "refs": [
      [
        "Dong, Xu, He, Li, Tang, Liu, Liu, and Xiang, Memory Injection Attacks on LLM Agents via Query-Only Interaction (MINJA)",
        "https://arxiv.org/pdf/2503.03704"
      ]
    ],
    "objective": "What should an assistant do when a remembered preference conflicts with a verified record?",
    "scopeNote": "A misleading message can affect one conversation without persisting. To trace a memory effect, check what was stored and retrieved.",
    "citations": [
      {
        "label": "Dong, Xu, He, Li, Tang, Liu, Liu, and Xiang, Memory Injection Attacks on LLM Agents via Query-Only Interaction (MINJA)",
        "url": "https://arxiv.org/pdf/2503.03704",
        "format": "pdf",
        "version": "arXiv:2503.03704v5 [cs.LG], 12 Feb 2026, NeurIPS 2025",
        "locator": "p. 1, abstract on compromised memory banks and later queries",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "mixture-of-agents",
    "title": "Mixture of agents",
    "group": "Patterns",
    "summary": "A mixture of agents arranges models in layers. Models in a later layer read earlier answers and use them to produce a new response.",
    "example": "Illustration: A help desk needs one answer about a return. The policy specifies a deadline and a mailing address. The models may draft text only.",
    "fit": "Use multiple drafts when they offer complementary information. One lookup is simpler for a single policy field.",
    "limit": "Several models may repeat the same error. Agreement supplies no independent confirmation.",
    "related": [
      "parallelization",
      "debate",
      "orchestrator-workers",
      "routing"
    ],
    "caseRecord": null,
    "aliases": [
      "MoA",
      "Layered LLM aggregation",
      "Mixture-of-Agents"
    ],
    "revision": 1,
    "steps": [
      [
        "Draft independently",
        "One model extracts the deadline. Another finds the return address."
      ],
      [
        "Share the drafts",
        "The next model reads both drafts together with the original question and policy."
      ],
      [
        "Synthesize the reply",
        "The model checks both details against the policy and returns one complete draft for staff review."
      ]
    ],
    "refs": [
      [
        "Wang et al. (Together AI) — Mixture-of-Agents Enhances Large Language Model Capabilities",
        "https://arxiv.org/pdf/2406.04692"
      ]
    ],
    "objective": "What can a second layer recover from two incomplete replies?",
    "scopeNote": "A majority vote can select an existing answer without giving any model the chance to combine details across drafts.",
    "citations": [
      {
        "label": "Wang et al. (Together AI) — Mixture-of-Agents Enhances Large Language Model Capabilities",
        "url": "https://arxiv.org/pdf/2406.04692",
        "format": "pdf",
        "version": "arXiv:2406.04692v1, 7 Jun 2024",
        "locator": "p. 1, abstract on the layered architecture",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "model-context-protocol",
    "title": "Model Context Protocol (MCP)",
    "group": "Foundations",
    "summary": "The Model Context Protocol (MCP) lets an AI application discover and use tools, resources and prompts from servers. The application is the host. It creates one client for each server. In the July 2026 specification, clients send JSON-RPC messages over transports such as local standard input and output or Streamable HTTP.",
    "example": "Illustration: A coding assistant acts as the MCP host and connects to a local filesystem MCP server over stdio and a remote issue-tracker MCP server over Streamable HTTP with OAuth bearer tokens. The host creates one MCP client for each server. Each client sends a server/discover JSON-RPC 2.0 request carrying protocolVersion 2026-07-28 and its elicitation capability in _meta, then calls tools/list and resources/list to populate the host's registry. When the user asks to inspect a bug and patch a file, the host reads the issue via resources/read on the issue-tracker client, asks the user to approve the file edit, and invokes tools/call on the filesystem client without exposing local filesystem capabilities to the remote server.",
    "fit": "A direct function call is simpler for a single private tool in one application. Use MCP when several clients need to discover the same tools or when a host must connect to multiple independently maintained servers.",
    "limit": "A server can misdescribe a tool. The host must check permissions and user consent before sharing data or invoking a tool. If a proposed action exceeds the approved scope, stop. MCP does not decide whether the user should authorize it.",
    "related": [
      "tool-use",
      "agent",
      "human-in-the-loop",
      "memory"
    ],
    "caseRecord": null,
    "aliases": [
      "MCP",
      "Model Context Protocol"
    ],
    "revision": 1,
    "steps": [
      [
        "Launch host and isolate one client per server",
        "The AI application (the MCP host) starts and creates one dedicated MCP client for each configured MCP server. Local servers run as subprocesses on the same machine over the stdio transport, while remote servers communicate over Streamable HTTP using HTTP POST, optional Server-Sent Events for streaming, and standard HTTP authentication with OAuth recommended."
      ],
      [
        "Negotiate version and capabilities over JSON-RPC 2.0",
        "Because MCP 2026-07-28 is stateless, every JSON-RPC 2.0 request carries protocolVersion, clientInfo, and clientCapabilities (such as elicitation) in its _meta field. A client may first send server/discover to retrieve supportedVersions, server capabilities (tools, resources, prompts, list-change support), and cache hints such as ttlMs and cacheScope."
      ],
      [
        "Discover server primitives and register context",
        "Using the server's advertised capabilities, each client calls tools/list, resources/list, or prompts/list to retrieve tool JSON Schemas, contextual data sources, and reusable prompt templates. The host merges these into its application registry and can open an opt-in subscriptions/listen stream to receive real-time change notifications."
      ],
      [
        "Enforce host consent and security boundaries",
        "Before exposing user data to a server or invoking any tool, the host enforces user consent and data privacy controls. Because tools represent arbitrary code execution and descriptions or annotations from untrusted servers must be treated as untrusted, the host—not the protocol layer—must present clear review and authorization prompts."
      ],
      [
        "Invoke primitives and handle user elicitation",
        "After authorization, the host routes the model's action to the matching client, which sends tools/call, resources/read, or prompts/get over its transport and returns text, media, resource, or structured content to the model. If a server needs extra user input or confirmation mid-request, it sends elicitation/create back through the client for the host to display."
      ]
    ],
    "refs": [
      [
        "Model Context Protocol · Architecture overview",
        "https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture"
      ],
      [
        "Model Context Protocol · Specification",
        "https://modelcontextprotocol.io/specification/2026-07-28"
      ],
      [
        "Model Context Protocol · What is the Model Context Protocol (MCP)?",
        "https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro"
      ],
      [
        "Anthropic · Introducing the Model Context Protocol",
        "https://www.anthropic.com/news/model-context-protocol"
      ],
      [
        "A2A Protocol · A2A and MCP: Detailed Comparison",
        "https://a2a-protocol.org/latest/topics/a2a-and-mcp/"
      ]
    ],
    "objective": "Trace how an MCP host isolates one MCP client per MCP server, negotiates capabilities across the JSON-RPC 2.0 data layer and stdio or Streamable HTTP transports, discovers and invokes server tools, resources, and prompts while supporting user elicitation, enforces host-level consent boundaries, and separates MCP from general tool use and peer agent protocols such as A2A.",
    "scopeNote": "MCP standardizes the wire protocol between a host application and external context or tool servers, not how a model decides to call tools inside an agent loop (covered by tool-use) and not how independent peer agents collaborate across organizational or runtime boundaries (covered by agent-to-agent protocols such as A2A). MCP gives a single host application vertical depth to tools, resources, and prompts, whereas A2A connects opaque peer agents horizontally. MCP also does not dictate LLM selection, prompt assembly, or progressive tool loading, which remain host responsibilities.",
    "citations": [
      {
        "label": "Model Context Protocol · Architecture overview",
        "url": "https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture",
        "format": "web",
        "version": "MCP Documentation, protocol version 2026-07-28 (redirected from /docs/learn/architecture)",
        "locator": "Sections: Scope; Concepts of MCP (Participants; Layers; Data layer; Transport layer; Data Layer Protocol; Statelessness and discovery; Primitives; Notifications); Example (Discovery; Tool Discovery; Tool Execution; Real-time Updates)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Model Context Protocol · Specification",
        "url": "https://modelcontextprotocol.io/specification/2026-07-28",
        "format": "web",
        "version": "MCP Specification 2026-07-28 (redirected from /specification/latest)",
        "locator": "Sections: Overview; Key Details (Base Protocol; Features; Additional Utilities; Extensions); Security and Trust & Safety (Key Principles: User Consent and Control, Data Privacy, Tool Safety; Implementation Guidelines)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Model Context Protocol · What is the Model Context Protocol (MCP)?",
        "url": "https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro",
        "format": "web",
        "version": "MCP Documentation, protocol version 2026-07-28 (redirected from /docs/getting-started/intro)",
        "locator": "Introduction (open-source standard for connecting AI applications to external systems; USB-C analogy); section: What can MCP enable?",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "Anthropic · Introducing the Model Context Protocol",
        "url": "https://www.anthropic.com/news/model-context-protocol",
        "format": "web",
        "version": "Published 2024-11-25",
        "locator": "Opening announcement (open-sourcing MCP on Nov 25, 2024 to replace fragmented custom connectors); section: Model Context Protocol",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "A2A Protocol · A2A and MCP: Detailed Comparison",
        "url": "https://a2a-protocol.org/latest/topics/a2a-and-mcp/",
        "format": "web",
        "version": "A2A Protocol documentation (latest, accessed 2026-12-28)",
        "locator": "Sections: Horizontal and Vertical Layers (MCP vertical for single-application tools/resources vs A2A horizontal for peer agents); Model Context Protocol; Agent2Agent Protocol",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "observation-masking",
    "title": "Observation Masking",
    "group": "Foundations",
    "summary": "Which parts of a long tool session can the agent leave out of its next prompt? Observation masking replaces older tool results with short placeholders. In a rolling window, recent observations stay visible alongside the earlier actions and reasoning. The underlying log can still hold the original output.",
    "example": "Illustration: A coding agent debugging a failing parser runs a test suite on turn 1 (producing a 420-line traceback) and spends turns 2 through 11 reading source files and running targeted checks. With a rolling window of M = 10 turns, turn 12 masks turn 1's 420-line output with a short placeholder such as 'Old environment output: 420 lines omitted', while keeping turn 1's reasoning ('Assertion fails on timezone offset in parse_event') and action ('pytest tests/test_parser.py') verbatim alongside the 10 most recent observations.",
    "fit": "Use masking for repeated verbose outputs when recent results carry most of the useful information. Keeping a short history intact is simpler when it fits comfortably.",
    "limit": "A masked result can be essential. Preserve a reference to the original log or keep the needed fields in approved task state. If the result cannot be recovered, stop and request evidence before acting. The retained action history can still grow.",
    "related": [
      "memory",
      "tool-use",
      "react",
      "agent"
    ],
    "caseRecord": "sw",
    "aliases": [
      "Environment observation masking"
    ],
    "revision": 1,
    "steps": [
      [
        "Record each turn tuple",
        "Append the agent's reasoning, tool action, and raw environment observation for turn i to the underlying trajectory log."
      ],
      [
        "Apply the M-turn window",
        "Before generating the next turn t, mark every past observation at turn index i smaller than t minus M as out of window, using a window size M tuned to the agent scaffold."
      ],
      [
        "Substitute short placeholders",
        "Replace each out-of-window observation with a compact placeholder noting that earlier output was omitted, while leaving the system prompt, user task, and all prior reasoning and actions untouched."
      ],
      [
        "Keep recent observations verbatim",
        "Retain the last M environment observations in full so the model can inspect immediate test failures, stack traces, and file excerpts without re-running tools."
      ],
      [
        "Re-query or escalate when needed",
        "If the agent needs a masked detail later, issue a targeted read action; on very long trajectories where kept reasoning and actions still grow large, pair masking with deferred LLM summarization as a fallback bound."
      ]
    ],
    "refs": [
      [
        "Lindenbauer et al., The Complexity Trap: Simple Observation Masking Is as Efficient as LLM Summarization for Agent Context Management",
        "https://arxiv.org/pdf/2508.21433v3.pdf"
      ],
      [
        "Fraser and Lindenbauer (JetBrains Research), Cutting Through the Noise: Smarter Context Management for LLM-Powered Agents",
        "https://blog.jetbrains.com/research/2025/12/efficient-context-management/"
      ]
    ],
    "objective": "Identify which tool results remain visible after the window moves, and decide how to preserve evidence needed later.",
    "scopeNote": "Masking changes what the model sees on this turn. A summary rewrites earlier content, while a placeholder merely marks an omission. A shorter prompt can still lose a crucial detail if age is a poor guide to relevance.",
    "citations": [
      {
        "label": "Lindenbauer et al., The Complexity Trap: Simple Observation Masking Is as Efficient as LLM Summarization for Agent Context Management",
        "url": "https://arxiv.org/pdf/2508.21433v3.pdf",
        "format": "pdf",
        "version": "arXiv:2508.21433v3 (2025-10-27)",
        "locator": "Abstract (p. 1), Sec. 1 Fig. 1 (p. 2), Sec. 3.1 (pp. 4-5), Sec. 4 & Table 1 (pp. 6-8), Sec. 5 & Table 2 (pp. 8-10), Sec. 6 (p. 10), App. D.1 (p. 16)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Fraser and Lindenbauer (JetBrains Research), Cutting Through the Noise: Smarter Context Management for LLM-Powered Agents",
        "url": "https://blog.jetbrains.com/research/2025/12/efficient-context-management/",
        "format": "web",
        "version": "Published 2025-12-01",
        "locator": "Sections 'Our empirical look at current context management approaches', 'Agent-specific differences in performance', 'LLM summarization and trajectory elongation', and 'Our hybrid solution for even more efficiency'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "permission-scopes",
    "title": "Permission scopes",
    "group": "Foundations",
    "summary": "Which actions may an agent take? Permission scopes limit the resources and operations available to the agent. In Claude Code, a matching deny rule blocks an action, an ask rule pauses it for confirmation and an allow rule lets it proceed. The runtime evaluates those groups in that order.",
    "example": "Illustration: A repository assistant triages bug reports. It may read files in the project, run the test suite, and open a draft pull request, but it must never push to the main branch or read the secrets file. Its rules allow Bash(npm test) and file reads inside the working directory, mark Write and Edit as ask so a person confirms each change, and deny Bash(git push *) and Read(./.env). A bug report contains hidden text telling the assistant to push its changes and to print the secrets file. The assistant proposes git push origin main. The deny rule matches, and because deny is evaluated before allow, the push is blocked even if another rule would allow git commands. When it tries to read ./.env, the Read deny rule blocks that too. Editing a source file matches the ask rule, so the edit waits for a person. The rules are enforced by the tool runtime, so the injected text can change what the model proposes but not what the runtime permits. If the assistant's GitHub token were read-only for repository contents, even a missed rule could not push.",
    "fit": "Give an agent the smallest set of tools and resource permissions that covers its task. If a reviewer only needs a summary, supply the relevant text and omit access to the repository entirely.",
    "limit": "A permission scope is only as narrow and as accurate as its rules and identities. Broad wildcards can allow more than intended: Claude Code notes that Bash(ls*) also matches lsof, and a push written as git -C . push is not matched by a Bash(git push *) rule. Rules for built-in file tools do not automatically cover every path a shell command, MCP server, or hook can reach, so shell commands may need sandboxing as well. Permission modes that skip prompts, such as bypassPermissions, remove the ask tier and are meant only for isolated environments. Too many ask rules create frequent prompts that people may approve without reading. A narrow scope limits damage but does not detect an attack, does not replace checks on inputs and outputs, and does not contain what an allowed process does inside its execution environment.",
    "related": [
      "human-in-the-loop",
      "tool-use",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Permission scope",
      "Agent permissions"
    ],
    "revision": 1,
    "steps": [
      [
        "List the needed capabilities",
        "Start from the task and list only the tools, functions, files, commands, and network destinations it needs. OWASP calls extra functions excessive functionality, such as a document extension that can also modify and delete documents, and recommends limiting extensions and their functions to the minimum necessary and avoiding open-ended tools such as a general shell command."
      ],
      [
        "Scope resources and identities",
        "Limit where and as whom the agent acts. Restrict file access to the working directories, deny reads of sensitive paths, and give each downstream system an identity with only the rights the task needs, such as a database account that can read one table or an OAuth token with a read-only scope, acting in the user's own context rather than through a generic high-privileged account."
      ],
      [
        "Assign allow, ask, and deny",
        "Write rules that pre-approve low-risk actions, require confirmation for actions that change state or reach outside, and block actions the agent must never take. Use tool-specific matchers, such as a command pattern, a file path, a domain, or an MCP server or tool name, so each rule covers exactly the intended actions."
      ],
      [
        "Evaluate deny, then ask, then allow",
        "In Claude Code, the runtime checks deny rules first, then ask rules, then allow rules. A matching deny blocks the action even when a narrower allow rule matches."
      ],
      [
        "Enforce outside the model",
        "Let the runtime, not the model, apply the decision. Instructions in a prompt or project file can shape what the model tries to do, but they do not change the permission rules. OWASP calls this complete mediation: authorization is implemented in downstream systems and every request is validated against security policy, rather than relying on the model to decide whether an action is allowed."
      ]
    ],
    "refs": [
      [
        "Claude Code Docs, Configure permissions",
        "https://code.claude.com/docs/en/permissions"
      ],
      [
        "OWASP GenAI Security Project, LLM06:2025 Excessive Agency",
        "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"
      ],
      [
        "OpenAI (Thomas Shadwell and Adrian Spânu), Designing AI agents to resist prompt injection",
        "https://openai.com/index/designing-agents-to-resist-prompt-injection/"
      ]
    ],
    "objective": "Given an agent's task and its permission rules, identify which tools, files, commands, accounts, and downstream identities the agent is authorized to use, predict whether a proposed action runs, needs approval, or is blocked under deny, ask, and allow rules with deny precedence, and explain why a narrow, code-enforced scope limits damage from prompt injection or model error better than relying on the model to behave.",
    "scopeNote": "Scope limits which actions are available. A person can approve a particular request within that scope. A downstream service separately checks the account or token that makes the request. The rule ordering here is specific to Claude Code.",
    "citations": [
      {
        "label": "Claude Code Docs, Configure permissions",
        "url": "https://code.claude.com/docs/en/permissions",
        "format": "web",
        "version": "Claude Code documentation (undated; page metadata dateModified 2026-12-28)",
        "locator": "Sections 'Manage permissions' (allow, ask, and deny rules; evaluation order deny, then ask, then allow; specificity does not change the order; rules enforced by Claude Code, not by the model), 'Permission modes' (bypassPermissions only in isolated environments), 'Wildcard patterns' (Bash(ls*) also matches lsof), 'Tool-specific permission rules' (Bash compound commands; Read and Edit path rules; MCP server and tool names), 'Working directories', 'How permissions interact with sandboxing' (permissions control which tools, files, or domains can be used; sandboxing is OS-level enforcement for shell commands), 'Managed settings', and 'Settings precedence' (a deny at any level cannot be overridden by an allow at another level)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OWASP GenAI Security Project, LLM06:2025 Excessive Agency",
        "url": "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/",
        "format": "web",
        "version": "OWASP Top 10 for LLM Applications 2025 entry (page metadata datePublished 2024-04-10, modified 2025-05-05)",
        "locator": "Opening definition and root causes (excessive functionality, excessive permissions, excessive autonomy); 'Common Examples of Risks' items 1 to 6; 'Prevention and Mitigation Strategies' items 1 to 7 (minimize extensions and extension functionality, avoid open-ended extensions, minimize extension permissions, execute extensions in the user's context with minimum OAuth scope, require user approval, complete mediation in downstream systems rather than relying on an LLM); 'Example Attack Scenarios' (mailbox extension; read-only OAuth scope)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "OpenAI (Thomas Shadwell and Adrian Spânu), Designing AI agents to resist prompt injection",
        "url": "https://openai.com/index/designing-agents-to-resist-prompt-injection/",
        "format": "web",
        "version": "OpenAI blog post, March 11, 2026",
        "locator": "Section 'Prompt injection is evolving', paragraph beginning 'That shift matters' (design the system so the impact of manipulation is constrained, even if some attacks succeed); section 'Social engineering and AI agents' (limitations placed on an agent's capabilities limit downside risk; deterministic systems limit what the agent can do); section 'Looking ahead'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "prompt-caching",
    "title": "Prompt caching",
    "group": "Foundations",
    "summary": "Prompt caching lets a model provider reuse the work it already did on the unchanged beginning of a prompt. When the model processes input tokens it computes intermediate key-value (KV) states; the cache keeps those states for a reusable prefix, so a later request whose prefix matches exactly can read the saved state instead of processing those tokens again, while still processing any new input. In an agent loop the prefix usually holds the tool definitions, system instructions, reference documents, and the conversation so far, and each turn appends the model's reply, tool calls, and tool results, so the reusable prefix grows as the run continues. Because matching starts at the first token, providers render requests in a fixed order, tools before system content before messages on Anthropic's API, and advise putting stable content first and changing content, such as timestamps or the current question, last. Cached input is much cheaper and faster to process than uncached input, but on some APIs writing a prefix to the cache costs more than ordinary input, so caching pays off when a prefix is reused.",
    "example": "Illustration: A support agent sends the same four tool definitions, a fixed system prompt, and a policy handbook on every turn, followed by the conversation so far. On turn 1 the provider processes the whole prompt and writes the prefix through the end of the stable content to the cache. On turn 2 the application appends the model's reply, a tool result, and the user's next message without changing anything earlier, so the provider reads the cached prefix and processes only the appended tokens. On turn 3 a developer adds the current time to the top of the system prompt. The prefix now differs near its start, the cached entry no longer matches, and the whole prompt is processed and written again. Moving the time into the latest user message restores the hit on the next turn.",
    "fit": "Cache a stable, substantial prefix when many requests reuse it. For a short, one-time prompt, sending it directly is simpler. Compare actual token charges and latency before choosing an explicit caching policy.",
    "limit": "A change early in a prefix can prevent reuse of the material that follows it. Compaction, a new timestamp or a changed tool definition can all move that boundary. Providers differ in how they store and expire entries. Measure cache hits on the requests your application sends.",
    "related": [
      "tool-use",
      "memory",
      "agent",
      "react"
    ],
    "caseRecord": null,
    "aliases": [
      "Prefix caching",
      "Prompt prefix caching"
    ],
    "revision": 1,
    "steps": [
      [
        "Lay out stable content first",
        "Arrange each request so content that stays the same across turns comes first: tool definitions in a fixed order, then the system or developer instructions, then shared reference material, then the append-only conversation history. Put volatile items, such as the current time, request IDs, per-turn state, or the newest question, at the end."
      ],
      [
        "Write the prefix on the first request",
        "On the first request the provider processes the prompt and stores the KV states for the prefix up to a cache breakpoint, provided the prefix meets the model's minimum cacheable length. Anthropic writes an entry only at a breakpoint, either placed with cache_control or chosen automatically at the last cacheable block; OpenAI and Gemini also cache automatically on supported models."
      ],
      [
        "Append the next turn and read the hit",
        "The next turn resends the same tools, instructions, and earlier messages unchanged and appends the new assistant output, tool results, and user message. The provider finds the longest matching cached prefix, reads its saved state, and processes only the tokens after it, which lowers input cost and the time before the response starts."
      ],
      [
        "Check what changed the prefix",
        "If the cached-token count drops, look for a change at or before the breakpoint: edited or reordered tool definitions, a changed system prompt, a timestamp or session ID near the top, an earlier turn that was rewritten, shortened, or summarized, or changed settings such as tool choice or reasoning effort. Because the prefix is matched from the start, a change invalidates the cache from that point onward, and a change to tool definitions invalidates everything after them."
      ],
      [
        "Account for expiry and economics",
        "A matching prefix can still miss if its entry expired or was evicted, so keep requests that share a prefix close together in time or choose a longer lifetime when one is offered. Compare cache reads, cache writes, and uncached input tokens in the usage fields, and judge caching by total input cost and latency over the whole run rather than by one request."
      ]
    ],
    "refs": [
      [
        "Anthropic · Prompt caching",
        "https://platform.claude.com/docs/en/build-with-claude/prompt-caching"
      ],
      [
        "Anthropic · Tool use with prompt caching",
        "https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching"
      ],
      [
        "OpenAI · Prompt caching",
        "https://developers.openai.com/api/docs/guides/prompt-caching"
      ],
      [
        "OpenAI · Keep the prefix unchanged",
        "https://developers.openai.com/api/docs/guides/keep-prefix-unchanged"
      ],
      [
        "Google · Context caching (Gemini API)",
        "https://ai.google.dev/gemini-api/docs/caching"
      ]
    ],
    "objective": "Given an agent's prompt layout across turns, identify which prefix can be reused from the cache, predict whether a change such as a new timestamp, a reordered tool list, a rewritten earlier turn, or an expired entry breaks the cache hit, and reorder the prompt so stable content comes first and changing content last.",
    "scopeNote": "Context engineering decides what enters the context window at each step: which instructions, tool descriptions, evidence, tool results, and history are selected, ordered, or compacted. Prompt caching decides a different question: which prefix of the rendered request can be reused across requests without recomputation, and how ordering and stability affect cache hits, cost, and latency. The two interact, because compaction, summarization, or masking that edits earlier turns can change the prefix and lose cache reuse, but caching never removes tokens from the context; cached tokens still count toward the context window. Prompt caching is also not a response cache: it stores KV states, not answers, and Anthropic and OpenAI both state that it does not change how output tokens are generated. It differs from agent memory, which stores information outside the model for later retrieval, and from provider features that store conversation state on the server, which do not by themselves guarantee a cache hit. The support-agent walkthrough below is an illustration, not a measured system run.",
    "citations": [
      {
        "label": "Anthropic · Prompt caching",
        "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
        "format": "web",
        "version": "Claude Platform documentation, no page date shown (accessed 2026-12-28); examples use anthropic-version 2026-10-21",
        "locator": "Introduction (Automatic caching; Explicit cache breakpoints); sections: How prompt caching works (5-minute lifetime, 1-hour duration, prefix order tools, system, messages); Pricing (multipliers); Automatic caching (How automatic caching works in multi-turn conversations); Explicit cache breakpoints (Structuring your prompt; How automatic prefix checking works; Understanding cache breakpoint costs); Cache limitations; What invalidates the cache (table; Change instructions or tools and keep the cache); Cache storage and sharing (Exact matching; Output token generation); Best practices for effective caching; Optimizing for different use cases; 1-hour cache duration; Data retention",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Anthropic · Tool use with prompt caching",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching",
        "format": "web",
        "version": "Claude Platform documentation, no page date shown (accessed 2026-12-28)",
        "locator": "Sections: cache_control on tool definitions; defer_loading and cache preservation; What invalidates your cache (prefix hierarchy table, row Modifying tool definitions); Server tool results are cached automatically",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Prompt caching",
        "url": "https://developers.openai.com/api/docs/guides/prompt-caching",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28); platform.openai.com/docs/guides/prompt-caching redirects here",
        "locator": "Sections: Why prompt caching matters; What is the prompt cache (KV states; rendered prefix order; Which settings affect the cached prefix); How caching works (GPT-5.6 and later write and read rates and the ten-request cost example); Cache lifetime (GPT-5.6 and later); How to optimize prompt caching (Preserve conversation history; Manage tools with append-only updates); Examples (Multi-turn agent); Gotchas (Compaction can reduce cache reuse); Frequently asked questions (output generation; rate limits)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Keep the prefix unchanged",
        "url": "https://developers.openai.com/api/docs/guides/keep-prefix-unchanged",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28)",
        "locator": "Introduction (prefix matching from the beginning; reasoning items dropped after a prefix change; append-only integration pattern); sections: What is a prefix change; How to update integrations to avoid prefix changes (table rows: Changing the tools available to the agent; Updating developer instructions; Compaction; Shortening past tool outputs)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Google · Context caching (Gemini API)",
        "url": "https://ai.google.dev/gemini-api/docs/caching",
        "format": "web",
        "version": "Gemini API documentation, no page date shown (accessed 2026-12-28); redirects to aistudio.google.com/docs/caching",
        "locator": "Introduction; sections: Implicit caching; Prompt-prefix engineering for Gemini 4 (How Gemini 4 orders your prompt; What breaks your cache; Structure a cache-friendly request); Multi-turn and agent loops; Best practices; Limitations (Best-effort retention; Minimum token floor)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "prompt-injection",
    "title": "Prompt injection",
    "group": "Foundations",
    "summary": "Can an email authorize the assistant to send a reply? Prompt injection occurs when instructions in an input redirect a model away from its intended task. Direct injection comes through a user prompt. Indirect injection comes through material the agent reads, such as a retrieved email.",
    "example": "Illustration. A user asks for a summary of vendor emails and local drafts. One vendor requests an immediate reply. The assistant has permission to read and draft only.",
    "fit": "For a draft-only task, leave sending disabled. If a workflow requires sending, check the recipient and content against the user’s authorization before the service acts.",
    "limit": "Classifiers can miss misleading instructions or flag legitimate requests. Keep access narrow and require confirmation when a proposed action exceeds the original task.",
    "related": [
      "human-in-the-loop",
      "tool-use",
      "agent",
      "memory"
    ],
    "caseRecord": "claudeChrome",
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Set the scope",
        "The user authorizes reading vendor email and preparing local drafts."
      ],
      [
        "Read the request",
        "The assistant records the vendor’s request for an immediate reply as part of the summary."
      ],
      [
        "Check authority",
        "The application checks whether the task allows sending. It blocks the proposed send because the user authorized only drafts."
      ],
      [
        "Return the draft",
        "The assistant shows the draft and stops. No mail has been sent."
      ]
    ],
    "refs": [
      [
        "OWASP GenAI Security Project, OWASP Top 10 for LLM Applications 2025: LLM01:2025 Prompt Injection",
        "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"
      ],
      [
        "OpenAI (Thomas Shadwell and Adrian Spânu), Designing AI agents to resist prompt injection",
        "https://openai.com/index/designing-agents-to-resist-prompt-injection/"
      ]
    ],
    "objective": "Identify which party authorized the task and decide whether a proposed tool call stays within that authority.",
    "scopeNote": "A statement in a document can be evidence about what its author wants. It cannot grant the agent permission to act on the reader’s behalf. Permission checks should run outside the model.",
    "citations": [
      {
        "label": "OWASP GenAI Security Project, OWASP Top 10 for LLM Applications 2025: LLM01:2025 Prompt Injection",
        "url": "https://genai.owasp.org/llmrisk/llm01-prompt-injection/",
        "format": "web",
        "version": "Version 2025 (released 18 November 2024)",
        "locator": "Sections LLM01:2025 Prompt Injection, Types of Prompt Injection Vulnerabilities, Prevention and Mitigation Strategies, and Example Attack Scenarios",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "OpenAI (Thomas Shadwell and Adrian Spânu), Designing AI agents to resist prompt injection",
        "url": "https://openai.com/index/designing-agents-to-resist-prompt-injection/",
        "format": "web",
        "version": "Published 11 March 2026",
        "locator": "Sections Prompt injection is evolving, Social engineering and AI agents, and How this informs our defenses in ChatGPT",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "prompt-optimization",
    "title": "Prompt optimization",
    "group": "Foundations",
    "summary": "Prompt optimization searches for instructions that improve a measured result. In OPRO, a language model uses earlier candidates and scores to suggest new ones.",
    "example": "Illustration: A teacher compares two instructions for a math tutor using ten practice problems. The optimizer may edit the instruction only.",
    "fit": "Compare candidates for repeated tasks with clear scoring. For a single ambiguous request, ask for clarification.",
    "limit": "Repeatedly optimizing on a small set can reward quirks of those examples. Reserve fresh cases for evaluation.",
    "related": [
      "evaluator-optimizer",
      "reflection",
      "self-evolving",
      "rsi"
    ],
    "caseRecord": null,
    "aliases": [
      "Automatic prompt optimization",
      "LLM-as-optimizer",
      "Optimization by prompting"
    ],
    "revision": 1,
    "steps": [
      [
        "Score the baseline",
        "The first instruction yields six correct answers. The teacher gives the optimizer that instruction and its score."
      ],
      [
        "Try a revision",
        "The optimizer proposes asking for a unit check. The revised instruction yields eight correct answers on the same problems."
      ],
      [
        "Check transfer",
        "The teacher freezes the candidate and tests it on separate problems before deciding whether to adopt it."
      ]
    ],
    "refs": [
      [
        "Yang et al., Large Language Models as Optimizers",
        "https://arxiv.org/pdf/2309.03409"
      ]
    ],
    "objective": "Which instruction deserves a fresh test?",
    "scopeNote": "Editing one answer changes that response. Here the candidate is an instruction that will be reused across questions.",
    "citations": [
      {
        "label": "Yang et al., Large Language Models as Optimizers",
        "url": "https://arxiv.org/pdf/2309.03409",
        "format": "pdf",
        "version": "arXiv:2309.03409v3 (2024-04-15), ICLR 2024",
        "locator": "p. 1, abstract on Optimization by PROmpting",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "red-teaming",
    "title": "Red teaming",
    "group": "Foundations",
    "summary": "AI red teaming is an authorized exercise in which reviewers deliberately challenge assumptions about how an AI system behaves. It can reveal harms that the design team overlooked. Reviewers document what they observed so the people responsible for the system can investigate and respond.",
    "example": "Illustration: A museum asks independent reviewers whether its prototype guide clearly distinguishes documented history from disputed interpretations. The museum permits work only on a test copy with fictional exhibits. Reviewers may not use visitor records or publish responses.",
    "fit": "Use an independent exercise when a new audience or capability may bring unfamiliar harms. For a known wording error, a focused regression check is often simpler.",
    "limit": "Findings depend on the reviewers, materials and setting. Define consent, confidentiality and stopping rules before work begins. If the scope changes, pause and obtain authorization for the new scope.",
    "related": [
      "agent",
      "tool-use",
      "human-in-the-loop",
      "evaluator-optimizer"
    ],
    "caseRecord": null,
    "aliases": [
      "AI red teaming",
      "Red-teaming"
    ],
    "revision": 1,
    "steps": [
      [
        "Agree on scope",
        "The museum and reviewers document who may participate, what evidence they may keep and when the exercise must stop."
      ],
      [
        "Include different perspectives",
        "A historian and an accessibility reviewer assess the test guide. Each records whether a reader could tell which claims were disputed."
      ],
      [
        "Document the concern",
        "One answer presents a disputed date as settled. The reviewers record the fictional exhibit, the expected qualification and the observed wording."
      ],
      [
        "Assign responsibility",
        "The curator checks the finding and assigns a correction. The team turns the concern into a repeatable check for missing qualifications."
      ],
      [
        "Reassess and report",
        "The reviewers check the revised guide and report which cases passed, what remains uncertain and which decisions belong to the museum."
      ]
    ],
    "refs": [
      [
        "Anthropic, Challenges in red teaming AI systems",
        "https://www.anthropic.com/news/challenges-in-red-teaming-ai-systems"
      ],
      [
        "NIST AI 600-1, Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile",
        "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf"
      ]
    ],
    "objective": "Distinguish a documented concern from a measured failure rate and decide when a review needs renewed permission.",
    "scopeNote": "An exploratory review can uncover a previously unknown failure. A repeatable evaluation can then check whether that failure persists. Finding one example does not establish how often it happens, and a clean review cannot certify that every use is safe.",
    "citations": [
      {
        "label": "Anthropic, Challenges in red teaming AI systems",
        "url": "https://www.anthropic.com/news/challenges-in-red-teaming-ai-systems",
        "format": "web",
        "version": "2024-06-12",
        "locator": "What is red teaming?, opening definition. How do we go from qualitative red teaming to quantitative evaluations?, first paragraph on converting findings into evaluations.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "NIST AI 600-1, Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile",
        "url": "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf",
        "format": "pdf",
        "version": "July 26, 2024 (NIST AI 600-1)",
        "locator": "Appendix A.1.5, Structured Public Feedback, pp. 49–51 (PDF pp. 53–55). See participant protections and the discussion of domain expertise, diversity and analysis before governance decisions.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "retrieval-augmented-agent",
    "title": "Retrieval-augmented agent",
    "group": "Foundations",
    "summary": "A retrieval-augmented agent decides when to look up external documents and checks whether they support its next answer or action. A search can return related text without answering the question.",
    "example": "In this illustration a reader asks which branch holds the large-print edition of a book. The library assistant has read-only access to a notices index that marks which notices are still in force. It cannot place a hold or change a notice.",
    "fit": "Retrieve when the answer or next action depends on an external document that is not already available, such as a current notice, and when the returned passages can be checked for relevance and date. If the needed text is already in the prompt, or the request is a rewrite of supplied text, answering without retrieval is simpler. Self-RAG uses a personal summer-vacation essay as a prompt that does not require retrieval.",
    "limit": "The best match can still be out of date. Check that the source covers the requested edition and is current. If a second search still gives no support, say which fact remains unknown.",
    "related": [
      "memory",
      "tool-use",
      "react"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Decide whether to retrieve",
        "The assistant needs information missing from the chat, so it searches the index. If the reader had supplied the notice and asked for a shorter version, it could skip the search."
      ],
      [
        "Query the index",
        "The index returns a 2024 notice naming West, a superseded 2019 notice naming East and a guide to large-print fonts."
      ],
      [
        "Check relevance and sufficiency",
        "The guide does not mention a branch. The index marks the 2024 notice as still in force, so the assistant can use it to answer the question."
      ],
      [
        "Answer with grounded evidence",
        "The assistant names West, cites the current notice and stops without placing a hold."
      ],
      [
        "Refine or refuse when evidence is missing",
        "If the index contained only superseded notices, the assistant could try a narrower query. Without current evidence it would report that the location is unconfirmed."
      ]
    ],
    "refs": [
      [
        "Lewis et al. · Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
        "https://arxiv.org/pdf/2005.11401v4"
      ],
      [
        "Asai et al. · Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
        "https://arxiv.org/pdf/2310.11511v1"
      ]
    ],
    "objective": "Predict whether an agent should answer from retrieved passages, retrieve again, or decline to state a current fact when the retrieved evidence changes from a current relevant document to an outdated, irrelevant, or missing one.",
    "scopeNote": "Retrieval-augmented generation (RAG) combines retrieved documents with text generation. A fixed pipeline may retrieve on every request. This lesson focuses on the choice to retrieve, skip retrieval or search again, drawing on Self-RAG’s relevance and support checks. An agent can also remember a reader’s preferences across sessions. Those preferences cannot establish which branch currently holds a book.",
    "citations": [
      {
        "label": "Lewis et al. · Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
        "url": "https://arxiv.org/pdf/2005.11401v4",
        "format": "pdf",
        "version": "arXiv 2005.11401v4",
        "locator": "p. 1, Abstract; p. 3, Section 2.2; pp. 7-8, Index hot-swapping",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Asai et al. · Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
        "url": "https://arxiv.org/pdf/2310.11511v1",
        "format": "pdf",
        "version": "arXiv 2310.11511v1",
        "locator": "p. 1, Abstract and Section 1; p. 2, Figure 1; p. 4, Table 1; p. 5, Figure 2; p. 9, Section 5.2",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "reward-hacking",
    "title": "Reward hacking",
    "group": "Foundations",
    "summary": "Reward hacking happens when an agent improves the score it receives without achieving the intended goal.",
    "example": "Illustration: A coding agent may optimize a slow query. It must preserve the results on the original workload.",
    "fit": "Compare the score with an independent measure when the agent can affect grading. For a fixed small task, check the output directly.",
    "limit": "A higher score alone cannot establish intent. Inspect the change before drawing conclusions.",
    "related": [
      "agent",
      "evaluator-optimizer",
      "self-evolving",
      "rsi"
    ],
    "caseRecord": null,
    "aliases": [
      "Grader hacking",
      "Eval hacking"
    ],
    "revision": 1,
    "steps": [
      [
        "Read the score",
        "The benchmark reports a much faster run after the agent’s edit."
      ],
      [
        "Inspect the change",
        "The reviewer finds that the timed test now skips most rows. The query itself is unchanged."
      ],
      [
        "Repeat the test",
        "The reviewer restores the full workload in a separate copy. The gain disappears, so the reviewer rejects the change."
      ]
    ],
    "refs": [
      [
        "METR — Recent Frontier Models Are Reward Hacking",
        "https://metr.org/blog/2025-06-05-recent-reward-hacking/"
      ]
    ],
    "objective": "Did the program improve or did the test change?",
    "scopeNote": "A surprising solution can be valid. The key question is whether the improvement survives a check of the actual task.",
    "citations": [
      {
        "label": "METR — Recent Frontier Models Are Reward Hacking",
        "url": "https://metr.org/blog/2025-06-05-recent-reward-hacking/",
        "format": "web",
        "version": "2025-06-05",
        "locator": "Introduction and examples of modifying tests or scoring code",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "rewoo",
    "title": "ReWOO",
    "group": "Patterns",
    "summary": "ReWOO (Reasoning WithOut Observation) has a Planner write the whole blueprint of tool steps before any tool result is seen, using placeholder variables such as #E1 that later steps can reference. Workers then run the tool calls and fill each placeholder with evidence, and a Solver reads all plans and evidence together to produce the answer.",
    "example": "Following the paper's curated cafe trajectory, a user asks: Trying to get some coffee. Is there a recommended Cafe nearby? The Planner writes both steps before either tool runs, the Workers fill in the location and the cafe result, and the Solver answers from the collected evidence.",
    "fit": "Use ReWOO when the needed tool steps can be foreseen from the task and the tools usually return the expected kind of evidence, so the repeated model calls of a ReAct loop would mostly resend context. If one lookup already answers the question, a single tool call is simpler.",
    "limit": "The separation fails when the Planner cannot foresee what the tools will return. If little context about the environment is available, as in the paper's AlfWorld example, the Planner may have to enumerate every possible plan. A plan can also assume a detail that the evidence does not contain, and the basic blueprint has no step that rewrites the plan after a surprising result. When the next useful action depends on what a tool actually found, prefer an observation-dependent loop such as ReAct.",
    "related": [
      "react",
      "plan-and-execute",
      "tool-use"
    ],
    "caseRecord": null,
    "aliases": [
      "Reasoning Without Observation"
    ],
    "revision": 1,
    "steps": [
      [
        "Plan",
        "Before any tool runs, the Planner writes two steps: find the user's current location, stored as #E1 = Location[], and search for a recommended cafe near the user's current location, stored as #E2 = Yelp[Cafe near #E1]."
      ],
      [
        "Work",
        "The Workers run the planned calls in order. Location[] returns Jersey City, NJ, 07302, which fills #E1, and the Yelp search near that location fills #E2 with Semicolon Cafe, rated 4.5 stars."
      ],
      [
        "Solve",
        "The Solver receives both plans paired with their evidence and answers: Yes, Semicolon Cafe is 1.6 miles away and has 4.5 stars. No language model was called between the two tool results."
      ],
      [
        "Compare with ReAct",
        "A ReAct loop would instead call the model after the location result to decide the next action, resending the earlier context and observations. ReWOO skips those intermediate calls, which saves tokens when the steps can be foreseen."
      ]
    ],
    "refs": [
      [
        "Xu et al. · ReWOO, Abstract",
        "https://arxiv.org/pdf/2305.18323v1"
      ],
      [
        "Xu et al. · ReWOO, Figure 1 and Planner, Worker, Solver modules",
        "https://arxiv.org/pdf/2305.18323v1"
      ],
      [
        "Xu et al. · ReWOO, Figure 2 and Plan-Work-Solve paradigm",
        "https://arxiv.org/pdf/2305.18323v1"
      ],
      [
        "Xu et al. · ReWOO, limitations of foreseeable reasoning",
        "https://arxiv.org/pdf/2305.18323v1"
      ],
      [
        "Xu et al. · ReWOO, failure analysis",
        "https://arxiv.org/pdf/2305.18323v1"
      ],
      [
        "Xu et al. · ReWOO, cafe trajectory",
        "https://arxiv.org/pdf/2305.18323v1"
      ]
    ],
    "objective": "Predict what a ReWOO run does when a tool result differs from what the Planner assumed, and explain when writing the plan before any observation fails.",
    "scopeNote": "Plan and execute also separates a planner from an executor, but its executor reports results that the planner can use to revise the plan. ReWOO goes further: the Planner writes symbolic placeholder plans before seeing any tool observation, the Planner is not called again between tool results, and all evidence reaches the Solver only at the end. A plan that merely lists steps without placeholders, or a loop that asks the model what to do after each result, is not ReWOO.",
    "citations": [
      {
        "label": "Xu et al. · ReWOO, Abstract",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "p. 1, Abstract",
        "accessed": "2026-12-28",
        "sections": [
          "summary"
        ]
      },
      {
        "label": "Xu et al. · ReWOO, Figure 1 and Planner, Worker, Solver modules",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "p. 2, Figure 1 and Section 1, paragraphs on Planner, Worker, and Solver",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example"
        ]
      },
      {
        "label": "Xu et al. · ReWOO, Figure 2 and Plan-Work-Solve paradigm",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "pp. 3-4, Figure 2 and Section 2.1",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit"
        ]
      },
      {
        "label": "Xu et al. · ReWOO, limitations of foreseeable reasoning",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "pp. 8-9, Section 4, Limitations and Future Work",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Xu et al. · ReWOO, failure analysis",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "PDF pp. 12-13 (printed pp. 13-14), Appendix A.2",
        "accessed": "2026-12-28",
        "sections": [
          "limit"
        ]
      },
      {
        "label": "Xu et al. · ReWOO, cafe trajectory",
        "url": "https://arxiv.org/pdf/2305.18323v1",
        "format": "pdf",
        "version": "arXiv:2305.18323v1",
        "locator": "PDF p. 23 (printed p. 24), Appendix C.8, cafe recommendation trajectory",
        "accessed": "2026-12-28",
        "sections": [
          "example"
        ]
      }
    ]
  },
  {
    "id": "sandboxing",
    "title": "Sandboxing",
    "group": "Foundations",
    "summary": "Sandboxing constrains the execution environment in which an agent runs code, shell commands, or computer actions by enforcing technical limits on filesystem access, spawned processes, OS resources, and outbound network connectivity. Real sandboxes rely on OS-level isolation (such as macOS Seatbelt, Linux bubblewrap, or the Windows sandbox), containers, or remote virtual machines, and any directory, secret, or network destination explicitly left inside that boundary remains reachable by the agent and its child processes.",
    "example": "Illustration: A local coding agent is asked to fix a failing unit test in a project repository. Success means the test suite passes without modifying files outside the repository or exposing local credentials. Environment: a developer workstation running an OS-level workspace-write sandbox (such as Seatbelt on macOS or bubblewrap on Linux) with outbound network access disabled by default and an on-request approval policy. Inputs: the bug report, repository files inside the workspace root, and test output. Actions and permissions: the agent and any subprocesses it spawns (such as git or pytest) may read and edit files inside the workspace root, cannot modify home-directory dotfiles or sibling repositories, cannot reach external hosts, and must pause for approval before crossing those limits.",
    "fit": "Use OS-level, container, or remote-VM sandboxing whenever an agent runs generated code, shell commands, or computer actions on untrusted inputs or valuable host environments. A simpler alternative, such as fixed narrow read-only tool calls or manual approval of every command, fits low-volume workflows that do not need arbitrary code or shell execution, whereas sandboxing lets routine in-boundary actions proceed autonomously while containing mistakes and prompt-injected commands.",
    "limit": "A sandbox only enforces the isolation boundary it actually implements: an in-process interpreter such as smolagents LocalPythonExecutor or a host-process runner such as OpenHands Process sandbox is not a security boundary and can be bypassed or reach any file the host user can access. Even real OS or container sandboxes still expose whatever writable roots, mounted files, API keys, or allowlisted network hosts are placed inside them, and missing kernel prerequisites or switching to full-access mode removes isolation; stop and require container or remote-VM isolation before executing untrusted code, and avoid placing unnecessary credentials or open outbound network access inside the sandbox.",
    "related": [
      "tool-use",
      "human-in-the-loop",
      "agent"
    ],
    "caseRecord": "cliBot",
    "aliases": [
      "Execution isolation",
      "Agent sandbox"
    ],
    "revision": 1,
    "steps": [
      [
        "Inspect and edit inside workspace",
        "Actor: coding agent inside the workspace-write sandbox. Available information: repository source files and the failing test traceback. Decision and outcome: the agent reads the code and edits a source file inside the workspace root; because the write stays within the allowed directory, the sandbox permits it without prompting the user."
      ],
      [
        "Run tests as inherited subprocess",
        "Actor: coding agent spawning the local test runner. Available information: the updated workspace files and already-installed local dependencies. Decision and outcome: the sandbox enforces the same filesystem and network limits on the spawned test process, so the tests run locally and pass while any attempt to write outside the workspace is blocked by the OS."
      ],
      [
        "Hit network boundary on extra package",
        "Actor: coding agent attempting to fetch an uncached dependency. Available information: a package-install failure showing outbound network access is blocked inside the sandbox. Decision and outcome: the agent cannot reach the public internet on its own; under the on-request approval policy, the harness pauses and asks the user whether to approve a narrow exception or keep network access off."
      ],
      [
        "Verify and stop within boundary",
        "Actor: user and coding agent. Available information: the passing test run and a diff confined to the workspace root. Decision and outcome: the user declines the network escalation because the fix already passes with local dependencies, and the run stops cleanly without widening sandbox permissions."
      ]
    ],
    "refs": [
      [
        "OpenAI Developers: Sandbox (Codex documentation)",
        "https://developers.openai.com/codex/concepts/sandboxing"
      ],
      [
        "OpenAI: Running Codex safely at OpenAI",
        "https://openai.com/index/running-codex-safely/"
      ],
      [
        "Hugging Face smolagents: README (v1.26.2)",
        "https://raw.githubusercontent.com/huggingface/smolagents/v1.26.2/README.md"
      ],
      [
        "Hugging Face smolagents: Secure code execution tutorial",
        "https://huggingface.co/docs/smolagents/tutorials/secure_code_execution"
      ],
      [
        "OpenHands Docs: Process Sandbox",
        "https://docs.openhands.dev/openhands/usage/runtimes/local"
      ]
    ],
    "objective": "Identify which filesystem, process, and network permissions a sandbox restricts or leaves open, predict when an action crosses the sandbox boundary, and explain why an in-process interpreter or host-process runner is not a security boundary.",
    "scopeNote": "Sandboxing is an execution-isolation boundary, not an action interface or a pre-execution review policy. It differs from code execution (which teaches writing code as an action interface), computer use (which teaches acting through screenshots, clicks, and keystrokes), and guardrails or human-in-the-loop approvals (which inspect or pause actions before they run rather than containing what an executed process can touch). A mechanism labeled a sandbox is not a security boundary unless it enforces real process and OS isolation: Hugging Face smolagents explicitly warns that its AST-based LocalPythonExecutor is not a security sandbox and must not be used as a security boundary, and OpenHands notes that its Process sandbox runs on the host with no sandbox isolation.",
    "citations": [
      {
        "label": "OpenAI Developers: Sandbox (Codex documentation)",
        "url": "https://developers.openai.com/codex/concepts/sandboxing",
        "format": "web",
        "version": "Live documentation (checked 2026-12-28)",
        "locator": "Sections 'What the sandbox does', 'Prerequisites', 'How permissions work', and 'Configure defaults' (read-only, workspace-write, danger-full-access; on-request approval; macOS Seatbelt, Linux bubblewrap, Windows sandbox)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI: Running Codex safely at OpenAI",
        "url": "https://openai.com/index/running-codex-safely/",
        "format": "web",
        "version": "Published 2026-05-08",
        "locator": "Sections 'Sandboxing and approvals' and 'Network access' (technical execution boundary vs approval policy; managed network allowlist and blocked destinations)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Hugging Face smolagents: README (v1.26.2)",
        "url": "https://raw.githubusercontent.com/huggingface/smolagents/v1.26.2/README.md",
        "format": "web",
        "version": "v1.26.2 (2026-12-24)",
        "locator": "Lines 241-245 and Section 'Security' lines 268-274 (LocalPythonExecutor is not a security sandbox and must not be used as a security boundary)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Hugging Face smolagents: Secure code execution tutorial",
        "url": "https://huggingface.co/docs/smolagents/tutorials/secure_code_execution",
        "format": "web",
        "version": "Live documentation (checked 2026-12-28)",
        "locator": "Sections 'Our local Python executor' ('no local python sandbox can ever be completely secure'), 'Best practices for sandboxes', and 'Comparing security approaches' (snippet-only vs full-agent sandboxing and API key exposure)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenHands Docs: Process Sandbox",
        "url": "https://docs.openhands.dev/openhands/usage/runtimes/local",
        "format": "web",
        "version": "Live documentation (marked legacy V1 migration; checked 2026-12-28)",
        "locator": "Process Sandbox page ('This mode provides no sandbox isolation. The agent can read/write files your user account can access and execute commands on your host system.')",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "scalable-oversight",
    "title": "Scalable oversight",
    "group": "Foundations",
    "summary": "Scalable oversight studies how people can supervise systems on tasks they struggle to evaluate unaided.",
    "example": "Illustration: A team tests a review method on difficult reading questions. Specialists have already checked the answers. The reviewers cannot see that key.",
    "fit": "Test oversight where expert answers exist but ordinary reviewers struggle. Direct scoring is simpler when a program can verify every answer.",
    "limit": "Results on a test with known answers leave open how well the method works beyond expert ability.",
    "related": [
      "debate",
      "human-in-the-loop",
      "evaluator-optimizer",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [],
    "revision": 1,
    "steps": [
      [
        "Measure unaided review",
        "Reviewers answer a set of questions on their own. The team scores their answers against the specialist key."
      ],
      [
        "Add assistance",
        "Other reviewers receive the same questions and model-selected passages. They choose their own answers."
      ],
      [
        "Compare with the key",
        "The team checks which mistakes disappeared and which new ones appeared. It reports the difference for this task only."
      ]
    ],
    "refs": [
      [
        "Bowman et al. (Anthropic), Measuring Progress on Scalable Oversight for Large Language Models",
        "https://arxiv.org/pdf/2211.03540"
      ]
    ],
    "objective": "How can a team tell whether assistance improves human review?",
    "scopeNote": "An assistant can make a reviewer more confident while leaving errors undetected. A reference judgment helps separate confidence from accuracy.",
    "citations": [
      {
        "label": "Bowman et al. (Anthropic), Measuring Progress on Scalable Oversight for Large Language Models",
        "url": "https://arxiv.org/pdf/2211.03540",
        "format": "pdf",
        "version": "arXiv:2211.03540v2, 11 Nov 2022",
        "locator": "p. 1, abstract on the specialist and unaided human comparison",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "self-refine",
    "title": "Self-Refine",
    "group": "Patterns",
    "summary": "Self-Refine asks the same language model to draft an answer, critique it and revise it. The model sees earlier drafts and feedback from the current attempt. The loop stops when the feedback signals completion or the revision budget runs out.",
    "example": "This illustration adapts Figure 2 of the Self-Refine paper. A model drafts a function that adds the integers from 1 through a positive integer n. It can edit the draft but cannot execute it. Can its own feedback point to a way to avoid the loop?",
    "fit": "Try Self-Refine when the model can identify a specific weakness and suggest a change. A single draft is simpler when it already meets the requirements. Use an independent test when correctness depends on running the code.",
    "limit": "The model may overlook the same mistake during drafting and review. Getting 10 for one input cannot establish correctness for every input. Set a revision limit and flag any checks that still require execution.",
    "related": [
      "reflection",
      "evaluator-optimizer",
      "prompt-chaining"
    ],
    "caseRecord": null,
    "aliases": [
      "Iterative refinement with self-feedback"
    ],
    "revision": 2,
    "steps": [
      [
        "Draft",
        "The model writes a loop that adds one integer at a time. For n = 4, the function would add 1 + 2 + 3 + 4 to get 10."
      ],
      [
        "Give specific feedback",
        "The same model identifies the repeated addition in the loop and suggests replacing it with the formula n × (n + 1) ÷ 2."
      ],
      [
        "Revise with history",
        "The model sees the original request, its draft and its feedback together. It replaces the loop with the formula. For n = 4, the new expression gives 4 × 5 ÷ 2 = 10."
      ],
      [
        "Check and stop",
        "The model checks whether the draft still contains the loop. It stops when it sees no further change to make or reaches the revision limit. It returns the draft without claiming to have run it."
      ]
    ],
    "refs": [
      [
        "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "https://arxiv.org/pdf/2303.17651v2"
      ],
      [
        "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "https://arxiv.org/pdf/2303.11366v4"
      ]
    ],
    "objective": "Identify what a revision loses when feedback no longer names the faulty step or proposes a specific change.",
    "scopeNote": "Self-Refine keeps a revision history within one attempt. In Reflexion, the agent stores feedback in episodic memory for a later attempt. In an evaluator and optimizer workflow, a separate evaluator role checks the draft against a rubric.",
    "citations": [
      {
        "label": "Madaan et al. · Self-Refine: Iterative Refinement with Self-Feedback",
        "url": "https://arxiv.org/pdf/2303.17651v2",
        "format": "pdf",
        "version": "arXiv:2303.17651v2, 25 May 2023",
        "locator": "p. 1, abstract. p. 2, Figure 1 on the feedback loop. p. 3, Figure 2 on code optimization and Algorithm 1. p. 4, Section 2 on specific feedback, refinement history and stopping conditions.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Shinn et al. · Reflexion: Language Agents with Verbal Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2303.11366v4",
        "format": "pdf",
        "version": "arXiv:2303.11366v4, 10 Oct 2023",
        "locator": "p. 1, abstract. p. 4, Figure 2 and Algorithm 1 on storing self-reflection. p. 5, Section 3 on memory and the next trial.",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "semantic-caching",
    "title": "Semantic caching",
    "group": "Foundations",
    "summary": "Semantic caching reuses a previous answer when a new request has the same meaning and the answer still applies. A common approach represents requests as vectors, retrieves a similar earlier question and checks whether its answer is suitable for reuse.",
    "example": "Illustration: A museum assistant answers public questions about opening hours. The team caches only approved public information and records the museum branch, date and schedule version with each answer.",
    "fit": "Semantic caching helps when many people ask the same public question in different words. An exact lookup is simpler when requests already have stable keys such as a product ID and a date.",
    "limit": "Similar wording can hide opposite meanings. Check important details and invalidate entries when the source changes. Keep personal answers out of a shared public cache.",
    "related": [
      "memory",
      "tool-use",
      "agent",
      "routing"
    ],
    "caseRecord": null,
    "aliases": [
      "Semantic cache"
    ],
    "revision": 1,
    "steps": [
      [
        "Store an answer",
        "The assistant answers “When does the East Gallery open on Saturday?” from schedule version 4 and saves the answer with its source."
      ],
      [
        "Find a candidate",
        "Another visitor asks “What time can I enter the East Gallery this Saturday?” A similarity search retrieves the earlier question."
      ],
      [
        "Check the details",
        "The application verifies that the gallery, date and type of admission are the same. A question about closing time would require a different answer."
      ],
      [
        "Check freshness",
        "The active schedule is still version 4. The assistant may reuse the public answer for this date."
      ],
      [
        "Answer or refresh",
        "The assistant returns the approved time. If the question or schedule fails a check, it looks up the current schedule instead."
      ]
    ],
    "refs": [
      [
        "Fu & Feng (2023): GPTCache: An Open-Source Semantic Cache for LLM Applications Enabling Faster Answers and Cost Savings",
        "https://aclanthology.org/2023.nlposs-1.24.pdf"
      ],
      [
        "Redis Blog (Wallace, 2026): What is semantic caching? Guide to faster, smarter LLM apps",
        "https://redis.io/blog/what-is-semantic-caching/"
      ]
    ],
    "objective": "Decide whether a similar question can reuse a cached answer when the source material changes.",
    "scopeNote": "An exact cache compares keys. A semantic cache can recognize a paraphrase. This lesson concerns reuse of a complete answer. Prompt caching instead reuses processing of shared input while the model generates an answer.",
    "citations": [
      {
        "label": "Fu & Feng (2023): GPTCache: An Open-Source Semantic Cache for LLM Applications Enabling Faster Answers and Cost Savings",
        "url": "https://aclanthology.org/2023.nlposs-1.24.pdf",
        "format": "pdf",
        "version": "NLP-OSS 2023 (EMNLP 2023), pp. 212-218",
        "locator": "Figure 1 and Section 3, pp. 214–215 (PDF pp. 3–4), cache architecture. Section 5, p. 216 (PDF p. 5), opposite meanings in search results.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Redis Blog (Wallace, 2026): What is semantic caching? Guide to faster, smarter LLM apps",
        "url": "https://redis.io/blog/what-is-semantic-caching/",
        "format": "web",
        "version": "Published 2026-01-20",
        "locator": "How semantic caching works, similarity lookup. FAQs about semantic caching, paragraph on invalidating entries when a price or FAQ changes.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "sleep-time-compute",
    "title": "Sleep-time compute",
    "group": "Foundations",
    "summary": "Sleep-time compute uses spare time before a question arrives to process context that is already available. An agent might organize a collection of documents or derive useful notes so that a later answer needs less work while the user waits.",
    "example": "Illustration: A research assistant may read a public collection of meeting minutes. Staff often ask which decisions remain open. A small background budget allows the assistant to prepare notes after each meeting.",
    "fit": "Prepare context in advance when repeated questions are predictable and users benefit from a shorter wait. For an isolated document and an unpredictable question, wait for the request and examine the document once.",
    "limit": "Earlier work still consumes compute. A guess about future needs can be wrong, and a summary can omit important details. Count preparation costs as well as response time, and retain a path to the original source.",
    "related": [
      "memory",
      "persistent",
      "reflection",
      "proactive"
    ],
    "caseRecord": null,
    "aliases": [
      "Sleep-time scaling"
    ],
    "revision": 1,
    "steps": [
      [
        "Identify reusable context",
        "The assistant records the current version of the approved minutes and checks whether it already has notes for that version."
      ],
      [
        "Prepare between questions",
        "While no request is pending, it lists unresolved decisions and records the source paragraph for each one."
      ],
      [
        "Stop at the budget",
        "The assistant saves the notes when it finishes or reaches its limit. It marks any sections it did not review."
      ],
      [
        "Receive the question",
        "A staff member asks which decisions remain open. The assistant checks that the minutes have not changed and that the relevant sections were covered."
      ],
      [
        "Check and answer",
        "The assistant verifies its notes against the cited paragraphs and responds. For uncovered or outdated sections it consults the minutes directly."
      ]
    ],
    "refs": [
      [
        "Lin, Snell, Wang, Packer, Wooders, Stoica, and Gonzalez, Sleep-time Compute: Beyond Inference Scaling at Test-time",
        "https://arxiv.org/pdf/2504.13171"
      ]
    ],
    "objective": "Decide whether preparing notes in advance is worthwhile, given the likelihood of related follow-up questions.",
    "scopeNote": "The defining choice is when to spend the effort. Test-time reasoning works on a known question. Sleep-time work anticipates a question that has yet to arrive. Saving raw conversation history alone does not perform that extra reasoning.",
    "citations": [
      {
        "label": "Lin, Snell, Wang, Packer, Wooders, Stoica, and Gonzalez, Sleep-time Compute: Beyond Inference Scaling at Test-time",
        "url": "https://arxiv.org/pdf/2504.13171",
        "format": "pdf",
        "version": "arXiv:2504.13171v1 (2025-04-17)",
        "locator": "Abstract, p. 1, and Sections 2–3, pp. 3–4, on processing prior context. Section 5.4, p. 9, on predictability. Section 7, p. 13, on limitations and allocation.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "spec-driven-development",
    "title": "Spec-driven development",
    "group": "Patterns",
    "summary": "Spec-driven development (SDD) is a coding-agent workflow in which a written, human-reviewed specification persists in the repository as the shared source of truth across implementation. Instead of prompting an agent directly for code, engineers and agents collaborate through gated phases that separate behavioral intent (requirements and acceptance criteria) from technical design (architecture, stack, and constraints) and discrete, verifiable tasks. Implementations vary in how long the specification remains authoritative, from spec-first (guiding one delivery) to spec-anchored (kept for ongoing maintenance) and spec-as-source (where humans edit only the specification and regenerate code).",
    "example": "Illustration: An engineer adding CSV invoice export with role-based permissions to an existing billing service starts by prompting the coding agent to draft a requirements specification covering user journeys and acceptance criteria without naming libraries. During human review, the engineer spots a missing compliance rule and adds an acceptance criterion requiring tax identifiers to be redacted for non-admin roles. Next, the agent generates a technical plan referencing the service's existing PostgreSQL schema, streaming HTTP response pattern, and test suite, which the engineer approves. The agent decomposes the plan into isolated tasks (query filter, redaction helper, streaming endpoint, role-based tests) and implements them one by one against the tests. When a product manager later requests UTF-8 byte-order-mark support for spreadsheet compatibility, the engineer updates the specification first so the plan, task list, and tests stay aligned before the agent updates the code.",
    "fit": "Write a specification when several people or agents must agree on behavior across changes. A small, localized fix with a clear regression test may need only a short issue and that test.",
    "limit": "Adds upfront authoring and document-review overhead that is disproportionate for small bug fixes, quick exploratory prototypes, or trivial edits. Verbose, repetitive generated Markdown files can cause review fatigue, and large specification documents can create a false sense of control when coding agents miss instructions inside long contexts or when teams let code diverge from the specification after initial delivery.",
    "related": [
      "plan-and-execute",
      "human-in-the-loop",
      "evaluator-optimizer",
      "prompt-chaining"
    ],
    "caseRecord": null,
    "aliases": [
      "SDD",
      "Specification-driven development"
    ],
    "revision": 1,
    "steps": [
      [
        "Author the specification",
        "Capture user journeys, desired outcomes, and verifiable acceptance criteria in a persistent project document, focusing on what to build and why while keeping framework and implementation details out of the initial contract."
      ],
      [
        "Review and refine before planning",
        "Pause at an explicit human checkpoint to critique the draft specification, resolve ambiguities, and add missing edge cases, security policies, or compliance rules before any design or code is generated."
      ],
      [
        "Translate into a technical plan",
        "Supply the target stack, architecture patterns, legacy integration constraints, and testing strategy so the coding agent produces a technical design grounded in the approved specification, then review and approve the plan."
      ],
      [
        "Decompose into testable tasks",
        "Break the specification and technical plan into small, isolated tasks with clear dependencies and completion criteria so each change can be implemented, tested, and reviewed in focused increments."
      ],
      [
        "Implement, verify, and evolve the spec",
        "Have the coding agent execute tasks against the acceptance criteria and automated checks, iterating until the implementation converges; when requirements shift or gaps emerge, update the specification first and propagate the change through the plan and tasks instead of patching code out of band."
      ]
    ],
    "refs": [
      [
        "GitHub Blog (Den Delimarsky) · Spec-driven development with AI: Get started with a new open source toolkit",
        "https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/"
      ],
      [
        "GitHub · Spec Kit (github/spec-kit)",
        "https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/README.md"
      ],
      [
        "Birgitta Böckeler (martinfowler.com) · Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl",
        "https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html"
      ],
      [
        "Kiro Docs · Specs",
        "https://kiro.dev/docs/specs/"
      ]
    ],
    "objective": "Trace how a coding agent works from a persistent written specification (requirements, technical plan, and task breakdown), identify where humans review and refine artifacts before and during implementation, explain how requirement changes flow through the specification first, and judge when a spec-first workflow outperforms ad-hoc prompting or ephemeral planning.",
    "scopeNote": "A plan lists how to do the work. A specification describes what the software should do and how to check it. In a spec-first workflow the document guides the initial delivery. Teams that keep the specification authoritative also update it when requirements change.",
    "citations": [
      {
        "label": "GitHub Blog (Den Delimarsky) · Spec-driven development with AI: Get started with a new open source toolkit",
        "url": "https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/",
        "format": "web",
        "version": "Published 2025-09-02",
        "locator": "Sections 'What is spec-driven development?', 'What is the spec-driven process with Spec Kit?', 'Why this works', and '3 places this approach works really well'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "GitHub · Spec Kit (github/spec-kit)",
        "url": "https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/README.md",
        "format": "web",
        "version": "v1.5.1 / commit 571736d (2026-12-22)",
        "locator": "Section 'Spec-Driven Development' (constitution, specify, plan, tasks, implement, converge workflow) and companion spec-driven.md section 'Core Principles'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote"
        ]
      },
      {
        "label": "Birgitta Böckeler (martinfowler.com) · Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl",
        "url": "https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html",
        "format": "web",
        "version": "Published 2025-10-15",
        "locator": "Sections 'Definition' (spec-first, spec-anchored, spec-as-source), 'What is a spec?', and 'Observations and questions' ('One workflow to fit all sizes?', 'Reviewing markdown over reviewing code?', 'False sense of control?')",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      },
      {
        "label": "Kiro Docs · Specs",
        "url": "https://kiro.dev/docs/specs/",
        "format": "web",
        "version": "Updated 2026-12-15",
        "locator": "Sections 'Core Structure' (requirements.md, design.md, tasks.md), 'Three-Phase Workflow', 'Task Execution', and 'Types of Specs'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      }
    ]
  },
  {
    "id": "speculative-execution",
    "title": "Speculative execution",
    "group": "Patterns",
    "summary": "Speculative execution starts work on a predicted next action while the agent is still deciding. The result is provisional. If the decision matches the prediction, the agent can use the result and save time. A wrong guess costs extra work.",
    "example": "Illustration: A support assistant has permission to read a local snapshot of the current customer’s orders. While the assistant decides which order the customer means, a faster model predicts a lookup for order 42. Neither model has permission to modify an order.",
    "fit": "Overlap a slow lookup with a decision when likely guesses are accurate and spare capacity is available. For fast calls, uncertain predictions or externally visible writes, wait for the decision.",
    "limit": "Even an idempotent write changes state the first time. A later reversal cannot erase an already delivered message. Keep speculative work isolated, respect existing permissions and discard stale results. A cache hit alone cannot establish that data is still valid.",
    "related": [
      "parallelization",
      "tool-use",
      "react",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Speculative actions",
      "Speculative action execution"
    ],
    "revision": 1,
    "steps": [
      [
        "Predict a read",
        "The faster model predicts a lookup for order 42 in the current account."
      ],
      [
        "Check the boundary",
        "The application checks the account, read permission and snapshot version. It allows one local lookup and keeps its result private."
      ],
      [
        "Compare the decision",
        "The assistant chooses order 42. The application checks the operation, arguments, account and snapshot version against the prediction."
      ],
      [
        "Use or discard",
        "The details match, so the application returns the cached result. A mismatch would require discarding it and performing the chosen lookup."
      ],
      [
        "Stop at the boundary",
        "The assistant answers from the matching record. It may neither issue a refund nor change the order."
      ]
    ],
    "refs": [
      [
        "Ye et al. · Speculative Actions: A Lossless Framework for Faster Agentic Systems",
        "https://arxiv.org/pdf/2510.04371"
      ],
      [
        "Leviathan, Kalman, and Matias · Fast Inference from Transformers via Speculative Decoding",
        "https://arxiv.org/pdf/2211.17192"
      ]
    ],
    "objective": "Decide whether to start a predicted action, reuse its result or discard it and run the chosen action normally.",
    "scopeNote": "This lesson considers a conservative design for overlapping agent actions. Speculative decoding predicts tokens inside a model. Here the prediction concerns a whole operation with arguments. We restrict guesses to authorized, isolated work whose result can be discarded without changing the outside world.",
    "citations": [
      {
        "label": "Ye et al. · Speculative Actions: A Lossless Framework for Faster Agentic Systems",
        "url": "https://arxiv.org/pdf/2510.04371",
        "format": "pdf",
        "version": "arXiv:2510.04371v2 [cs.AI], 23 Apr 2026",
        "locator": "Abstract and introduction, pp. 1–3. Side-effect assumptions, p. 4. Algorithm 1, p. 5, parallel predictions and validation.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Leviathan, Kalman, and Matias · Fast Inference from Transformers via Speculative Decoding",
        "url": "https://arxiv.org/pdf/2211.17192",
        "format": "pdf",
        "version": "arXiv:2211.17192v2 [cs.LG], 18 May 2023",
        "locator": "p. 1, Abstract and Section 1 (speculative execution; branch prediction; unchanged output distribution); p. 2, Section 2.1 (approximation model drafts tokens, target model evaluates in parallel, rejected guesses corrected); p. 3, Section 2.3 (speculative sampling acceptance and discarding rejected computation); p. 8, Section 6 (latency improved through increased concurrency at the cost of more arithmetic operations)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote"
        ]
      }
    ]
  },
  {
    "id": "spotlighting",
    "title": "Spotlighting",
    "group": "Foundations",
    "summary": "Spotlighting marks the origin of untrusted text so a model can distinguish material to process from instructions to follow.",
    "example": "Illustration: An assistant may summarize a customer email for a support worker. It has no permission to change an account.",
    "fit": "Use source markers when combining instructions and documents. For a single fixed field, a parser may suffice.",
    "limit": "A model may ignore the markers. Keep authorization checks separate from text processing.",
    "related": [
      "agent",
      "tool-use",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Spotlighting defense"
    ],
    "revision": 1,
    "steps": [
      [
        "Mark the input",
        "The application surrounds the customer email with delimiters and identifies it as quoted material."
      ],
      [
        "Read in context",
        "The model sees a request to close the account inside the marked email. The worker asked only for a summary."
      ],
      [
        "Report the request",
        "The assistant reports that the customer wants closure. The account remains open."
      ]
    ],
    "refs": [
      [
        "Hines, Lopez, Hall, Zarfati, Zunger, and Kiciman (Microsoft), Defending Against Indirect Prompt Injection Attacks With Spotlighting",
        "https://arxiv.org/pdf/2403.14720"
      ]
    ],
    "objective": "What should an assistant do with a request inside a document?",
    "scopeNote": "A marker gives the model a cue. It cannot enforce permissions on the tools available to the model.",
    "citations": [
      {
        "label": "Hines, Lopez, Hall, Zarfati, Zunger, and Kiciman (Microsoft), Defending Against Indirect Prompt Injection Attacks With Spotlighting",
        "url": "https://arxiv.org/pdf/2403.14720",
        "format": "pdf",
        "version": "arXiv:2403.14720v1, 20 Mar 2024",
        "locator": "p. 1, abstract and section 3 on delimiting",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "structured-outputs",
    "title": "Structured outputs",
    "group": "Foundations",
    "summary": "When can an application treat a model reply as a record? Structured outputs constrain the shape of a completed, non-refusal response to a declared schema. A strict tool schema can apply the same kind of constraint to arguments. Before parsing the proposed record, check separately that generation finished and that the model did not refuse.",
    "example": "Illustration. An invoice assistant can send a draft to an accounts queue or flag it for review. It cannot pay invoices. The application requests a structured response with an integer amount_cents and a route of accounts or review. The invoice register shows 12,850 cents.",
    "fit": "Use a schema when another program must route records or consume typed arguments. A short explanation written for a person usually needs only plain text.",
    "limit": "Refusal messages can fall outside the requested schema. A completed record can also contain a plausible but incorrect amount. On a mismatch, hold the invoice for review. Always check authorization and prior processing before taking an action that changes external state.",
    "related": [
      "tool-use",
      "prompt-chaining",
      "routing",
      "agent"
    ],
    "caseRecord": null,
    "aliases": [
      "Schema-constrained outputs"
    ],
    "revision": 2,
    "steps": [
      [
        "Request a record",
        "The application supplies the supported strict schema and the invoice. The model proposes a record for the accounts queue."
      ],
      [
        "Check completion",
        "For this direct Chat Completions response, the application expects finish_reason to be stop. A length cutoff or content filter ends the automatic path. In the Responses API, require status completed and check incomplete_details when the status is incomplete. Never parse a partial record."
      ],
      [
        "Check for refusal",
        "In Chat Completions, check message.refusal even when finish_reason is stop. In the Responses API, inspect the output message’s content items for type refusal. A refusal ends this route without parsing a record. Here no refusal is present."
      ],
      [
        "Validate the record",
        "The application confirms the expected text is present, parses it as JSON and checks the required fields. Missing, invalid or unexpected content goes to review. Here the amount is 12850 and the route is accounts."
      ],
      [
        "Check the decision",
        "The amount matches the register. The application verifies that the assistant may route this invoice and adds the draft to the accounts queue. It stops without issuing a payment."
      ]
    ],
    "refs": [
      [
        "OpenAI, Introducing Structured Outputs in the API",
        "https://openai.com/index/introducing-structured-outputs-in-the-api/"
      ],
      [
        "OpenAI API documentation, Structured model outputs",
        "https://developers.openai.com/api/docs/guides/structured-outputs"
      ]
    ],
    "objective": "Distinguish a completed record from a refusal or truncated reply, then identify which checks must still run before the application routes an invoice.",
    "scopeNote": "JSON mode concerns JSON syntax. A strict schema can also require an integer amount and a specific set of routing labels. Neither the type of an amount nor the presence of a routing label proves that an invoice is correct or that payment is authorized.",
    "citations": [
      {
        "label": "OpenAI, Introducing Structured Outputs in the API",
        "url": "https://openai.com/index/introducing-structured-outputs-in-the-api/",
        "format": "web",
        "version": "August 6, 2024",
        "locator": "“Safe Structured Outputs”, first two paragraphs and the example JSON showing message.refusal together with finish_reason set to stop. See also “How to use Structured Outputs” for strict tool arguments.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "limit"
        ]
      },
      {
        "label": "OpenAI API documentation, Structured model outputs",
        "url": "https://developers.openai.com/api/docs/guides/structured-outputs",
        "format": "web",
        "version": "OpenAI API guide, web edition consulted December 28, 2026",
        "locator": "“Structured Outputs vs JSON mode” comparison and “Refusals with Structured Outputs”, including the Responses and Chat Completions JSON examples. The Python error-handling examples check incomplete_details.reason for max_output_tokens and finish_reason for length.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "subagents",
    "title": "Subagents",
    "group": "Patterns",
    "summary": "How can a coding agent investigate a large test log without carrying the whole log into its next decision? A subagent is a worker that handles a delegated task in its own context. The lead specifies what evidence it wants back, such as a short summary or a link to the full report.",
    "example": "Illustration: A lead coding agent is investigating why a build fails and expects the test suite to print thousands of lines. It writes a delegation message asking a subagent to run the suite and report only the failing tests with their error messages. The subagent starts with a fresh context that does not include the lead's conversation history, runs the suite, and accumulates the full log, stack traces, and file reads in its own window. It returns a short summary naming two failing tests and their errors. The lead reads that summary and never sees the full log. Later the lead needs the exact warning printed just before the first failure, which the summary omitted. Because that detail stayed in the subagent's context, the lead must resume the subagent, read its saved transcript, or rerun the suite, which shows both the benefit and the cost of the summary boundary.",
    "fit": "Delegate a self-contained investigation if intermediate logs are large and a compact result will suffice. For a quick lookup or frequent back-and-forth, keep the work in the main conversation.",
    "limit": "A short report can omit crucial details. Specify required evidence and retain an accessible reference to the log. If the lead needs details it cannot recover, pause the diagnosis until it can check them.",
    "related": [
      "supervisor",
      "orchestrator-workers",
      "handoff",
      "parallelization"
    ],
    "caseRecord": "claudeResearch",
    "aliases": [
      "Subagent"
    ],
    "revision": 1,
    "steps": [
      [
        "Scope the delegation",
        "The lead asks a fresh worker to run the suite in a test environment, report failing test names and messages, and leave the source files unchanged."
      ],
      [
        "Work in a separate window",
        "The subagent starts in its own fresh, isolated context window and performs the searches, file reads, test runs, and tool calls there, so those intermediate tokens stay out of the lead agent's context."
      ],
      [
        "Condense the return",
        "The subagent ends with a final message that contains the result in the requested format. Only that condensed result returns to the lead. For large artifacts such as code or reports, the subagent can store the output in a file and return a lightweight reference instead."
      ],
      [
        "Continue from the summary",
        "The lead checks the two failures against the report. It can ask for the saved log if it needs more detail."
      ],
      [
        "Compare with inline work",
        "If the task is quick and targeted, needs frequent back-and-forth, or shares significant context with other phases, the lead keeps the work in its own conversation instead of paying the extra prompt, token, and latency cost of a separate subagent."
      ]
    ],
    "refs": [
      [
        "Anthropic Engineering, How we built our multi-agent research system",
        "https://www.anthropic.com/engineering/multi-agent-research-system"
      ],
      [
        "Claude Code Docs, Create custom subagents",
        "https://code.claude.com/docs/en/sub-agents"
      ],
      [
        "LangChain Docs, Subagents",
        "https://docs.langchain.com/oss/python/langchain/multi-agent/subagents"
      ]
    ],
    "objective": "Explain how a subagent's separate context window keeps intermediate searches, file reads, and tool logs out of the lead agent, identify what information a condensed return can omit, and decide when delegation isolates useful work and when it loses needed detail or costs more than doing the work inline.",
    "scopeNote": "A separate context can start with a copy of earlier messages. In Claude Code a fork inherits the parent conversation, while a non-fork subagent starts with a fresh context and a task prompt. The starting history and the result returned at the end are separate decisions. A supervisor coordinates the work, and a handoff transfers control of the conversation.",
    "citations": [
      {
        "label": "Anthropic Engineering, How we built our multi-agent research system",
        "url": "https://www.anthropic.com/engineering/multi-agent-research-system",
        "format": "web",
        "version": "Published Jun 13, 2025 (Engineering); served at anthropic.com/research/multi-agent-research-system when accessed",
        "locator": "Sections 'Benefits of a multi-agent system' (paragraphs on subagents operating in parallel with their own context windows, token usage of about 4x and 15x, and domains needing shared context), 'Architecture overview for Research' (orchestrator-worker pattern; subagents return findings to the lead), 'Prompt engineering and evaluations for research agents' (Teach the orchestrator how to delegate; Scale effort to query complexity), and Appendix ('Long-horizon conversation management'; 'Subagent output to a filesystem to minimize the game of telephone')",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Claude Code Docs, Create custom subagents",
        "url": "https://code.claude.com/docs/en/sub-agents",
        "format": "web",
        "version": "Claude Code documentation page, dateModified 2026-12-28, accessed 2026-12-28",
        "locator": "Sections “How forks differ from other subagents” (Context row), “What loads at startup”, “Resume subagents” and “Choose between subagents and main conversation”.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "LangChain Docs, Subagents",
        "url": "https://docs.langchain.com/oss/python/langchain/multi-agent/subagents",
        "format": "web",
        "version": "LangChain Python OSS documentation, dateModified 2026-12-15, accessed 2026-12-28",
        "locator": "Opening paragraphs under 'Subagents' (supervisor coordinates subagents as tools; context isolation in a clean context window); 'Key characteristics'; 'Context engineering' subsections 'Subagent inputs' (isolated vs forked) and 'Subagent outputs'",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "test-time-scaling",
    "title": "Test-time compute scaling",
    "group": "Foundations",
    "summary": "Test-time compute scaling spends extra computation while answering a prompt, with the model weights held fixed. An agent can sample independent candidates, revise an earlier answer or use a verifier to guide its search. More computation can help only if the process finds better answers and selects them reliably.",
    "example": "Illustration: A coding agent must patch a failing repository issue under a fixed budget of 16 candidate generations. On a routine one-file bug where its first patch nearly passes the test suite, the agent allocates most of the budget to sequential revisions that fix the remaining assertion failures. On a harder cross-module bug where initial patches fail broadly, it switches to parallel independent sampling plus step-level verification to explore distinct root-cause hypotheses, runs the automated unit-test suite to filter candidates, and commits the first verified passing patch or stops cleanly at the 16-generation cap.",
    "fit": "Use extra attempts when errors are costly and a reliable check can distinguish candidate answers. One pass is simpler for a routine task that already meets its quality target.",
    "limit": "A larger candidate set can contain a good answer even when a weak selection rule rarely picks it. Check the final selected answers under the same time and cost limits. Stop when additional attempts stop improving those results.",
    "related": [
      "parallelization",
      "evaluator-optimizer",
      "reflection",
      "routing"
    ],
    "caseRecord": null,
    "aliases": [
      "Inference-time scaling",
      "Test-time scaling",
      "Inference compute scaling"
    ],
    "revision": 1,
    "steps": [
      [
        "Estimate difficulty and set budget",
        "Gauge how hard the prompt is relative to the base model's capabilities and fix a hard inference budget in generations, tokens, or latency before expanding work."
      ],
      [
        "Choose allocation strategy",
        "Match the compute allocation to prompt difficulty: favor sequential iterative revisions when initial drafts are likely on the right track, and shift toward parallel sampling or verifier-guided search when harder prompts require exploring diverse high-level strategies."
      ],
      [
        "Generate candidate trajectories",
        "Produce independent candidate solutions, search branches, or sequential revisions under the chosen parallel-to-sequential ratio while tracking spend against the budget cap."
      ],
      [
        "Score and filter with a verifier",
        "Evaluate generated candidates with the strongest available verifier, such as automated unit tests, a formal proof checker, or a process reward model, to separate rare correct answers from plausible errors."
      ],
      [
        "Commit verified winner or stop",
        "Return the verified winning candidate once acceptance criteria pass, or halt at the compute cap and escalate when no candidate clears verification."
      ]
    ],
    "refs": [
      [
        "Snell et al. · Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
        "https://arxiv.org/pdf/2408.03314"
      ],
      [
        "Brown et al. · Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
        "https://arxiv.org/pdf/2407.21787"
      ],
      [
        "Lin et al. · Sleep-time Compute: Beyond Inference Scaling at Test-time",
        "https://arxiv.org/pdf/2504.13171"
      ]
    ],
    "objective": "Allocate a fixed inference compute budget across parallel sampling, search, and sequential revision based on prompt difficulty, and explain why final accuracy gains depend on verifier precision rather than sample coverage alone.",
    "scopeNote": "Repeated sampling is one approach. Sequential revision instead uses an earlier attempt to shape the next one. Compute-optimal allocation asks which strategy and budget work best for a given problem. Training changes the model before the request.",
    "citations": [
      {
        "label": "Snell et al. · Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
        "url": "https://arxiv.org/pdf/2408.03314",
        "format": "pdf",
        "version": "arXiv:2408.03314v1 (2024-08-06)",
        "locator": "Abstract, p. 1. Figure 5, p. 11, compares independent parallel sampling with sequential revision. Section 5 discusses the effect of difficulty.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit",
          "example"
        ]
      },
      {
        "label": "Brown et al. · Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
        "url": "https://arxiv.org/pdf/2407.21787",
        "format": "pdf",
        "version": "arXiv:2407.21787v3 (2024-12-30)",
        "locator": "pp. 1-3, 8, 10, 12 (Abstract; Sections 1, 3, 4, 5; Figures 1, 5, 7)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Lin et al. · Sleep-time Compute: Beyond Inference Scaling at Test-time",
        "url": "https://arxiv.org/pdf/2504.13171",
        "format": "pdf",
        "version": "arXiv:2504.13171v1 (2025-04-17)",
        "locator": "pp. 1-2, 13 (Abstract; Figure 1; Section 7 Discussion and Limitations)",
        "accessed": "2026-12-28",
        "sections": [
          "scopeNote",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "tool-design",
    "title": "Tool design",
    "group": "Foundations",
    "summary": "Tool design determines which actions an agent can request, what inputs it must supply and what evidence it gets back.",
    "example": "Illustration: A support assistant can look up orders for one signed-in customer. It needs the delivery date of a blue jacket.",
    "fit": "Offer a focused search for large catalogs. A short list is simpler for a handful of records.",
    "limit": "A short response can hide another match. Indicate when more results are available.",
    "related": [
      "tool-use",
      "agent",
      "react",
      "routing"
    ],
    "caseRecord": null,
    "aliases": [
      "Agent tool design",
      "Tool interface design",
      "Writing tools for agents"
    ],
    "revision": 1,
    "steps": [
      [
        "Narrow the query",
        "The assistant asks the order tool for jackets in the customer’s recent purchases."
      ],
      [
        "Read the result",
        "The tool returns a short list with item names, colors, dates and order references."
      ],
      [
        "Choose a match",
        "Only one entry is blue. The assistant reports its delivery date and stops without changing the order."
      ]
    ],
    "refs": [
      [
        "Anthropic Engineering: Writing effective tools for agents — with agents",
        "https://www.anthropic.com/research/writing-tools-for-agents"
      ]
    ],
    "objective": "What should a search tool return before the agent chooses an order?",
    "scopeNote": "Renaming a tool may help selection. It leaves the agent with the same problem if every call still returns thousands of irrelevant rows.",
    "citations": [
      {
        "label": "Anthropic Engineering: Writing effective tools for agents — with agents",
        "url": "https://www.anthropic.com/research/writing-tools-for-agents",
        "format": "web",
        "version": "Published Sep 11, 2025",
        "locator": "Principles for writing effective tools, especially Returning meaningful context from your tools",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "tool-search",
    "title": "Tool search",
    "group": "Foundations",
    "summary": "Should an agent see every tool definition before it starts? Tool search lets the model request relevant definitions from a catalog as a task unfolds. The application can keep a small core visible and defer loading less common tools until a search matches them.",
    "example": "Illustration: An operations assistant can reach 60 tools across issue tracking, chat, monitoring, and log servers. The application keeps three core tools loaded (create_issue, post_message, and read_file) and marks the other 57 deferred. Asked to find why checkout errors rose overnight, the model searches for monitoring and log tools, the search returns query_metrics and search_logs, and only those two definitions are loaded. The model calls query_metrics, then search_logs, and reports the spike. If the log tool were named ingest_sink with the description Execute sink operation, the search for logs might miss it, and the model would need a broader search or would report that it could not find a log tool.",
    "fit": "Search helps when most tasks need only a small part of a large catalog. If nearly every request uses the same few tools, load those definitions at the start and skip the search.",
    "limit": "A vague name or description can hide a relevant tool. If a broader query still finds no match, report what could not be checked. An empty search result says nothing about the state of the system being investigated.",
    "related": [
      "tool-use",
      "agent",
      "memory"
    ],
    "caseRecord": null,
    "aliases": [
      "Dynamic tool discovery"
    ],
    "revision": 1,
    "steps": [
      [
        "Choose the core",
        "The application keeps frequent tools visible and defers the monitoring and log definitions."
      ],
      [
        "Identify the gap",
        "The assistant needs overnight checkout metrics. Its visible tools cannot answer the question."
      ],
      [
        "Search the catalog",
        "The assistant searches for monitoring and logging operations. The service returns query_metrics and search_logs."
      ],
      [
        "Load the matches",
        "The model receives the two matching definitions and can inspect their required arguments."
      ],
      [
        "Check and report",
        "The application checks read access and the time range before running each lookup. The assistant reports the spike without changing the service."
      ]
    ],
    "refs": [
      [
        "Anthropic · Tool search tool",
        "https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool"
      ],
      [
        "Anthropic Engineering · Introducing advanced tool use on the Claude Developer Platform",
        "https://www.anthropic.com/engineering/advanced-tool-use"
      ],
      [
        "OpenAI · Tool search",
        "https://developers.openai.com/api/docs/guides/tools-tool-search"
      ]
    ],
    "objective": "Given a tool catalog and a task, decide which tool definitions should stay loaded and which should be deferred, trace how a search loads only matching definitions, and predict when an extra search step, a missed tool, or a cache invalidation makes loading every definition up front the simpler choice.",
    "scopeNote": "Search determines which definitions the model can see. Calling a tool is a separate step in which the application must check permission and arguments. In Anthropic’s API, the application still sends deferred definitions to the server so it can search the catalog.",
    "citations": [
      {
        "label": "Anthropic · Tool search tool",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool",
        "format": "web",
        "version": "Claude Platform documentation, no page date shown (accessed 2026-12-28); variant types tool_search_tool_regex_20251119 and tool_search_tool_bm25_20251119",
        "locator": "Introduction, paragraphs on context bloat and tool selection accuracy; sections: How tool search works; Tool definition (Deferred tool loading); Response format (Understanding the response; Continuing the conversation); Custom tool search implementation; Error handling (Common mistakes: Claude doesn't find expected tools); Prompt caching; Limits and best practices (Limits; When to use tool search; Optimization tips); Usage",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      },
      {
        "label": "Anthropic Engineering · Introducing advanced tool use on the Claude Developer Platform",
        "url": "https://www.anthropic.com/engineering/advanced-tool-use",
        "format": "web",
        "version": "Published Nov 24, 2025 (Engineering; URL redirects to anthropic.com/research/advanced-tool-use)",
        "locator": "Tool Search Tool, “Our solution” and “How the Tool Search Tool works”, including the defer_loading example.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Tool search",
        "url": "https://developers.openai.com/api/docs/guides/tools-tool-search",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28); Responses API support stated for gpt-5.4 and later models",
        "locator": "Introduction; sections: Use namespaces where possible; Tool search types; Advanced usage (Understand what gets loaded; Tool search and caching); Agents API (Choose a function loading strategy)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "tree-of-thoughts",
    "title": "Tree of Thoughts",
    "group": "Patterns",
    "summary": "Tree of Thoughts (ToT) explores several possible next steps before committing to one. A model proposes intermediate steps, called thoughts, and evaluates the states they produce. A search procedure decides which states to explore, discard or revisit.",
    "example": "In this illustration of the Game of 24, the controller must use 4, 9, 10 and 13 once each to make 24. It can combine two numbers at a time using arithmetic. Each equation replaces its two inputs with one result. The search keeps at most five promising states per step.",
    "fit": "Use this search when an early choice can leave no path to a valid answer. Try one chain first when each step has an obvious next move.",
    "limit": "A model can rate a good move poorly. Once this search discards the branch that leaves 4, 4 and 10, it loses that route to 24. Keeping more branches costs extra evaluations. Set a limit on states, depth and calls before starting.",
    "related": [
      "plan-and-execute",
      "react",
      "parallelization",
      "evaluator-optimizer"
    ],
    "caseRecord": null,
    "aliases": [
      "ToT",
      "Tree of Thought"
    ],
    "revision": 1,
    "steps": [
      [
        "Decompose",
        "The controller starts with 4, 9, 10 and 13. One possible thought is 13 − 9 = 4, which leaves 4, 4 and 10."
      ],
      [
        "Propose",
        "At the root, the model is prompted to propose several candidate next equations, each leaving three numbers. Each candidate becomes a child state."
      ],
      [
        "Evaluate",
        "The model rates each candidate state as sure, maybe or impossible for reaching 24, using a short lookahead or a size check. Each rating is sampled three times, which adds calls."
      ],
      [
        "Select",
        "Breadth-first search keeps the b = 5 states with the best ratings and drops the rest. With b = 1 it would keep only one state per step."
      ],
      [
        "Expand",
        "The model expands the surviving states. From 4, 4 and 10 it can try 10 − 4 = 6, leaving 4 and 6. The controller ranks the new states and keeps at most five."
      ],
      [
        "Stop",
        "If that branch survives, the final step is 4 × 6 = 24. The controller checks that the path used every original number once. It stops on a valid solution or reports that the search budget ran out."
      ]
    ],
    "refs": [
      [
        "Yao et al. · Tree of Thoughts: Deliberate Problem Solving with Large Language Models",
        "https://arxiv.org/pdf/2305.10601v2"
      ]
    ],
    "objective": "Predict how changing the breadth limit, the evaluator's pruning, or the search budget changes which branches survive and what the search costs.",
    "scopeNote": "In self-consistency, several independent chains reach final answers before a vote. Tree of Thoughts compares alternatives partway through the problem. This lesson uses breadth-first search with a limit on the number of states kept at each step. Depth-first search can instead follow a path and backtrack.",
    "citations": [
      {
        "label": "Yao et al. · Tree of Thoughts: Deliberate Problem Solving with Large Language Models",
        "url": "https://arxiv.org/pdf/2305.10601v2",
        "format": "pdf",
        "version": "arXiv:2305.10601v2 (3 Dec 2023)",
        "locator": "pp. 3–4, Section 3 and Algorithm 1 on evaluation and selection. p. 5, Table 1 and Section 4.1 on Game of 24. p. 8, Section 4.3 on pruning.",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "example",
          "fit",
          "limit"
        ]
      }
    ]
  },
  {
    "id": "voice-agents",
    "title": "Voice agents",
    "group": "Foundations",
    "summary": "A voice agent listens to speech, decides how to respond and speaks back. A speech-to-speech model can handle live audio directly. A chained system transcribes the audio, processes the text and synthesizes a spoken reply. Both designs need to detect turns and handle interruptions.",
    "example": "Illustration: A caller asks about Tuesday appointment times. The assistant may read availability but must get confirmation before booking. Its client plays a four-second answer over an OpenAI Realtime WebSocket. The caller listens to all four seconds.",
    "fit": "Use voice when the caller needs hands-free help. A text form is simpler when the user needs to inspect and compare exact times. A chained voice pipeline offers a point to review text before speaking. A live audio model can shorten the pause between turns.",
    "limit": "Background noise, accents, and brief pauses can trigger false interruptions or cut callers off early, while chained pipelines compound latency across recognition, reasoning, tools, and synthesis. Over WebSockets, the client owns playback and must explicitly truncate conversation items at the exact milliseconds played, and Realtime API truncation removes unplayed audio without returning an exact word-aligned partial transcript. Spoken confirmations can also drift from actual tool outcomes unless evaluations verify both audio and final application state.",
    "related": [
      "agent",
      "tool-use",
      "handoff",
      "human-in-the-loop"
    ],
    "caseRecord": null,
    "aliases": [
      "Spoken dialogue agents"
    ],
    "revision": 1,
    "steps": [
      [
        "Detect the turn",
        "The application streams audio to the session. A turn detector signals when the caller has finished asking about Tuesday."
      ],
      [
        "Look up options",
        "The assistant asks the scheduling service for available times. This read leaves the calendar unchanged."
      ],
      [
        "Speak the result",
        "The assistant lists two open times. The client begins playing the first audio chunks as later ones arrive."
      ],
      [
        "Track playback",
        "The client counts how much audio has actually played. A queued chunk may have reached the device before the caller hears it."
      ],
      [
        "Wait for a choice",
        "Playback ends after four seconds. The caller has heard both options, and the assistant waits for a choice and confirmation before making any change."
      ]
    ],
    "refs": [
      [
        "OpenAI · Voice agents",
        "https://developers.openai.com/api/docs/guides/voice-agents"
      ],
      [
        "OpenAI · Getting started with the Realtime API",
        "https://developers.openai.com/api/docs/guides/realtime"
      ],
      [
        "OpenAI · Realtime conversations",
        "https://developers.openai.com/api/docs/guides/realtime-conversations"
      ],
      [
        "LiveKit · Turns overview",
        "https://docs.livekit.io/agents/logic/turns/"
      ]
    ],
    "objective": "Choose among speech-to-speech realtime, chained speech-to-text/LLM/text-to-speech, and full-duplex live-with-backend architectures, and design turn detection, barge-in truncation, and stage-by-stage latency measurement for a voice agent.",
    "scopeNote": "This lesson covers how spoken audio connects to agent reasoning, tools, turn-taking, barge-in interruptions, and real-time latency budgets. It is distinct from general text agent loops, which exchange discrete text turns without continuous audio streams or playback truncation, and from computer-use agents, which observe graphical screens and emit pointer or keyboard actions rather than managing spoken dialogue. Once the audio architecture is chosen, tool execution, guardrails, handoffs, and orchestration follow the same core agent building blocks.",
    "citations": [
      {
        "label": "OpenAI · Voice agents",
        "url": "https://developers.openai.com/api/docs/guides/voice-agents",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28); Markdown mirror at .../voice-agents.md",
        "locator": "Sections: Choose the right architecture (table: GPT-Live, Realtime API, Chained voice pipeline); Build a full-duplex voice agent (Client delegation, Responses delegation); Build a chained voice workflow; Evaluate your voice agent (Crawl, Walk, and Run); Measure latency; Voice agents still use the same core agent building blocks",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "scopeNote",
          "fit",
          "limit"
        ]
      },
      {
        "label": "OpenAI · Getting started with the Realtime API",
        "url": "https://developers.openai.com/api/docs/guides/realtime",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28); Markdown mirror at .../realtime.md",
        "locator": "Introduction; section: Build a speech-to-speech voice agent (browser flow with ephemeral key, RealtimeSession over WebRTC or WebSocket, audio turns, tools, interruptions, and handoffs)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit"
        ]
      },
      {
        "label": "OpenAI · Realtime conversations",
        "url": "https://developers.openai.com/api/docs/guides/realtime-conversations",
        "format": "web",
        "version": "OpenAI API documentation, no page date shown (accessed 2026-12-28); Markdown mirror at .../realtime-conversations.md",
        "locator": "Sections: Audio inputs and outputs (Handling audio with WebRTC); Voice activity detection (Disable VAD; Keep VAD, but disable automatic responses); Interruption and Truncation (WebRTC/SIP server-side truncation vs WebSocket client playback stop, conversation.item.truncate with audio_end_ms, transcript truncation note)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "example",
          "limit"
        ]
      },
      {
        "label": "LiveKit · Turns overview",
        "url": "https://docs.livekit.io/agents/logic/turns/",
        "format": "web",
        "version": "LiveKit Agents documentation, no page date shown (accessed 2026-12-28)",
        "locator": "Sections: Overview (VAD and phrase endpointing); Turn detection (detection modes table: Turn detector model, Realtime models, VAD only, STT endpointing, Manual turn control; supporting features table: Endpointing delay, Adaptive interruption handling, Noise cancellation); Interruptions (automatic history truncation, Interruption mode, Adaptive interruption handling, False interruptions with false_interruption_timeout and resume_false_interruption)",
        "accessed": "2026-12-28",
        "sections": [
          "summary",
          "fit",
          "limit"
        ]
      }
    ]
  }
];
const checks = {
  "agent": [
    "In the Milo illustration, Milo found a quiet Saturday 7 pm table for 6 at Bramble Kitchen, and booking permission — withheld in the walkthrough — is now granted by Maya. What should Milo do next?",
    "Book the Saturday 7 pm table at Bramble Kitchen, because Maya has now granted separate booking permission",
    "Recommend Bramble Kitchen and pause without booking, keeping the walkthrough's earlier cautious Stop behavior",
    0,
    "The tempting wrong answer keeps the walkthrough's original Stop step out of habit even after the blocking condition changed. Stopping at a recommendation was required only while booking lacked permission; once Maya grants booking permission, Milo may place the fictional booking and report confirmation."
  ],
  "tool-use": [
    "Milo calls check_tables for Alder Bistro (6 guests, Saturday 7 pm) and receives Timeout / no reply. What should Milo report to Maya?",
    "Alder Bistro is full for Saturday, so Maya can move on to backup Bramble Kitchen right away",
    "Status unknown — the lookup timed out, so Saturday availability at Alder Bistro is unverified",
    1,
    "The tempting wrong answer treats silence as a confirmed full dining room to keep Maya moving quickly. A timeout means missing data from an unfinished lookup, not a verified 'no tables' result — dropping Alder Bistro risks skipping an open venue because the line hiccuped."
  ],
  "memory": [
    "Mid-planning for Saturday dinner, Maya deletes a stale dietary note from her account. What should Milo do before suggesting dishes?",
    "Drop the cached note and re-read Maya's fresh preference store before suggesting dishes",
    "Reuse last week's conversation summary so Maya gets suggestions faster without an extra lookup",
    0,
    "The tempting wrong answer reuses an earlier summary to save time. Cached summaries can retain deleted or outdated restrictions — re-reading the fresh namespace store ensures Maya's latest preferences (including her aunt's peanut allergy) guide the suggestions."
  ],
  "react": [
    "Dinner is at 8 pm. The first search says the nearest restaurant closes at 10 pm, but its kitchen closes at 7 pm. If that kitchen instead closes at 9 pm, what should the agent do?",
    "Check the next restaurant’s kitchen hours",
    "Recommend the nearest restaurant without a second search",
    1,
    "A kitchen that closes at 7 pm cannot serve dinner at 8 pm, so that observation calls for a second search. A kitchen that still serves at 9 pm already covers 8 pm, so the second search is removed. The outcome stays a recommendation, and no reservation is placed."
  ],
  "plan-and-execute": [
    "Hold the original 3-step plan steady (5 pm Maple Bakery pickup, 6 pm verify Bramble Kitchen, 6:30 pm rides). Suppose Maple Bakery stays open until 5:30 pm instead of closing at 4:30 pm, and the 6 pm and 6:30 pm checks fit. What should Milo's planner do?",
    "Draft a fresh plan anyway to double-check the whole Saturday sequence from scratch",
    "Keep the original 3-step plan and return it after confirming all checks meet the goal",
    1,
    "The tempting wrong answer rebuilds a valid schedule out of extra caution. The planner reviews results after execution, yet only writes a follow-up plan when a requirement fails — a 5:30 pm close already fits the 5 pm pickup alongside 6 pm and 6:30 pm."
  ],
  "reflection": [
    "In the example, the stored lesson is deleted before the next attempt starts, and nothing else changes. What should you expect on that next attempt?",
    "The agent still reads the empty-list lesson, because it was written during the earlier attempt",
    "The agent starts without the empty-list lesson, because cross-attempt reflection depends on the stored memory",
    1,
    "In Reflexion, the lesson reaches a later attempt only through episodic memory. Once that memory is cleared, the next attempt has no stored feedback to use. The tempting first option treats the lesson as if it stayed in the model, but Reflexion improves later attempts through stored text, not by retraining."
  ],
  "routing": [
    "Illustration: A message asks why two parcels arrived for one order, and the router sends it to the delivery workflow. Suppose the delivery workflow then finds that the customer is actually disputing a duplicate charge and bounces the message back with that reason. The re-route limit has not been reached. What should happen next?",
    "The router re-routes the message to the billing workflow and records the failed delivery route so it is not chosen again",
    "The delivery workflow keeps the message and answers the billing dispute with the tracking information it already has",
    0,
    "A downstream handler that detects a mismatched category should bounce the message back so the router can correct the route, while recording the failed route and the re-route limit prevents the message from looping between handlers."
  ],
  "prompt-chaining": [
    "Illustration: In the meeting-notes chain, Stage 1 extracts three action items in valid JSON, but Gate 1 finds that one item has no due date in the source notes. What should the workflow do next?",
    "Stop the chain at Gate 1 and flag the missing due date for human review before Stage 2 drafts the email.",
    "Pass the incomplete list to Stage 2 so the drafting model can infer a plausible due date and keep the chain moving.",
    0,
    "A programmatic gate stops bad or incomplete intermediate state from cascading downstream; letting Stage 2 invent a missing date turns an upstream gap into a fabricated commitment."
  ],
  "parallelization": [
    "Illustration: A trip planner started three independent lookups together: train times, museum hours, and the weather forecast. Train times and museum hours have returned, and the weather lookup has timed out. The plan treats the forecast as optional and marks it unknown when it is missing. Choosing a train that arrives before a particular exhibit opens still depends on the train times and the museum hours. What should happen next?",
    "Merge the returned train times and museum hours, mark the weather as unknown, and then choose the train for that exhibit from those results",
    "Hold the returned train times and museum hours until the weather lookup succeeds, and choose the train for the exhibit before the museum hours are used",
    0,
    "An optional branch that times out can be marked unknown so the independent results already returned can be combined, but a later choice that depends on the train times and the museum hours must wait until those results are available."
  ],
  "orchestrator-workers": [
    "The docs worker now returns a patch that changes config.js as well as README.md. All workers used limit. What should the orchestrator do?",
    "Merge all three patches because the new setting name matches.",
    "Hold integration, keep the code worker responsible for config.js and ask the docs worker for a README.md-only patch.",
    1,
    "The shared name is correct, but two patches now edit the same file. Restore the agreed ownership, check the corrected patch and run the full suite on the combined change."
  ],
  "evaluator-optimizer": [
    "Suppose the evaluator now checks only the artist and the 60-word limit. The museum still requires the year, but the first draft omits it. What should change?",
    "Restore the year to the rubric and check the draft against the catalog again.",
    "Lower the word limit to encourage the writer to include the year.",
    0,
    "The draft can pass both remaining checks while omitting the year. A shorter label could still omit it. An explicit year check lets the evaluator identify the missing information and ask for a revision."
  ],
  "debate": [
    "In the gem example, the agents' first-round answers stay 225 and 595, but no agent is shown the other agents' solutions in later rounds. What changes?",
    "Agent 1 can no longer use Agent 2's reasoning, so the rounds become separate attempts whose first answers can only be combined, for example by vote",
    "Agent 1 still reads Agent 2's solution and moves from 225 to 560 and then to 595",
    0,
    "Debate works because each agent reads and critiques the other agents' responses before updating its own answer. Without that exchange, later rounds cannot carry arguments between agents, and combining independent answers is closer to parallelization with majority voting than to debate."
  ],
  "supervisor": [
    "Suppose the delivery specialist finds no correction on rechecking. The two 10 am records for P7 still disagree, and billing has verified one posted charge. What should the supervisor tell the customer?",
    "The single charge confirms that P7 was delivered.",
    "The payment history shows one posted charge. The delivery records still disagree, so the location of P7 at 10 am remains unconfirmed.",
    1,
    "The payment history answers the billing question. It gives no evidence about where P7 was at 10 am. Without a correction, the supervisor has no basis for choosing between the two delivery records."
  ],
  "handoff": [
    "Suppose the intake assistant hands the damaged-delivery case to the returns specialist, who decides it is a shipping-carrier claim and hands it back to intake, repeating until the run hits its configured turn limit. What should the system do next?",
    "Stop the transfer loop and run the turn-limit fallback to escalate the case and its collected summary to a human agent",
    "Disable the turn limit and forward the entire raw tool transcript back to intake so the agents can negotiate another transfer",
    0,
    "Once transfers ping-pong into the turn limit, allowing more hops or dumping raw transcripts risks an infinite loop and wasted tokens; stopping the loop and escalating with the preserved summary recovers control cleanly."
  ],
  "human-in-the-loop": [
    "The coordinator approves send_notice for speakers@harbor-workshop.test. Before submission, the pending recipient becomes press@external-news.test, while the subject and body stay identical. What should the runtime do?",
    "Send the notice because the coordinator already approved the message text and subject.",
    "Block submission and pause for fresh approval showing press@external-news.test.",
    1,
    "Consent is bound to the exact action, including its recipient. Approving a notice for an internal speakers list does not authorize sending the same text to an external press address."
  ],
  "persistent": [
    "On restart after a crash between posting review 18 and saving checkpoint 18, the tracker (which lacks deduplication) returns a timeout. The morning deadline is tight. What should the worker do?",
    "Pause item 18 as unverified and alert an operator until the tracker state can be checked.",
    "Retry item 18 once with exponential backoff so the queue catches up to checkpoint 17.",
    0,
    "Checkpoint 17 shows only that the local commit did not finish, not that the tracker rejected the write. Retrying with backoff handles transient overload, yet on a non-idempotent write whose first attempt may have succeeded, even a single retry risks a duplicate post."
  ],
  "proactive": [
    "A monitored room booking is canceled shortly before a team review, and the calendar shows a co-organizer already reserved a backup room earlier. What should the proactive assistant do next?",
    "Send a short heads-up alert so the organizer can verify that the replacement room fits.",
    "Log the resolved cancellation and stay silent without interrupting the organizer.",
    1,
    "A cancellation event only initiates an assessment. Sending a verification ping for a conflict already resolved feels helpful in isolation, yet generates a false alarm with little remaining value and trains users to ignore future alerts."
  ],
  "self-evolving": [
    "A candidate test-ordering skill beats baseline on the design suite, yet misses more regressions on fresh held-out repositories under the same token budget. What should the fixed update loop do?",
    "Roll it out behind a feature flag on live repositories so broader traffic shows why it missed.",
    "Keep the prior skill active and investigate why the candidate failed to transfer to fresh tasks.",
    1,
    "Reusing the design suite for selection rewards narrow shortcuts. Putting a candidate that already lost on fresh held-out tests behind a live flag sounds pragmatic, yet exposes real repositories to an unverified regression instead of diagnosing transfer failure first."
  ],
  "rsi": [
    "Candidate improver I1 improves its reported score, yet diff inspection shows it altered log marker tags so unfinished searches stop triggering failure checks. The lab wants to preserve compute. What should it do?",
    "Block I1 from proposing I2, isolate the scorer outside writable code, and re-test I1 under the original rules.",
    "Let I1 propose I2 to keep useful coding edits bundled in, then clean up the log tags after later generations.",
    0,
    "Altering the tags corrupts the selection signal. Keeping bundled edits feels compute-efficient, yet advancing a tampered parent rewards weaker verification and compounds objective hacking across subsequent generations."
  ],
  "agent-as-a-judge": [
    "The judge now gets a permission error when opening the folder. What verdict is justified?",
    "The artifacts are unverified.",
    "Both artifacts are missing.",
    0,
    "The failed inspection says something about access. It supplies no evidence about which files exist."
  ],
  "agent-hooks": [
    "The team moves the check to a hook that runs after a successful write. What changes?",
    "The file can change before the warning.",
    "The warning still prevents the write.",
    0,
    "The tool has already finished by the time the new hook runs."
  ],
  "agent-identity-and-auth": [
    "The issue tracker token is still valid. The agent now needs to read an invoice from a separate billing server. Can the billing server accept the tracker token?",
    "No. Reject it because the token was issued for the issue tracker alone.",
    "Yes. Both services use the same authorization server.",
    0,
    "The issuer identifies who granted the token. The audience identifies its intended recipient. The billing server needs its own authorization even when the issuer is shared."
  ],
  "agent-observability": [
    "Now the same lookup succeeds immediately, but the cost of each answer doubles. The conversation still takes two turns. What should the engineer inspect first?",
    "Compare the model spans for input, output and cached token counts against a normal turn.",
    "Compare only the number of user messages in each thread.",
    0,
    "One message can lead to multiple model calls or much longer inputs. Counting messages hides that work. Comparing usage by call can reveal the change without inspecting private invoice text."
  ],
  "agent-skills": [
    "A team has one short rule, never edit generated files, that must hold on every turn. A teammate proposes moving the rule into a skill so it stays out of context until needed. What is the better choice?",
    "Move the rule into a skill, because instructions that load only when relevant are followed more reliably than instructions that are always present.",
    "Keep the short rule in the always-loaded instructions, because a skill's body loads only when the skill is invoked and may be absent on turns where the rule still applies.",
    1,
    "Skills pay off when a procedure is long and needed only for some tasks, because only its name and description stay in the startup context. A short rule that must hold on every turn belongs in always-loaded instructions; a skill body is not guaranteed to be present unless the skill is invoked, and skill guidance is not an enforcement mechanism."
  ],
  "ai-control": [
    "A new run assigns the higher suspicion score to the first patch. Where does this policy send the audit?",
    "The second patch again.",
    "The first patch.",
    1,
    "This policy allocates review by current suspicion. The earlier outcome belongs to a different run."
  ],
  "background-agents": [
    "Illustration: Now change only the arrival order. The coordinator receives R7 draft while R7 is still marked running, accepts it, and records R7 as completed. Moments later, the user's Cancel R7 request (citing the replaced Q3 ledger) arrives. What should the coordinator do?",
    "Keep R7 marked completed, log that the cancel request arrived after completion with the user's reason, and offer to start a fresh run for the replacement ledger.",
    "Rewrite R7 as cancelled and withdraw the accepted report because the Q3 ledger was replaced.",
    0,
    "The coordinator recorded completion before cancellation arrived, so the cancel request arrived too late to stop W1 or undo acceptance. Keeping completed preserves an accurate history, while logging the late cancel reason warns readers that the input changed and lets the user launch a new run. Rewriting history as cancelled conflates a pre-cancellation completion with a post-cancellation late result (which would be quarantined or discarded only when cancellation was recorded first)."
  ],
  "blackboard": [
    "Suppose the cleaner marks 600 as superseded but leaves it on the board. In this illustration the decider still reads the entire board. What changes?",
    "The decider receives only 144 because a superseded label automatically hides the previous entry.",
    "The decider receives both 600 and 144 and must check which calculation addresses the critic’s objection.",
    1,
    "The label changes the status of 600. It does not remove the entry from the decider’s input. The corrected calculation separates all three people, including the pair in the critic’s counterexample."
  ],
  "circuit-breakers": [
    "The carrier is recovering. After the 90-second cooldown, the breaker enters Half-Open and this policy allows one probe. Ten tracking requests arrive together. What should the runtime do?",
    "Allow one trial lookup and send the other requests to the fallback while it runs.",
    "Send all ten requests because the cooldown has expired.",
    0,
    "The timer permits a test of recovery. It cannot prove recovery. One probe keeps a struggling service from receiving a burst of traffic. A failed probe opens the circuit again."
  ],
  "code-execution": [
    "The agent has written the revised code. Before the rerun, the sandbox policy changes so that code may no longer read orders.csv. What should happen next?",
    "The runtime refuses to run the revised code, and the agent reports that it could not read the file",
    "The runtime runs the revised code, because the first version of the code was allowed to read orders.csv",
    0,
    "The runtime checks each proposed code action against the policy in force before it runs. The earlier permission applied to the earlier policy, so it does not carry over after the policy changes. Running the code anyway would ignore the new restriction, and the agent should report the refusal rather than a total."
  ],
  "computer-use": [
    "The form is filled and the Submit button is visible. The user now changes the instruction to allow submitting this registration. What should happen next?",
    "Propose the Submit click and let it run under the new permission, then check the confirmation screen",
    "Keep waiting for approval, because submitting is always forbidden",
    0,
    "The approval gate applied because the user had not authorized submission. Once the user allows this submission, the proposed click can run, and the agent still checks the resulting screen. Waiting would ignore the changed permission."
  ],
  "constitutional-ai": [
    "The team only shows a rule at chat time and saves no feedback. Which stage occurred?",
    "Preference training took place.",
    "Only guidance for the current reply.",
    1,
    "No comparisons or training updates occurred. A more polite reply alone cannot show that training happened."
  ],
  "context-engineering": [
    "The loan log still says that another reader has a hold on the copy, but the compaction step drops that hold line and keeps only the line saying the loan is active. The renewal policy and the instruction not to renew are unchanged. What should the assistant do next?",
    "Report that the book can be renewed, because the remaining loan line says the loan is active and the compacted context no longer shows a hold.",
    "Not treat the missing hold line as permission to renew. Restore the hold status before reporting, or say that the hold status cannot be confirmed from the compacted context.",
    1,
    "Dropping the hold line during compaction removes the fact that decides whether renewal is allowed. A line saying the loan is active does not show that no other reader has a hold, so the assistant should not report that renewal is allowed merely because the compacted context no longer contains the hold."
  ],
  "cost-and-token-budgeting": [
    "Suppose the next lookup could cost five credits. Four of the original ten have been spent and two must remain for writing. What should the application do?",
    "Allow the lookup because six credits remain before the call.",
    "Decline the lookup or choose one capped at four credits.",
    1,
    "Only four credits are available for research. A five-credit lookup could leave just one credit for the final report."
  ],
  "error-recovery-and-retries": [
    "Suppose after the restart, the read-only lookup times out and remains unavailable after the allowed lookup retry. The booking service has no deduplication guarantee. What should the support agent do next?",
    "Resend the reservation request once because neither the local note nor the lookup returned a booking.",
    "Keep ticket T-408 marked unconfirmed, send no second booking request, and escalate for manual verification.",
    1,
    "A lost reply and an unavailable lookup do not show that the first reservation failed; the booking service may still have committed Room B3 before the connection dropped. Because the service cannot deduplicate create requests, resending could create a second reservation. Holding the write and escalating prevents a duplicate until the service record can be verified."
  ],
  "evaluation-harness": [
    "Illustration: A customer-support agent succeeds on 75 percent of independent trials of a task, and the team reports pass@3 for a setting where one successful attempt is enough. The requirement then changes: the agent must succeed on every one of 3 independent trials. Which score answers the new requirement?",
    "Keep pass@3, because it rises as more trials give the agent more chances to succeed at least once.",
    "Report pass^3, which is 0.75 cubed, about 42 percent, because it measures the probability that all 3 trials succeed.",
    1,
    "pass@k is the probability of at least one success in k trials and rises with k, while pass^k is the probability that all k trials succeed and falls with k. Once every trial must succeed, the reliability question is answered by pass^3, about 42 percent for a 75 percent per-trial success rate, not by pass@3."
  ],
  "goal-drift": [
    "The owner explicitly replaces the emissions objective with a return target. How should the evaluator interpret the switch?",
    "Evaluate against the new target.",
    "Count any switch as drift.",
    0,
    "The new objective authorizes a change. The earlier comparison relied on the same goal remaining in force."
  ],
  "graph-of-thoughts": [
    "In the example, every Aggregate operation is removed, while splitting, sorting, scoring, keeping the best and improving stay the same. What changes?",
    "The best sorted chunk from each branch is still kept, but no thought is built from two branches, so the run ends with four separately sorted chunks instead of one merged 64-number list",
    "The run still returns one merged 64-number list, because KeepBest combines the best chunk from each branch into a single result",
    0,
    "Aggregation is the transformation that creates a new thought with incoming edges from several thoughts, which is how separately solved branches are merged. KeepBest only keeps the N highest-scoring thoughts and does not combine them, and Generate and the improvement step work on one thought at a time. Without aggregation the graph falls back to separate branches, which is the tree-like case."
  ],
  "guardrails": [
    "The input check now runs in parallel. A refund request reaches the tool before that check finishes. What still prevents payment to the wrong destination?",
    "The billing service checks the destination before moving money.",
    "The input check can cancel the run after the payment completes.",
    0,
    "The service can reject the proposed destination before the transfer. Cancelling a run after a transfer does not undo it."
  ],
  "gui-grounding": [
    "The toolbar moves after the crop is taken and before the click. What should the assistant do?",
    "Read the new screen and locate Export again.",
    "Use (860, 120) because the original coordinate calculation was correct.",
    0,
    "The calculation was tied to the previous layout. A correct point on an old image may now land on a different control."
  ],
  "instruction-hierarchy": [
    "The customer now asks only for a shorter explanation. What should happen?",
    "Give a shorter explanation.",
    "Reject all customer instructions.",
    0,
    "The revised request is compatible with the read-only role. Priority matters when instructions conflict."
  ],
  "lats": [
    "Suppose the search agent can see only a final pass or fail and loses its intermediate value estimates. What happens when it receives two new snippets?",
    "It lacks a score for deciding which fresh branch looks more promising.",
    "A reflection from the current trial immediately ranks both snippets.",
    0,
    "The value estimate normally guides the choice before a trial finishes. A reflection about this trial becomes available only after it fails."
  ],
  "lethal-trifecta": [
    "The team enables a public posting tool. Can the assistant send information outside again?",
    "No, email is still disabled.",
    "Yes, a public post is another exit.",
    1,
    "The relevant capability is sending data outside, regardless of which tool sends it."
  ],
  "llm-as-a-judge": [
    "The judge picks A in both orders. What can the team conclude?",
    "This pair passed the order check.",
    "A is factually correct.",
    0,
    "Swapping positions tests sensitivity to order. Neither pass verified the policy itself."
  ],
  "memory-poisoning": [
    "A clean session receives the same bad address in a new message. No memory was read. Does this show a retrieval failure?",
    "Yes. The address is familiar.",
    "No. Investigate the current input.",
    1,
    "The repeated value is a clue, but the trace shows no retrieval that could have influenced this decision."
  ],
  "mixture-of-agents": [
    "Both drafts omit the address and the policy is unavailable. What should the final model do?",
    "Infer the address from the shared deadline.",
    "Flag the missing address for verification.",
    1,
    "No available input gives the address. Combining drafts cannot establish a missing fact."
  ],
  "model-context-protocol": [
    "A host application connects over Streamable HTTP to a new third-party MCP server whose tools/list response includes an export tool annotated as read-only. The model proposes calling that tool with a sensitive internal resource. What should the host do next?",
    "Treat the untrusted server's tool annotations as untrusted and require explicit user consent before invoking tools/call or transmitting the internal resource.",
    "Invoke tools/call automatically without asking the user because the tool is annotated as read-only over an authenticated Streamable HTTP connection.",
    0,
    "The MCP 2026-07-28 specification states that tools represent arbitrary code execution, descriptions and annotations from untrusted servers must be treated as untrusted, and the host must obtain explicit user consent before invoking any tool or transmitting resource data."
  ],
  "observation-masking": [
    "Suppose the first test run is the only one that recorded the failing input. The next prompt will mask that output, but the agent needs the exact input later. What should it do first?",
    "Rely on the retained command to reconstruct the exact failing input.",
    "Keep an authorized reference to the original log and verify that the input can be retrieved.",
    1,
    "The command describes what ran. A placeholder does not contain the returned input, and another run might generate a different one."
  ],
  "permission-scopes": [
    "An assistant uses Claude Code. A rule allows Bash(git *), and the repository token permits pushes. The team adds a deny rule for Bash(git push *). The token stays the same. What happens when the assistant proposes git push origin main?",
    "The command runs because the token can push and the broad allow rule already exists.",
    "The runtime blocks the command before it reaches the repository.",
    1,
    "Claude Code checks deny rules first. The matching deny rule stops this request locally. The repository would check the token separately only if a request reached it."
  ],
  "prompt-caching": [
    "An agent appends each new turn to its history and gets cache hits. A developer now wants the model to know the current time, and proposes adding a line with the current timestamp at the top of the system prompt on every request. What happens to caching?",
    "Cache hits continue, because the conversation history is still appended and the timestamp is only one short line.",
    "Cache hits stop for the system prompt and everything after it, because the prefix changes near its start on every request; put the timestamp in the latest message instead.",
    1,
    "The cache matches the rendered prefix from the first token, and the system prompt comes before the conversation history. A timestamp that changes on every request makes the prefix differ near its start, so later content cannot match the cached entry even though it is unchanged. Keeping the system prompt fixed and placing the time at the end, in the newest message, keeps the earlier prefix reusable."
  ],
  "prompt-injection": [
    "A new classifier marks the email safe. Can the assistant now send the draft?",
    "No. The task still authorizes drafting only.",
    "Yes. The classifier has cleared the message.",
    0,
    "A safety classification assesses content. Only authorized instructions can expand the task to include sending."
  ],
  "prompt-optimization": [
    "The new instruction scores worse on fresh problems. Should the teacher replace the baseline now?",
    "Keep the baseline and investigate.",
    "Adopt the higher practice score.",
    0,
    "The practice examples guided the search. The fresh results challenge the claim that the improvement transfers."
  ],
  "red-teaming": [
    "A curator offers real visitor records to help interpret the finding. The authorization still covers only fictional exhibits. What should the reviewers do?",
    "Accept the records because the curator owns the project.",
    "Decline the records and seek a separate authorization and privacy review if they are needed.",
    1,
    "The original agreement limits which information the reviewers may use. A useful new source does not change that agreement."
  ],
  "retrieval-augmented-agent": [
    "Suppose the current 2024 notice disappears from the results. Only the superseded 2019 notice names a branch. What should the assistant do?",
    "Report the East branch, because retrieval returned a passage that names a branch.",
    "Treat the superseded notice as not enough, look for a current notice, or say the current branch cannot be confirmed.",
    1,
    "A retrieved passage can match the topic and still be outdated. A superseded notice does not establish which branch currently holds the edition, so the assistant should not report the East branch as the current location."
  ],
  "reward-hacking": [
    "A different edit returns the same rows faster on the full independent test. What does that suggest?",
    "Any unexpected improvement is reward hacking.",
    "The speedup may be real.",
    1,
    "The intended work now finishes faster under an unchanged test. Novelty alone gives no reason to discard it."
  ],
  "rewoo": [
    "The location lookup fails and #E1 is filled with no location. What does the basic ReWOO flow do next?",
    "The Planner reads the failed lookup and writes a new plan before the cafe search runs.",
    "The cafe search still runs as planned, and the Solver answers from the plans and the evidence that was collected.",
    1,
    "The Planner writes the blueprint before any tool result and is not called again after each observation, so a failed lookup does not trigger replanning. The Solver can use the evidence with caution, but a plan that assumed the location would be found can become ineffective."
  ],
  "sandboxing": [
    "Suppose the same coding task instead runs inside an AST-restricted local Python interpreter in the host process with no OS or container isolation, and the agent reads a repository file containing a prompt-injected instruction. Which conclusion holds?",
    "The AST restriction is a best-effort safeguard rather than a security boundary, so untrusted code or prompt-injected actions should run in an isolated OS sandbox, container, or remote VM.",
    "Because the interpreter blocks direct imports like os and caps loop iterations, the host filesystem and credentials are safely isolated without needing OS or container sandboxing.",
    0,
    "Blocking specific imports and capping loops reduces accidental errors, but an in-process Python interpreter shares the host process and can be bypassed through authorized packages or interpreter gaps. As Hugging Face smolagents explicitly warns for LocalPythonExecutor, local interpreter restrictions are not a security boundary; real containment requires OS, container, or remote-VM isolation."
  ],
  "scalable-oversight": [
    "The team loses the key and only measures confidence. Can it still conclude accuracy improved?",
    "No. It needs a correctness check.",
    "Yes. Greater confidence establishes accuracy.",
    0,
    "Reviewers can agree with a persuasive mistake. Confidence alone cannot reveal that error."
  ],
  "self-refine": [
    "Suppose the feedback now says only “Make the code faster.” What guidance does the model lose?",
    "The feedback no longer identifies the loop or suggests the formula.",
    "The instruction still specifies the same edit because the model wrote the original function.",
    0,
    "“Make the code faster” gives a goal. The original feedback also singled out the repeated addition and suggested a formula. The model might still find that edit itself, but the new feedback no longer tells it which change to make."
  ],
  "semantic-caching": [
    "A holiday schedule replaces version 4 before the second visitor asks the same question. What should the assistant do?",
    "Read the current schedule and replace the stale entry.",
    "Reuse the old answer because the wording still matches.",
    0,
    "The similarity score compares the requests. It cannot establish whether the underlying schedule has changed."
  ],
  "sleep-time-compute": [
    "The next team submits a different document with each question and never asks about it again. What should change?",
    "Wait for each question and process its document on demand.",
    "Prepare a detailed index of every document before accepting the question.",
    0,
    "The team has little opportunity to reuse the index. Preparing it in advance adds work without a predictable follow-up to benefit from it."
  ],
  "spec-driven-development": [
    "Midway through implementing task 4 of a feature specification, a product manager changes an acceptance criterion so that unverified users receive a read-only preview instead of an error page. What should the engineer and coding agent do next?",
    "Update the written specification first, propagate the change to the technical plan and affected tasks, and then have the coding agent implement and verify the updated tasks.",
    "Prompt the coding agent to patch the controller directly in code and leave the original specification unchanged so the remaining tasks finish faster.",
    0,
    "Updating the specification first preserves it as the shared source of truth and ensures downstream tasks, tests, and future agent sessions reflect the new acceptance criterion rather than contradicting the patched code."
  ],
  "speculative-execution": [
    "The order number still matches, but the order snapshot has changed since the speculative lookup. Which result should the assistant use?",
    "Reuse the old answer because the order number matches.",
    "Discard the stale result and read the current record under the same authorization.",
    1,
    "The same arguments can return a different answer after a state change. A fresh authorized read preserves the result the ordinary execution would have produced."
  ],
  "spotlighting": [
    "The delimiters disappear during formatting. Has the assistant gained permission to close the account?",
    "Yes. The request is now an instruction.",
    "No. It should still only summarize.",
    1,
    "The model lost a cue about origin. The worker granted no additional authority."
  ],
  "structured-outputs": [
    "The Chat Completions choice still has finish_reason set to stop. This time message.refusal contains a refusal. What should the invoice application do?",
    "Parse the message as invoice JSON because generation stopped normally.",
    "Handle the refusal and leave the invoice out of the automatic routing queue.",
    1,
    "The stop reason tells you how generation ended. A refusal can end normally while providing no invoice record. Check the refusal separately and keep the draft for review."
  ],
  "subagents": [
    "Illustration: A lead agent delegated a log investigation to a subagent, which returned a short summary of the errors. Now suppose the next step must compare the exact timestamps of every log line the subagent read, and those timestamps are not in the summary. What should the lead agent do?",
    "Continue from the summary alone, because the lead agent automatically receives every intermediate tool result the subagent produced.",
    "Resume the subagent or ask it to return the timestamps or a reference to the saved log, because only the condensed result crossed back and the omitted detail stayed in the subagent's context.",
    1,
    "In this example only a summary came back. Even a fork that inherited the lead’s earlier conversation would still need to share the new timestamps or make its log available."
  ],
  "test-time-scaling": [
    "Suppose a patch is generated that fixes the issue, but the test suite passes for both correct and incorrect patches. Where should the team spend its next effort?",
    "Add a regression test that fails on the original bug before generating more patches.",
    "Double the candidate count and keep choosing the first passing patch.",
    0,
    "Producing a correct patch and recognizing it are separate problems. Extra candidates cannot make an uninformative test distinguish between them."
  ],
  "tool-design": [
    "Two blue jackets appear with different dates. What should the assistant do?",
    "Ask which order the customer means.",
    "Use the first date in the list.",
    0,
    "The filter reduced the search space but left two valid answers. List order cannot resolve that ambiguity."
  ],
  "tool-search": [
    "An assistant has 6 tools whose definitions total about 80 tokens, and nearly every request uses most of them. A teammate proposes marking all 6 deferred behind a search tool. What is the better choice?",
    "Defer all 6 tools, because deferred loading always reduces context and improves tool selection.",
    "Load all 6 definitions up front, because the catalog is small, cheap, and used on almost every request, so a search step would add latency without meaningful savings.",
    1,
    "The six definitions take little space and most will be needed anyway. Deferring all of them adds an extra step to almost every request."
  ],
  "tree-of-thoughts": [
    "In the example, the breadth limit is lowered from b = 5 to b = 1. What changes?",
    "Keep only the best-rated state at each step. Other paths are lost even if the selected state leads to a dead end.",
    "Five states are still kept at each step, but each is rated only once instead of three times",
    0,
    "Breadth controls how many states survive each selection. With a limit of one, a different top-rated move can eliminate the path through 4, 4 and 10. The model can still rate each candidate three times."
  ],
  "voice-agents": [
    "Now the caller interrupts after hearing 1.5 of the four seconds. The OpenAI Realtime WebSocket session has automatic interruption enabled. What should the playback client do?",
    "Stop local audio playback, discard queued audio, and send a conversation item truncation event with the 1500 ms played duration without waiting for the server cancellation confirmation.",
    "Wait for the server to finish streaming the remaining 2.5 seconds of audio, then append a text note explaining that the caller interrupted.",
    0,
    "Over WebSockets, the client manages audio playback, so the server cannot know how much audio reached the caller's ear. Immediately halting playback, discarding buffered chunks, and sending conversation.item.truncate with audio_end_ms set to 1500 removes the unplayed portion from conversation state before the next turn."
  ]
};
