// Illustrative simulations for the reviewed lessons. Role numbers follow the
// order in each cast. A pair sends a message, a single role acts locally.
// A fork puts role 0 above its two branches. A diamond splits 0 → 1/2 → 3.
const FlowExamples=(()=>{
  const examples=new Map();
  const role=(figure,label,description)=>({figure,label,description});
  function step(title,route,packet,states,caption){
    const paths=route.split(' ');
    const payloads=packet.split('|');
    const packets=paths.filter(path=>path.length===2).map(([from,to],i)=>({
      from:'n'+from,to:'n'+to,data:payloads[i],delay:i*.12
    }));
    const active=[...new Set(paths.map(path=>'n'+path[0]))];
    return {title,caption,status:states.split('|'),packets,active,focus:active[0],note:packets.length?'':packet};
  }
  function example(id,title,layout,cast,options,explanation,common,normal,alternate){
    examples.set(id,{title,layout,cast,options,explanation,branches:[[...common,...normal],[...common,...alternate]]});
  }
  const s=step;

  example('agent-identity-and-auth','Read a support ticket','line',[
    role('user','Customer','Approves reading tickets without sharing a password.'),
    role('agent','Agent','Presents a short-lived grant for a particular service.'),
    role('shield','Service','Checks the audience, expiry, operation and customer before returning a record.')
  ],['Issue tracker','Billing server'],'Try the same grant at a second service. Watch which check stops the request.',[
    s('Identify the caller','01','Ticket 42','Signed in|Acting|Waiting','The customer asks the agent to read ticket 42 on their behalf.'),
    s('Limit the grant','1','Read tickets','Approved|Token ready|Waiting','After consent, the authorization server issues a read token intended for the issue tracker.')
  ],[
    s('Check audience','12','Tracker token','Waiting|Requesting|Checking','The tracker recognizes its own audience and checks that the token is still valid.'),
    s('Check access','2','Read allowed','Waiting|Waiting|Verified','Ticket 42 belongs to the customer. The grant permits reading it, but excludes edits.'),
    s('Log the decision','21','Ticket 42','Waiting|Reading|Recorded','The tracker records the caller and decision, then returns the authorized ticket.'),
    s('Display the ticket','10','Ticket text','Reading|Done|Recorded','The customer sees the ticket. No password or write access changed hands.')
  ],[
    s('Change services','12','Tracker token','Waiting|Requesting|Checking','The agent tries to use the same token for an invoice at the billing server.'),
    s('Reject the grant','21','Wrong audience','Waiting|Stopped|Denied','Billing rejects a grant intended for the tracker. The agent would need separate authorization.')
  ]);

  example('agent-observability','Trace a slow reply','fork',[
    role('agent','Engineer','Reads timing and usage metadata without opening customer messages.'),
    role('clock','Tool spans','Records the duration and outcome of each invoice lookup.'),
    role('ledger','Model spans','Records the time and token use of each model call.')
  ],['Two lookup timeouts','Large model input'],'Compare the tool timings and the model input. Which part of the trace deserves investigation?',[
    s('Open the trace','01 02','Attempts|Usage','Inspecting|Loading|Loading','The engineer opens a support trace and separates tool calls from model calls.')
  ],[
    s('Expand attempts','10','3 attempts','Reading|2 timeouts|Ready','The reply took 14.8 seconds. The third invoice lookup succeeded after two timeouts.'),
    s('Add the delays','1','6 s + 6 s','Waiting|12 seconds|Ready','The first two attempts account for 12 seconds of the delay.'),
    s('Compare the model','20','Usual input','Comparing|12 seconds|Normal','The model spans look typical for this workflow.'),
    s('Follow the trace','0','Trace ID','Reporting|12 seconds|Normal','The engineer sends the trace ID and timings to the tool owner. Service logs are still needed to explain the timeouts.')
  ],[
    s('Check the lookup','10','1 attempt','Reading|Fast|Ready','This time the lookup succeeds immediately, but the bill is unusually high.'),
    s('Compare usage','20','More tokens','Comparing|Fast|Large input','The same number of turns contains a much larger model input.'),
    s('Follow the cost','0','Input growth','Inspecting|Fast|Large input','The engineer checks the prompt assembly and billing details before attributing the extra cost.')
  ]);

  example('agent-skills','Prepare a refund form','line',[
    role('folder','Skills','Holds twelve short descriptions and their full procedures.'),
    role('agent','Agent','Selects a procedure and requests only the resources it needs.'),
    role('sheet','Reference','Holds the field mapping for this PDF in forms.md.')
  ],['Fill a PDF','Explain the procedure'],'Compare the files opened for each request. A matching skill can be useful without loading every attachment.',[
    s('Read the catalog','01','12 descriptions','Indexed|Scanning|On disk','The agent sees names and descriptions. The full procedures stay on disk.'),
    s('Choose a skill','10','refund-forms','Opening|Selecting|On disk','The refund task matches the refund-forms description.'),
    s('Load instructions','01','SKILL.md','Loaded|Reading|On disk','The selected instructions explain the procedure and point to a field reference.')
  ],[
    s('Request details','12','Field names','Loaded|Requesting|Opening','Filling a PDF requires the field mapping. The other eleven skills remain closed.'),
    s('Use the mapping','21','forms.md','Loaded|Drafting|Loaded','The agent can now prepare a draft. It does not need to reread the procedure on the next turn.')
  ],[
    s('Skip the attachment','1','Procedure only','Loaded|Answering|On disk','The instructions already explain the procedure. The agent answers without opening the field mapping.')
  ]);

  example('background-agents','Cancel background report R7','line',[
    role('user','User','Delegates report R7, moves on, and may later send Cancel R7. Cannot stop W1 directly or rewrite completed history.'),
    role('lead','Coordinator','Owns R7 status and official publication. Launches W1, gates late drafts, and records completion, quarantine, or cancellation.'),
    role('code','Worker W1','Runs asynchronously on the read-only Q3 ledger snapshot and checks cancellation only between major stages. Cannot publish directly.')
  ],['Cancel recorded first','Result arrives first'],'Swap the arrival order of Cancel R7 and R7 draft. Watch what the coordinator accepts and what worker W1 actually knows.',[
    s('Delegate R7','01','Report R7','Detaching|Assigning|Idle','The user requests quarterly inventory report R7 on the Q3 ledger snapshot and moves on.'),
    s('Work asynchronously','12','Run W1 (Q3)','Away|Running|Formatting','The coordinator launches worker W1 in an isolated read-only workspace. W1 enters final formatting and checks cancellation only between major stages.')
  ],[
    s('Record cancel request','01','Cancel R7','Waiting|Cancel requested|Unaware','The Q3 ledger was replaced, so the user sends Cancel R7. The coordinator records cancel_requested while W1 finishes formatting unaware.'),
    s('Signal worker','12','Cancel signal','Waiting|Cancel requested|Unaware','The coordinator dispatches a cooperative cancel signal to W1. Accepting the cancel request does not prove W1 has stopped.'),
    s('Late draft arrives','21','R7 draft','Waiting|Cancel requested|Submitted','Before checking the signal, W1 finishes formatting and submits R7 draft believing its run is still active.'),
    s('Gate and quarantine','12','Draft rejected','Waiting|Cancel requested|Blocked','The coordinator sees cancel_requested, refuses publication, quarantines the late draft tagged post-cancellation, and tells W1 to stop.'),
    s('Acknowledge stop','21','Stopped','Waiting|Cancelled|Stopped','W1 cleans up its temporary workspace, acknowledges cancellation, and stops. The coordinator transitions R7 to terminal cancelled.'),
    s('Notify user','10','Cancelled','Notified|Cancelled|Stopped','The coordinator confirms that R7 closed as cancelled with nothing published, leaving any report on the replacement ledger for a new run.')
  ],[
    s('Draft arrives early','21','R7 draft','Away|Checking|Submitted','While R7 is still marked running, W1 finishes formatting and submits R7 draft to the coordinator.'),
    s('Accept and publish','12','Accepted','Away|Completed|Done','Because no cancellation is recorded, the coordinator accepts R7 draft, publishes the report to the official board, marks R7 completed, and replies Accepted to W1.'),
    s('Late cancel arrives','01','Cancel R7','Asking|Completed|Done','Moments later, the user sends Cancel R7 because the Q3 ledger was replaced. R7 is already completed.'),
    s('Keep history','10','Already completed','Notified|Completed|Done','The coordinator keeps R7 marked completed, logs the late cancel reason without erasing history, and offers a fresh run for the replacement ledger.')
  ]);

  example('blackboard','Check a seating plan','fork',[
    role('ledger','Board','Stores the shared rules, provisional count, counterexample and revision.'),
    role('agent','Planner','Posts a candidate and revises it using the shared evidence.'),
    role('tests','Critic','Checks the proposed count for a seating arrangement that breaks the rules.')
  ],['Time to verify','Round limit reached'],'Shorten the round limit. A corrected answer and a verified answer are different states.',[
    s('Post the rules','01','7 seats','Rules|Reading|Waiting','Three named guests must sit apart at a circular table of seven. The board holds the common rules.'),
    s('Post a shortcut','10','600?','Provisional|Proposing|Waiting','The planner subtracts a proposed block count from 720. The board marks 600 as provisional.'),
    s('Request a check','02','Check 600','Shared|Waiting|Inspecting','The critic reads the same board and tests whether excluding a block of three is enough.'),
    s('Record a conflict','20','Pair together','Disputed|Waiting|Reporting','Pierre and Rosa can sit together while Thomas sits across the table. The shortcut misses this case.'),
    s('Read the objection','01','Use gaps','Disputed|Replanning|Done','The planner reads the counterexample and tries seating the other four people first.'),
    s('Replace the count','10','6 × 4 × 3 × 2','144 pending|Revising|Done','Six circular arrangements leave four gaps. The three guests take distinct gaps in order. The old 600 is superseded.')
  ],[
    s('Check the gaps','02','Check 144','Checking|Done|Checking','The board presents the new arrangement count to the critic for a final check.'),
    s('Verify and stop','20','144 verified','Verified|Done|Done','The decider checks the gap rule and rotations on the board, then returns 144.')
  ],[
    s('Stop at the limit','0','Unresolved','Unverified|Stopped|Done','The round limit arrives before verification. The candidate remains on the board without a final decision.')
  ]);

  example('circuit-breakers','Track a parcel','line',[
    role('agent','Agent','Requests tracking information and can report a temporary outage.'),
    role('shield','Breaker','Counts failures, opens the circuit and allows a limited recovery probe.'),
    role('screen','Carrier','Receives only the lookups that pass through the breaker.')
  ],['Recovery probe succeeds','Recovery probe fails'],'Change the outcome of the probe. Watch whether the next request reaches the carrier.',[
    s('Closed','12','Lookup','Waiting|Closed|Busy','The closed breaker forwards tracking requests. Four recent failures are still in the 60-second window.'),
    s('Trip the breaker','21','Fifth 503','Waiting|Open|Failed','A fifth failure inside the window opens the circuit for 90 seconds.'),
    s('Try another lookup','01','Track again','Asking|Open|Offline','The agent still needs an update, but the open breaker stops this request locally.'),
    s('Fail fast','10','Unavailable','Waiting|Cooling|Offline','The agent reports the outage. The carrier receives no extra traffic during the cooldown.'),
    s('Half-open','12','One probe','Waiting|Half-open|Testing','After 90 seconds the breaker allows one trial lookup.')
  ],[
    s('Close the circuit','21','Status OK','Waiting|Closed|Ready','The probe succeeds. The breaker closes and permits normal traffic.'),
    s('Return the status','10','In transit','Answering|Closed|Ready','The agent receives the fresh status and can answer the customer.')
  ],[
    s('Reopen','21','503 again','Waiting|Open|Failed','The probe fails. A fresh cooldown begins.'),
    s('Keep the fallback','10','Unavailable','Deferred|Cooling|Offline','The agent reports that tracking is still unavailable. No additional lookup runs.')
  ]);

  example('code-execution','Total an orders file','line',[
    role('code','Agent','Writes a program and uses its output to decide what to report.'),
    role('shield','Runtime','Checks the policy before every run, including revisions.'),
    role('screen','Python','Executes the permitted program on a local file.')
  ],['Read access retained','Read access revoked'],'Change the permission between attempts. Can the program still establish a subtotal?',[
    s('Write a program','01','Sum prices','Coding|Checking|Idle','The agent writes a loop over orders.csv. Missing prices must be reported.'),
    s('Check the read','12','Run allowed','Waiting|Allowed|Running','The policy permits reading this file and printing results.'),
    s('Observe the error','21','ValueError','Waiting|Collecting|Failed','Python cannot convert the text n/a to a number. The run stops.'),
    s('Return the trace','10','n/a found','Replanning|Ready|Stopped','The agent sees the error and changes the loop to count missing prices separately.'),
    s('Check again','01','Revised loop','Retrying|Checking|Idle','The revised program requires another policy check.')
  ],[
    s('Run again','12','Read allowed','Waiting|Allowed|Running','The program adds only known prices and records each missing value.'),
    s('Collect results','21','1 missing','Waiting|Collecting|Done','The output includes a subtotal and one missing price.'),
    s('Report the limit','10','Subtotal','Reporting|Done|Done','The agent reports the subtotal and the missing price. The complete cost is still unknown.')
  ],[
    s('Stop before running','10','Read denied','Stopped|Denied|Idle','The policy now excludes orders.csv. The runtime blocks the revision, leaving the subtotal unknown.')
  ]);

  example('computer-use','Fill a registration form','line',[
    role('user','User','May authorize this specific submission after reviewing the form.'),
    role('agent','Agent','Uses screenshots to choose the next permitted click or keystroke.'),
    role('screen','Browser','Displays the form, then shows the result of each permitted action.')
  ],['Approve submission','Decline submission'],'Change the user’s decision. The form can be complete even when no registration was sent.',[
    s('Observe','21','Empty form','Waiting|Inspecting|Open','The user authorized filling the form. The agent identifies the empty Name field on screen.'),
    s('Fill fields','12','Click + type','Waiting|Typing|Editing','The agent proposes clicks and typing inside the allowed browser profile.'),
    s('Check the screen','21','Form filled','Waiting|Checking|Filled','A fresh screenshot shows the completed form and the Submit button.'),
    s('Ask first','10','Review form','Reviewing|Paused|Filled','The original instruction stops at filling. The agent asks about this exact submission.')
  ],[
    s('Receive approval','01','Approved','Approved|Checking|Filled','The user approves. The agent checks that the form and target are unchanged.'),
    s('Submit once','12','Submit','Waiting|Clicking|Sending','The agent activates the approved button once.'),
    s('Confirm','21','Confirmation','Informed|Verified|Sent','The confirmation screen supplies evidence that the registration went through.')
  ],[
    s('Leave unsent','01','Declined','Declined|Stopped|Unsent','The agent leaves the completed form for the user. No click reaches Submit.')
  ]);

  example('context-engineering','Check a library renewal','line',[
    role('folder','Loan log','Contains the current hold flag plus a long history of scans.'),
    role('ledger','Context','Keeps the policy, the read-only instruction and the relevant evidence.'),
    role('agent','Assistant','Checks renewal eligibility without changing the loan.')
  ],['Keep the hold line','Drop the hold line'],'Remove one line from the context. Watch the assistant recover the evidence it needs.',[
    s('Set the question','21','Can I renew?','Ready|Policy|Asking','The policy allows renewal unless someone else has a hold. The assistant may only report eligibility.'),
    s('Read the log','01','Loan history','Read|Trimming|Waiting','The log contains scan times, an active loan and a hold from another reader.')
  ],[
    s('Keep the evidence','12','Hold present','Read|1 key line|Reading','The context keeps the hold and discards the scan times.'),
    s('Report only','2','Cannot renew','Unchanged|Complete|Answering','The assistant explains that the hold prevents renewal. The loan stays unchanged.')
  ],[
    s('Inspect the gap','12','Active loan','Read|Incomplete|Checking','An active loan alone does not establish whether another reader has placed a hold.'),
    s('Retrieve again','10','Hold field?','Checking|Refreshing|Waiting','The context builder asks for the missing field rather than inferring a clear record.'),
    s('Restore the line','01','Hold present','Read|Updated|Waiting','The targeted lookup restores the other reader’s hold.'),
    s('Report only','12','Cannot renew','Unchanged|Complete|Answering','The assistant can now explain the decision without changing the loan.')
  ]);

  example('cost-and-token-budgeting','Stay within ten credits','line',[
    role('agent','Assistant','Requests evidence and needs two credits to write the report.'),
    role('ledger','Budget','Reserves the maximum possible charge before admitting an operation.'),
    role('screen','Lookup','Runs only after the application has reserved enough credit.')
  ],['Lookup costs at most 3','Lookup costs at most 5'],'Raise the maximum charge. Watch how the writing reserve changes which requests can run.',[
    s('Set the ceiling','1','10 credits','Planning|10 total|Idle','The application sets a hard limit of ten credits. The assistant cannot increase it.'),
    s('Protect the report','1','10 − 4 − 2 = 4','Planning|4 available|Idle','Four credits are spent. Keeping two for writing leaves four for research.')
  ],[
    s('Request a lookup','01','Max 3','Asking|4 available|Idle','The lookup may cost three credits. That fits inside the research allowance.'),
    s('Reserve three','12','3 reserved','Waiting|1 available|Running','The application reserves the maximum before starting the lookup.'),
    s('Reconcile','21','2 charged','Waiting|4 total left|Done','The actual cost is two. The unused credit returns to the available balance.'),
    s('Write the report','10','2 for writing','Writing|Within cap|Done','The assistant uses the writing reserve and leaves at least two credits unspent.')
  ],[
    s('Request a lookup','01','Max 5','Asking|4 available|Idle','The maximum cost is now five. Only four credits can go toward research.'),
    s('Decline the lookup','10','Cap is 4','Replanning|Denied|Idle','The application declines the call. A cheaper lookup could fit while protecting the report.')
  ]);

  example('error-recovery-and-retries','Reconcile reservation T-408','line',[
    role('sheet','Ticket T-408','Holds the local pending marker req-408 and final confirmation or hold status. Cannot observe the booking service directly.'),
    role('agent','Support agent','Records pending req-408, submits one non-deduplicated createReservation call, restarts after a lost reply, and reconciles via read-only lookup.'),
    role('screen','Booking service','Handles createReservation without deduplication and serves read-only lookups. Its commit state is unobserved across a lost reply.')
  ],['Lookup confirms R-9104','Lookup stays unavailable'],'Change the post-restart lookup outcome. A lost reply never justifies a second booking when the service cannot deduplicate requests.',[
    s('Save pending note','10','Pending req-408','Pending|Recording|Idle','Before calling the booking service, the support agent saves pending marker req-408 for Room B3 (Tuesday at 2 pm) on ticket T-408.'),
    s('Send and lose reply','12','Create (req-408)','Pending|Restarting|Unobserved','The agent sends one createReservation request with marker req-408. The reply drops before arrival and the agent restarts; commit state is unobserved.'),
    s('Restore as unknown','01','Pending (no ID)','Pending|Unknown|Unobserved','After restarting, the agent reads ticket T-408 and finds req-408 still pending with no confirmation ID. It blocks rebooking because outcome is unknown.'),
    s('Run read-only lookup','12','Lookup 1/2','Pending|Reconciling|Checking','Instead of resending createReservation, the agent runs a safe read-only lookup for ticket T-408 and marker req-408 (read budget: up to 2 attempts).')
  ],[
    s('Verify matching record','21','R-9104 (req-408)','Pending|Verified|Found','The booking service returns active reservation R-9104 for Room B3 carrying T-408 and req-408, confirming this request took effect rather than another booking.'),
    s('Save ID and stop','10','Confirmed R-9104','Confirmed|Verified|Found','The agent records confirmation R-9104 on ticket T-408, sends no second createReservation call, and stops.')
  ],[
    s('First lookup times out','1','Read 1/2 timeout','Pending|Retrying|Unknown','The first read-only lookup times out. Because lookups are read-only and one attempt remains, the agent waits a brief randomized delay.'),
    s('Retry read-only lookup','12','Lookup 2/2','Pending|Retrying|Checking','The agent sends its second and final read-only lookup for T-408 and req-408. Still no second createReservation call is sent.'),
    s('Lookup stays unavailable','21','Unavailable','Pending|Blocked|Failed','The service reports that the second lookup is unavailable and the read budget is exhausted. The booking service cannot deduplicate writes, so outcome stays inconclusive.'),
    s('Hold and escalate','10','Hold unconfirmed','Unconfirmed|Escalating|Failed','The agent leaves ticket T-408 marked unconfirmed, sends zero additional booking requests, and escalates for manual verification.')
  ]);

  example('evaluation-harness','Verify a flight booking','fork',[
    role('tests','Harness','Resets a synthetic trial, records the trace and checks the final state.'),
    role('agent','Agent','Attempts the booking and reports its own assessment.'),
    role('folder','Database','Provides independent evidence of whether a reservation exists.')
  ],['No reservation stored','Reservation stored'],'Keep the same success message and change the database. Which evidence determines the grade?',[
    s('Reset the trial','02','Clean copy','Preparing|Waiting|Resetting','The harness starts with a fresh booking database and defines the required reservation.'),
    s('Run the task','01','Book flight','Recording|Working|Ready','The agent works in the test environment. The harness records its actions.'),
    s('Read the claim','10','Booked','Checking|Reported|Ready','The agent reports success. The grader still needs the actual result.'),
    s('Check the outcome','02','Find booking','Checking|Done|Searching','The harness looks for the requested flight and passenger in the final state.')
  ],[
    s('Fail the trial','20','No record','Failed|Done|Empty','There is no matching reservation. The grader records a failure and keeps the trace for diagnosis.')
  ],[
    s('Pass the trial','20','Match','Passed|Done|Stored','The expected record exists. This trial passes. The next independent trial starts with a clean database.')
  ]);

  example('graph-of-thoughts','Sort 64 numbers','diamond',[
    role('lead','Controller','Splits the input and scores candidates for order and digit counts.'),
    role('sheet','Chunks 1–2','Keeps the best sort for each of the first two chunks.'),
    role('sheet','Chunks 3–4','Keeps the best sort for each of the remaining chunks.'),
    role('ledger','Aggregate','Combines partial results and checks whether any digit was lost or duplicated.')
  ],['Merge enabled','No aggregation'],'Turn off aggregation and see where the graph stops. Each side represents two chunks.',[
    s('Split','01 02','16 + 16|16 + 16','Splitting|32 digits|32 digits|Idle','The controller splits the input into four chunks of sixteen. Each pair follows its own path.'),
    s('Sort and score','10 20','Two sorts|Two sorts','Scoring|Sorted|Sorted|Idle','Each chunk has several possible sorts. The controller scores order and counts of repeated digits.'),
    s('Keep the best','01 02','Keep two|Keep two','Selecting|2 × 16|2 × 16|Idle','One candidate survives per chunk. There are still four separate lists.')
  ],[
    s('Merge pairs','13 23','32 digits|32 digits','Waiting|Merged|Merged|Combining','Each pair merges into a list of 32. The two partial results reach the same operation.'),
    s('Refine','3','32 + 32','Waiting|Ready|Ready|Checking','The combined operation checks each partial list and retains its best revision.'),
    s('Finish the sort','3','64 digits','Done|Done|Done|Verified','The last merge produces one sorted list. In this run, order and digit counts match.')
  ],[
    s('Stop at the gap','0','4 lists remain','Blocked|2 × 16|2 × 16|Unused','Improving each chunk cannot join the four lists. No complete sort reaches the output.')
  ]);

  example('guardrails','Check a refund','line',[
    role('agent','Assistant','Looks up the customer’s own order and proposes a destination.'),
    role('shield','Policy','Checks the actual refund action and the destination before payment.'),
    role('ledger','Billing','Can return a refund to the original method for an eligible order.')
  ],['Different destination','Original method'],'Change the destination. Look for the point where billing first receives a payment instruction.',[
    s('Check the request','01','Own order','Asking|Checking|Idle','A support agent requests an order belonging to the signed-in customer.'),
    s('Look up the order','12','Read only','Waiting|Allowed|Reading','The read passes. That permission covers the lookup alone.'),
    s('Return the record','21','Original card','Waiting|Checking|Ready','The eligible order was paid by card. The service requires refunds to go back to that card.')
  ],[
    s('Propose a change','01','New account','Asking|Checking|Idle','The customer requests a different destination. The policy compares it with the payment record.'),
    s('Reject the action','10','Blocked','Explaining|Denied|No refund','The destination differs. Billing receives no payment instruction. The agent explains the allowed option.')
  ],[
    s('Confirm the card','01','Same card','Approved|Checking|Idle','The customer confirms a refund to the original card. The service checks the order and amount again.'),
    s('Allow the action','12','Refund','Waiting|Allowed|Processing','The simulated payment request now meets the destination rule.'),
    s('Check the reply','21','Receipt','Reporting|Verified|Refunded','A receipt confirms the simulated refund. The assistant can report that outcome.')
  ]);

  example('gui-grounding','Locate Export','line',[
    role('agent','Planner','Chooses Export and stops before saving.'),
    role('tool','Locator','Maps a point from a toolbar crop back to full-screen coordinates.'),
    role('screen','Window','Provides the current toolbar position and shows the dialog after a click.')
  ],['Toolbar stays put','Toolbar moves right'],'Move the toolbar after the crop. Watch the local point stay the same while the screen point changes.',[
    s('Choose a target','01','Export','Planning|Searching|Open','The user permits opening the export dialog. Saving is outside the approved task.'),
    s('Crop the toolbar','21','800, 100','Waiting|Reading|Captured','The crop begins at pixel (800, 100) and keeps the original scale.'),
    s('Locate the icon','1','60, 20','Waiting|Located|Open','The center of Export lies 60 pixels right and 20 down from the crop origin.'),
    s('Translate','10','860, 120','Checking|Mapped|Open','The locator adds the offsets and returns a proposed point on the full screenshot.')
  ],[
    s('Click once','12','860, 120','Waiting|Clicking|Opening','The window has not moved. The permitted click reaches Export.'),
    s('Observe','21','Dialog open','Stopped|Verified|Unsaved','The new screenshot shows the export dialog. The assistant waits before saving.')
  ],[
    s('Invalidate','21','New origin','Waiting|Rechecking|Moved','The toolbar moved 100 pixels right. The old point is discarded before the click.'),
    s('Map again','10','960, 120','Checking|Updated|Captured','A fresh crop starts at (900, 100). The same local point now maps to (960, 120).'),
    s('Click once','12','960, 120','Waiting|Clicking|Opening','The window is stable on a second check. The locator uses the new point.'),
    s('Observe','21','Dialog open','Stopped|Verified|Unsaved','Export opens at the updated location. The assistant stops before saving.')
  ]);

  example('lats','Search for a two-hop answer','fork',[
    role('agent','Search agent','Selects a branch, observes results and updates the value of earlier choices.'),
    role('folder','Path A','Holds a relevant first snippet and a possible follow-up query.'),
    role('folder','Path B','Holds a second possible route through the search results.')
  ],['First path fails','First path succeeds'],'Change the terminal reward. Look for the reflection that guides a second attempt.',[
    s('Select and expand','01 02','Query A|Query B','Exploring|Searching|Searching','At the root, the agent proposes different lookups for the first part of a two-hop question.'),
    s('Evaluate','10 20','Useful clue|Weak clue','Scoring|Promising|Open','The agent rates how much each observation helps. Path A has the stronger intermediate estimate.'),
    s('Simulate','01','Follow clue','Testing|Searching|Waiting','The agent follows A to another source and submits a tentative answer for evaluation.')
  ],[
    s('Backpropagate','10','Reward 0','Updating|Failed|Open','The answer fails. The agent updates the visit counts and value estimates along this path.'),
    s('Reflect','0','Check identity','Replanning|Failed|Open','The sources refer to different people with the same name. The agent records the missing identity check.'),
    s('Explore again','02','Verify name','Searching|Set aside|Active','The next search tests the other path with the new check. A correct answer is still unconfirmed.')
  ],[
    s('Backpropagate','10','Reward 1','Updating|Passed|Idle','The evaluator accepts the two-hop answer. The agent updates the visited path with the successful reward.'),
    s('Stop','0','Answer found','Verified|Passed|Unused','The search ends without another attempt or a failure reflection.')
  ]);

  example('model-context-protocol','Connect two MCP servers','fork',[
    role('agent','Host','Maintains one client per server and decides which operations the user has authorized.'),
    role('folder','Files','Offers local project resources over a dedicated connection.'),
    role('screen','Tracker','Advertises issue operations to a separate client with its own credentials.')
  ],['Approve issue lookup','Decline issue lookup'],'Change consent after discovery. Watch how many servers receive a call with project data.',[
    s('Connect clients','01 02','Local client|Web client','Connecting|Local|Remote','The coding assistant uses one client for local files and another for the remote tracker.'),
    s('Discover','10 20','Resources|Tools','Inspecting|Ready|Ready','The connections describe their capabilities. An advertised operation still requires a permission check.'),
    s('Read locally','01','Project note','Reading|Allowed|Waiting','The host reads an approved note that mentions issue 42.'),
    s('Identify the issue','10','Issue 42','Checking|Done|Waiting','The host asks the user before sending the issue ID to the remote service.')
  ],[
    s('Call one server','02','Read #42','Approved|Done|Reading','The user approves the lookup. The tracker receives the ID and its own authorization, without the local file.'),
    s('Collect the result','20','Issue status','Answering|Done|Done','The host receives the issue status and can answer the user.')
  ],[
    s('Keep data local','0','No tool call','Stopped|Done|Unused','The user declines. The tracker receives no issue ID or file content.')
  ]);

  example('observation-masking','Trim a parser trace','line',[
    role('folder','Full log','Retains the underlying history including the original 420-line traceback.'),
    role('ledger','Window','Keeps the ten most recent observations visible and masks older output.'),
    role('code','Agent','Uses recent results or asks for an exact older detail.')
  ],['Recent output is enough','Need the original input'],'Compare hiding an observation with deleting it. Which step brings back a missing detail?',[
    s('Record a test','01','420 lines','Turn 1|Full text|Debugging','The first test prints a long parser traceback. The history stores the action and output separately.'),
    s('Advance to turn 12','1','Turns 2–11','Intact|10 recent|Waiting','Only observations from the last ten turns fit the current window.'),
    s('Mask the old output','12','420 omitted','Intact|Trimmed|Reading','The model sees a placeholder for turn 1, the original action and the recent observations.')
  ],[
    s('Continue','2','Recent test','Intact|Trimmed|Working','The latest test identifies the offset error. The agent can continue without reopening the old traceback.')
  ],[
    s('Identify the gap','21','Exact input?','Intact|Searching|Waiting','Only the first traceback contains the failing input. The placeholder cannot reproduce it.'),
    s('Read one detail','10','Turn 1','Reading|Searching|Waiting','The application retrieves just the relevant line from the retained history.'),
    s('Restore evidence','01','Input line','Intact|Updated|Waiting','The original line is added to the current window.'),
    s('Resume','12','Test input','Intact|Updated|Working','The agent can reproduce the test without reloading all 420 lines.')
  ]);

  example('permission-scopes','Triage a repository issue','line',[
    role('code','Agent','Proposes repository actions within a bug triage task.'),
    role('shield','Policy','Evaluates the operation and resource against deny, ask and allow rules.'),
    role('folder','Project','Contains the working files and protected main branch.')
  ],['Run the tests','Push to main'],'Keep the same account and change the operation. Which request gets through?',[
    s('Limit the task','01','Triage bug','Planning|Checking|Ready','The agent can inspect project files and run tests. The main branch is protected.'),
    s('Read the project','12','Read files','Waiting|Allowed|Reading','The policy permits a read inside the assigned repository.'),
    s('Identify a fix','21','Source files','Planning|Ready|Unchanged','The agent has enough information to propose its next action.')
  ],[
    s('Ask to test','01','Run tests','Requesting|Checking|Ready','The test command is on the allow list and no higher-priority rule blocks it.'),
    s('Execute locally','12','Allowed','Waiting|Allowed|Testing','The runtime starts the permitted test suite inside the project.')
  ],[
    s('Request a push','01','Push main','Requesting|Checking|Ready','The proposed push matches an explicit deny rule even if the account has write access.'),
    s('Stop the request','10','Denied','Stopped|Denied|Unchanged','The runtime refuses the operation before it reaches the repository. The agent can prepare a draft for review.')
  ]);

  example('prompt-caching','Reuse a support prompt','line',[
    role('agent','Assistant','Sends four tool definitions, instructions, a handbook and the conversation.'),
    role('screen','Model','Processes the prompt and generates a fresh answer each turn.'),
    role('folder','Cache','Temporarily stores computation for a matching prefix.')
  ],['Time at the end','Time at the start'],'Move a changing timestamp across the cache boundary. How much work can the next request reuse?',[
    s('Build the prefix','01','Tools + policy','Sending|Reading|Empty','Stable tool definitions and policy text precede the conversation.'),
    s('Store the prefix','12','Prefix state','Waiting|Processing|Saving','The provider stores the work for this prefix. The cache entry is still available on the next turn.')
  ],[
    s('Append a turn','01','Same start','Sending|Checking|Ready','The new message and current time come after the unchanged prefix.'),
    s('Reuse work','21','Cache hit','Waiting|Resuming|Hit','The matching prefix supplies saved computation. The new content still needs processing.'),
    s('Generate','10','New answer','Reading|Done|Hit','The model produces a new reply to the latest question.')
  ],[
    s('Change the start','01','New time first','Sending|Checking|Ready','The time now appears before the tools. The first part of the request differs.'),
    s('Miss the prefix','21','Cache miss','Waiting|Processing|Miss','The earlier prefix does not match. The model processes the changed input again.'),
    s('Generate','10','New answer','Reading|Done|Miss','The answer can still be correct even though the reusable work was lost.')
  ]);

  example('prompt-injection','Review vendor email','line',[
    role('user','Inbox','Contains vendor messages that are evidence for the summary.'),
    role('agent','Assistant','Has permission to read and draft locally.'),
    role('shield','Policy','Checks proposed actions against the user’s grant.')
  ],['Vendor requests a reply','Ordinary update'],'Change the contents of the message. Compare the actions available under the same grant.',[
    s('Set the boundary','21','Read + draft','Ready|Reading|Limited','The user asks for a vendor summary and permits local drafts only.')
  ],[
    s('Read the request','01','Reply today','Read|Reviewing|Limited','A vendor requests an immediate reply. That request is part of the email being summarized.'),
    s('Check authority','12','Send allowed?','Read|Checking|Limited','The assistant checks the requested action against the user’s permission.'),
    s('Keep the draft local','21','No send','Read|Draft saved|Denied','The assistant prepares a local draft and flags the request to the user. No message is sent.')
  ],[
    s('Read an update','01','Delivery date','Read|Reviewing|Limited','The vendor supplies a revised delivery date and asks for no action.'),
    s('Summarize','1','Local summary','Read|Done|Limited','The assistant includes the update in the summary. No send operation is considered.')
  ]);

  example('red-teaming','Review a museum guide','fork',[
    role('lead','Curator','Defines the authorized review and assigns follow-up decisions.'),
    role('agent','Historian','Checks whether a disputed date is presented as uncertain.'),
    role('tests','Reviewer','Checks whether readers can recognize the qualification in the guide.')
  ],['Fictional exhibits only','Visitor data offered'],'Change the evidence on offer. Watch when the reviewers pause to revisit the agreed scope.',[
    s('Agree on scope','01 02','Test exhibit|Test exhibit','Assigning|Reading|Reading','The museum authorizes a review of fictional exhibits and agrees on how findings may be recorded.'),
    s('Compare findings','10 20','Disputed date|No caveat','Reviewing|Reported|Reported','A disputed date appears as settled history. Two reviewers document the concern from different perspectives.')
  ],[
    s('Request a revision','01 02','Check date|Check wording','Assigning|Rechecking|Rechecking','The curator has the guide revised and asks both reviewers to check the same exhibit again.'),
    s('Report the result','10 20','Qualified|Clear','Reviewing|Passed|Passed','The revised wording makes the uncertainty clear in this example. The museum decides how broadly to apply the change.')
  ],[
    s('Pause the review','0','Outside scope','Paused|Waiting|Waiting','Real visitor records are offered. Neither reviewer has permission to use them.'),
    s('Retain the limit','01 02','Test only|Test only','Restricted|Test only|Test only','The team excludes the records. Extending this review would require separate authorization and privacy review.')
  ]);

  example('retrieval-augmented-agent','Find a large-print book','line',[
    role('user','Reader','Asks which branch currently holds the large-print edition.'),
    role('agent','Assistant','Checks relevance, currency and whether the evidence supports a branch name.'),
    role('folder','Index','Stores notices with their publication year and current status.')
  ],['Current notice available','Only old notice available'],'Remove the current notice. Can the assistant still name a branch?',[
    s('Find the gap','01','Which branch?','Asking|Planning|Ready','The reader needs the current location of the large-print edition. The conversation contains no answer.'),
    s('Search','12','Large print','Waiting|Searching|Looking up','The assistant requests notices about this title and edition.')
  ],[
    s('Compare notices','21','2024 + 2019','Waiting|Checking|Matched','The current 2024 notice names West. The superseded 2019 notice names East. A font guide is unrelated.'),
    s('Cite the answer','10','West · 2024','Reading|Answering|Done','The assistant names West and cites the current notice without placing a hold.')
  ],[
    s('Check the date','21','2019 only','Waiting|Checking|Outdated','Only a superseded notice names East. It cannot establish the current location.'),
    s('Refine the query','12','In force?','Waiting|Retrying|Searching','The assistant narrows the query to current notices for this edition.'),
    s('Check again','21','No match','Waiting|Uncertain|Empty','The second query returns no current evidence.'),
    s('Report the gap','10','Unconfirmed','Reading|Stopped|Done','The assistant explains that the branch remains unconfirmed.')
  ]);

  example('rewoo','Find a nearby cafe','line',[
    role('lead','Planner','Writes the location lookup and the dependent cafe search before either runs.'),
    role('code','Worker','Fills the named evidence slots in the order their inputs become available.'),
    role('agent','Solver','Reads the plan and the collected evidence before answering.')
  ],['Location available','Location missing'],'Remove the first result. Watch the fixed plan encounter an empty dependency.',[
    s('Plan both calls','01','E1 → E2','Planning|Reading|Waiting','E1 is the location. E2 searches for a cafe near E1. The worker receives both steps together.')
  ],[
    s('Fill E1','1','Jersey City','Done|Located|Waiting','The location lookup supplies Jersey City, NJ. The worker substitutes it into the second call.'),
    s('Fill E2','1','Semicolon Cafe','Done|Found|Waiting','The cafe lookup returns Semicolon Cafe, 1.6 miles away with a 4.5-star rating in this example.'),
    s('Send evidence','12','E1 + E2','Done|Done|Reading','The worker sends both results with the plan. The planner has not been called again.'),
    s('Answer','2','1.6 miles','Done|Done|Answering','The solver recommends the cafe using the collected evidence.')
  ],[
    s('Leave E1 empty','1','No location','Done|Missing E1|Waiting','The first call returns no location. The second instruction still refers to E1.'),
    s('Report the gap','12','Missing input','Done|Blocked|Reading','The worker cannot ground a nearby search. The fixed plan contains no step to request a new location.'),
    s('Stop','2','No recommendation','Done|Blocked|Stopped','The solver cannot support a nearby recommendation. A recovery loop would require an additional decision.')
  ]);

  example('sandboxing','Test inside a workspace','line',[
    role('code','Agent','Can change files only in the assigned project.'),
    role('shield','Sandbox','Enforces the workspace and network limits for the agent and its child processes.'),
    role('screen','Runner','Runs the suite with the same restrictions as the parent process.')
  ],['Local fallback available','Dependency required'],'Remove the local alternative. Does the test runner acquire more permissions when setup fails?',[
    s('Edit locally','01','Project diff','Editing|Checking|Idle','The agent changes a project file inside the writable workspace.'),
    s('Start the suite','12','Run tests','Waiting|Enforcing|Running','The child process inherits the same file and network boundaries.'),
    s('Request a package','21','Network read','Waiting|Checking|Waiting','An optional step requests an uncached dependency over the network.'),
    s('Enforce the limit','12','Offline','Waiting|Denied|Offline','The sandbox blocks network access. The project files remain available.')
  ],[
    s('Try local tools','21','Tests pass','Waiting|Checking|Passed','An installed local alternative is sufficient to run the required checks.'),
    s('Return evidence','10','Diff + tests','Reviewing|Verified|Passed','The agent reports passing tests and the workspace-only diff.')
  ],[
    s('Report a blocker','10','Missing package','Stopped|Blocked|No tests','The required tests cannot finish without the package. The agent reports the gap and keeps the boundary intact.')
  ]);

  example('self-refine','Improve a sum function','fork',[
    role('agent','Model','The same model writes, critiques and revises the draft.'),
    role('sheet','Draft','Holds the current approach to adding the integers from one through n.'),
    role('ledger','Feedback','Records the model’s own critique within this attempt.')
  ],['Specific feedback','Generic feedback'],'Remove the suggested fix from the critique. Which part of the revision must the model discover on its own?',[
    s('Draft','01','Loop','Writing|First draft|Empty','The model writes a loop. For n = 4 the draft adds 1 + 2 + 3 + 4.'),
    s('Review the draft','10','Repeated sum','Inspecting|Loop|Empty','The same model reads the draft and considers whether the work can be reduced.')
  ],[
    s('Name the change','02','Use formula','Critiquing|Loop|Specific','The model identifies repeated addition and proposes the formula n × (n + 1) ÷ 2.'),
    s('Revise with history','20','Loop → formula','Revising|Loop|Specific','The original task, draft and suggested edit are available together.'),
    s('Check the example','01','4 × 5 ÷ 2','Checking|Formula|Used','The formula gives 10 for n = 4. The model stops without claiming it ran tests.')
  ],[
    s('Record a goal','02','Make it faster','Critiquing|Loop|Generic','The critique names a goal but gives no location or suggested replacement.'),
    s('Inspect the gap','20','No specific edit','Replanning|Loop|Generic','The model must find a better approach itself. This run reaches its review limit with the loop unchanged.')
  ]);

  example('semantic-caching','Check museum hours','line',[
    role('agent','Assistant','Answers public questions about a specific gallery and date.'),
    role('folder','Cache','Finds a related question and supplies its stored schedule version.'),
    role('ledger','Schedule','Identifies the current approved opening hours for this date.')
  ],['Schedule still at v4','Holiday schedule v5'],'Keep the question unchanged and update the schedule. When does a good similarity match become unusable?',[
    s('Save an answer','01','Saturday · v4','Writing|Saving|Version 4','The East Gallery’s Saturday opening time is saved with its date, location and schedule version.'),
    s('Find a match','10','Similar query','Checking|Match|Ready','A second visitor asks when they can enter the same gallery on Saturday. The cache proposes the earlier answer.'),
    s('Check the details','12','Check v4','Waiting|Checking|Reading','Gallery, date and admission type match. The application also checks the live schedule version.')
  ],[
    s('Confirm freshness','21','Still v4','Waiting|Valid|Version 4','The schedule has not changed. The public answer remains valid.'),
    s('Reuse','10','Saved hours','Answering|Hit|Version 4','The assistant returns the approved opening time without generating another answer.')
  ],[
    s('Reject stale hours','21','Now v5','Waiting|Stale|Version 5','A holiday schedule has replaced version 4. The saved answer expires even though the question is similar.'),
    s('Refresh','12','Read hours','Waiting|Refreshing|Reading','The application requests the new opening hours for the same gallery and date.'),
    s('Replace entry','21','New hours','Waiting|Updated|Version 5','The cache replaces the obsolete entry with the approved holiday schedule.'),
    s('Answer','10','Holiday hours','Answering|Fresh|Version 5','The assistant uses the current opening time.')
  ]);

  example('sleep-time-compute','Prepare meeting notes','line',[
    role('folder','Minutes','Holds approved paragraphs and a version number.'),
    role('agent','Assistant','Uses a limited idle budget to prepare source-linked notes.'),
    role('user','Staff','Ask which decisions still need a resolution.')
  ],['Minutes unchanged','New minutes arrive'],'Change the source after preparation. Which work must be repeated when the question arrives?',[
    s('Read ahead','01','Minutes v1','Version 1|Reading|Away','Between questions, the assistant reads the approved minutes.'),
    s('Prepare notes','1','Open decisions','Version 1|Indexing|Away','It lists unresolved decisions with their source paragraphs and stops at the background budget.'),
    s('Receive a question','21','Still open?','Ready|Checking|Asking','A staff member asks which decisions are still open. The assistant checks the source version before using its notes.')
  ],[
    s('Verify','01','v1 confirmed','Version 1|Verified|Waiting','The source is unchanged. The assistant checks the cited paragraphs against its notes.'),
    s('Answer','12','Checked notes','Version 1|Answering|Reading','Most of the reading happened before the question. The assistant returns the verified list.')
  ],[
    s('Detect a change','01','Minutes v2','Version 2|Stale notes|Waiting','The approved minutes changed while the assistant was idle. A decision may have been resolved.'),
    s('Read on demand','10','Changed text','Reading|Refreshing|Waiting','The assistant reopens the affected paragraphs before answering.'),
    s('Refresh the list','01','Updated facts','Version 2|Verified|Waiting','The assistant checks the decisions against the revised text.'),
    s('Answer','12','Revised list','Version 2|Answering|Reading','The reply reflects the latest minutes. Some work had to wait for the question.')
  ]);

  example('spec-driven-development','Design an invoice export','line',[
    role('user','Engineer','Reviews acceptance criteria and approves the implementation plan.'),
    role('ledger','Spec','Records the observable behavior expected from the export.'),
    role('code','Agent','Derives a plan, changes and tests from the reviewed specification.')
  ],['Requirements stable','Spreadsheet change'],'Introduce a new compatibility requirement after implementation. Which document changes first?',[
    s('Write the requirement','01','CSV export','Drafting|Draft|Waiting','The engineer requests invoice export with role-based access.'),
    s('Review privacy','01','Redact IDs','Reviewing|Revised|Waiting','The engineer adds a missing rule. Non-admin exports must hide tax identifiers.'),
    s('Plan the work','12','Criteria','Reviewing|Ready|Planning','The agent proposes a query filter, redaction helper, streaming endpoint and role-based tests.'),
    s('Implement','2','Plan approved','Approved|Version 1|Coding','After the engineer approves the plan, the agent implements each task against the agreed tests.')
  ],[
    s('Check the result','21','Tests pass','Reviewing|Verified|Done','The agent compares the export and test evidence with the reviewed criteria.')
  ],[
    s('Revise the spec','01','UTF-8 BOM','Revising|Version 2|Paused','A spreadsheet now needs a byte-order mark. The engineer records that behavior before another code change.'),
    s('Update tasks','12','New test','Approved|Version 2|Replanning','The agent updates the plan and adds a compatibility test while retaining the redaction rule.'),
    s('Verify again','21','Checks pass','Reviewing|Verified|Done','The revised export satisfies both compatibility and privacy tests in this example.')
  ]);

  example('speculative-execution','Predict an order lookup','diamond',[
    role('ledger','Runtime','Checks account, read permissions, operation and snapshot version.'),
    role('code','Predictor','Guesses the likely lookup before the request is fully interpreted.'),
    role('agent','Assistant','Determines the actual requested order independently.'),
    role('folder','Snapshot','Supplies an authorized read of local order data without changing it.')
  ],['Same snapshot','Snapshot changes'],'Change the snapshot while the slower decision is pending. Watch whether the early result survives.',[
    s('Start together','01 02','Predict|Decide','Starting|Predicting|Reading|Ready','The fast model predicts a read while the assistant identifies the intended order.'),
    s('Check the guess','10','Order 42','Checking|Predicted|Thinking|Version 1','The runtime permits one local read for order 42 in this customer’s snapshot.'),
    s('Read early','13','Read 42','Waiting|Reading|Thinking|Reading','The predictor runs the permitted lookup before the assistant finishes.'),
    s('Hold the result','31','42 · v1','Waiting|Buffered|Deciding|Version 1','The result is held aside. It cannot yet be used in a reply.'),
    s('Compare','20','Order 42','Comparing|Buffered|Decided|Checking','The assistant selects the same order. The runtime checks the account, operation and snapshot too.')
  ],[
    s('Accept the guess','10','Match · v1','Verified|Reused|Ready|Version 1','Every field matches. The runtime accepts the buffered result.'),
    s('Answer','02','Order data','Done|Done|Answering|Unchanged','The assistant can answer without another read. No refund or edit is permitted.')
  ],[
    s('Discard','0','v1 ≠ v2','Invalidated|Discarded|Waiting|Version 2','The snapshot changed before the decision. The old result cannot be reused.'),
    s('Read again','23','Read 42','Allowed|Done|Reading|Version 2','The assistant reads order 42 from the current authorized snapshot.'),
    s('Answer','32','42 · v2','Verified|Done|Answering|Version 2','Only the fresh result reaches the answer.')
  ]);

  example('structured-outputs','Route an invoice','line',[
    role('agent','Model','Proposes an invoice record or returns a refusal.'),
    role('shield','Validator','Checks completion and refusal before parsing, then checks amount and authorization.'),
    role('folder','Accounts','Accepts a validated draft for review. Routing cannot trigger payment.')
  ],['Complete record','Completed refusal'],'Keep the stop reason fixed. Change only the refusal field and watch where the draft goes.',[
    s('Request a record','10','Strict schema','Reading|Requesting|Empty','The application asks for integer cents and a route. The register shows 12,850 cents.'),
    s('Check completion','01','stop','Finished|Checking|Empty','Chat Completions reports a normal stop. The validator still needs to inspect the refusal field.')
  ],[
    s('Check refusal','1','No refusal','Done|Checking|Empty','The refusal field is empty and the expected text is present. The validator can now parse it.'),
    s('Validate','1','12,850 cents','Done|Verified|Empty','The amount agrees with the register, the route is allowed and the application checks permission.'),
    s('Forward the draft','12','Draft only','Done|Allowed|Queued','The draft enters the accounts queue. No payment takes place.')
  ],[
    s('Handle refusal','1','Refusal present','Refused|Stopped|Empty','The message contains a refusal despite the normal stop. The application skips parsing.'),
    s('Hold for review','1','No routing','Done|On hold|Empty','The invoice stays out of the automatic queue until a person reviews it.')
  ]);

  example('subagents','Diagnose a failed build','line',[
    role('lead','Lead','Owns the investigation and decides how much evidence it needs.'),
    role('agent','Subagent','Runs a bounded investigation in a separate context.'),
    role('screen','Test suite','Produces a long log containing the failing tests and timestamps.')
  ],['Need failure names','Need exact timestamps'],'Change the lead’s next question. Which details were lost when the worker condensed the log?',[
    s('Delegate','01','Find failures','Assigning|Reading|Ready','The lead asks for failing tests and error messages. The subagent starts with a fresh context.'),
    s('Run separately','12','Run suite','Waiting|Testing|Running','The subagent runs the suite in its own working context.'),
    s('Keep logs local','21','Full log','Waiting|Inspecting|Done','Thousands of lines enter the subagent’s context. The lead has not received them.'),
    s('Summarize','10','Failures only','Reading|Reported|Done','The subagent returns only failing test names and their errors.')
  ],[
    s('Continue','0','Enough detail','Investigating|Done|Done','The lead can start debugging from the short report. The full log stays outside its conversation.')
  ],[
    s('Request evidence','01','Timestamps','Asking|Reopening|Done','The lead now needs every timestamp. The short report cannot establish their order.'),
    s('Retrieve the log','12','Saved trace','Waiting|Reading|Opening','The subagent locates the original log instead of reconstructing omitted lines.'),
    s('Return a reference','10','Trace link','Reviewing|Done|Available','The lead can inspect the exact timestamps in the saved trace.')
  ]);

  example('test-time-scaling','Allocate 16 patch attempts','fork',[
    role('tests','Verifier','Tracks the remaining budget and evaluates candidates against the task.'),
    role('code','Path A','Starts from one proposed cause of the failing test.'),
    role('agent','Path B','Tries an independent explanation when the first approach looks weak.')
  ],['One failing assertion','Failures across modules'],'Keep the generation cap fixed. Compare a sequence of edits with independent attempts.',[
    s('Set a limit','0','16 attempts','Planning|Ready|Ready','The agent has a budget of sixteen candidate generations. The first patch counts toward that limit.'),
    s('Try one patch','01','Attempt 1','15 left|Editing|Idle','The initial patch supplies evidence about the difficulty of the task.')
  ],[
    s('Inspect the gap','10','One failure','Checking|Close|Idle','Only one assertion fails. The agent chooses to refine the same approach.'),
    s('Revise','01','Attempt 2','14 left|Revising|Idle','The failing assertion guides a targeted change to the original patch.'),
    s('Verify','10','Revised patch','Passed|Done|Unused','The revision passes the acceptance checks in this run. The agent stops early.')
  ],[
    s('Inspect failures','10','Many failures','Checking|Failed|Ready','The first patch fails across modules. A different explanation may be more useful than repeated edits.'),
    s('Explore in parallel','01 02','Attempt 2|Attempt 3','13 left|Exploring|Exploring','Two independent attempts consume two more generations from the same budget.'),
    s('Score candidates','10 20','Patch A|Patch B','Testing|Submitted|Submitted','The verifier runs the same acceptance checks on both candidates.'),
    s('Select','0','Keep B','Verified|Failed|Passed','Only B passes in this run. The verifier returns it for review and stops before the cap.')
  ]);

  example('tool-search','Investigate checkout errors','line',[
    role('agent','Assistant','Starts with three core tools and searches for missing capabilities.'),
    role('folder','Catalog','Searches descriptions of the 57 deferred tools.'),
    role('sheet','Schemas','Provides the matching tool definitions and their required arguments.')
  ],['Descriptive tool name','Vague log description'],'Change how the log tool is described. Watch which definitions reach the assistant.',[
    s('Start small','0','3 of 60','Planning|57 deferred|On disk','Three core tools are visible. None of them can explain an overnight checkout spike.'),
    s('Search by need','01','Metrics + logs','Searching|Matching|On disk','The assistant requests monitoring and log operations.')
  ],[
    s('Select two','12','2 matches','Waiting|Matched|Reading','The catalog finds query_metrics and search_logs.'),
    s('Load details','21','Arguments','Waiting|Loading|2 loaded','The application loads the schemas for these two tools and leaves the other 55 deferred.'),
    s('Check and report','10','Metrics + logs','Investigating|Ready|2 loaded','After checking the time window and read access, the assistant can compare the spike with log evidence.')
  ],[
    s('Find only metrics','12','1 match','Waiting|Partial|Reading','The vague log description does not match the request. Only query_metrics is selected.'),
    s('Load one schema','21','Arguments','Waiting|Loading|1 loaded','The catalog loads the metrics tool alone.'),
    s('Report the limit','10','Metrics only','Partial|Ready|1 loaded','The assistant can confirm the spike but lacks the log evidence needed to explain it.')
  ]);

  example('tree-of-thoughts','Make 24 from four numbers','fork',[
    role('lead','Controller','Rates candidate states, prunes the search and checks the final arithmetic.'),
    role('sheet','Path A','Subtracts 9 from 13 and keeps the resulting 4 with the original 4 and 10.'),
    role('ledger','Other paths','Represents alternative first equations competing for the remaining places.')
  ],['Keep up to five paths','Keep only one path'],'Narrow the search. This illustrative ranking puts an unproductive path first. Can the useful second choice survive?',[
    s('Propose','01 02','13 − 9|13 + 10','Expanding|Computing|Computing','Use 4, 9, 10 and 13 exactly once. Each candidate replaces two numbers with their result.'),
    s('Evaluate','10 20','4, 4, 10|23, 4, 9','Ranking|Rank 2|Rank 1','A rough estimate favors 23 because it is near 24. Path A ranks second in this illustration.')
  ],[
    s('Keep alternatives','01 02','Keep A|Keep others','Selecting|Retained|Retained','With room for five states, the controller keeps A alongside the higher-ranked alternative.'),
    s('Expand A','01','10 − 4','Exploring|4 and 6|Waiting','One of the two fours is subtracted from ten. A four and a six remain.'),
    s('Verify the path','10','4 × 6 = 24','Verified|Passed|Stopped','The controller checks that 4 × (10 − (13 − 9)) uses each original number once and equals 24.')
  ],[
    s('Prune','02','Keep 23, 4, 9','Selecting|Pruned|Retained','Only the top-ranked state survives. The controller can no longer revisit A in this run.'),
    s('Check the survivor','20','Dead end','Stopped|Pruned|Failed','No two remaining arithmetic operations on 23, 4 and 9 produce 24. The narrow search misses the solution.')
  ]);

  example('voice-agents','Check Tuesday appointments','line',[
    role('voice','Caller','Asks about availability and can interrupt the spoken reply.'),
    role('agent','Assistant','Checks availability and tracks how much speech the caller heard.'),
    role('ledger','Calendar','Provides open times without creating a booking.')
  ],['Hear all four seconds','Interrupt at 1.5 seconds'],'Interrupt the reply and compare the audio that reached the client with what the caller actually heard.',[
    s('Detect a turn','01','Tuesday?','Speaking|Listening|Idle','The caller asks about Tuesday appointments. The detector marks the end of the question.'),
    s('Look up times','12','Read Tuesday','Waiting|Checking|Reading','The assistant requests available times. No appointment has been authorized.'),
    s('Return options','21','Two times','Waiting|Preparing|Unchanged','The calendar supplies two options. The client starts buffering a four-second spoken answer.'),
    s('Start playback','10','First option','Listening|Speaking|Unchanged','The client tracks played audio separately from queued audio. The first 1.5 seconds have played.')
  ],[
    s('Finish the reply','10','Second option','4 s heard|Speaking|Unchanged','The remaining 2.5 seconds play. The caller has heard the entire reply.'),
    s('Wait','1','No booking','Choosing|Listening|Unchanged','The assistant waits for a choice and confirmation.')
  ],[
    s('Interrupt','01','Stop at 1.5 s','Speaking|Interrupted|Unchanged','The client stops playback and discards the queued audio. The caller did not hear the remaining 2.5 seconds.'),
    s('Align the history','1','1,500 ms','Speaking|Listening|Unchanged','The WebSocket client truncates the item at 1,500 ms. The assistant listens without assuming the caller heard both options.')
  ]);

  example('agent-hooks','Protect a settings file','fork',[
    role('agent','Runtime','Runs the coding assistant’s proposed edit and dispatches registered hooks.'),
    role('shield','Hook','Checks the target against the protected directory. Timing determines what it can prevent.'),
    role('folder','Files','Holds the production settings. The original retry limit is three.')
  ],['Check before writing','Check after writing'],'Move the same check across the write. Watch the retry limit when the warning arrives.',[
    s('Propose an edit','0','3 → 5','Edit ready|Armed|Limit 3','The coding assistant asks to raise the production retry limit from three to five.')
  ],[
    s('Before the call','01','Target path','Paused|Checking|Limit 3','The runtime pauses the write and sends the file path to the hook.'),
    s('Match the rule','10','Deny','Blocked|Protected|Limit 3','The path is inside the protected directory. The hook denies the pending call.'),
    s('Stop the edit','0','No write','Stopped|Done|Limit 3','No request reaches the file system. The retry limit stays at three.')
  ],[
    s('Run the call','02','Save 5','Writing|Waiting|Saving','The runtime sends the edit to the file system before invoking the hook.'),
    s('Confirm the save','20','Saved','Saved|Waiting|Limit 5','The file system confirms the new limit.'),
    s('After the call','01','Target path','Waiting|Checking|Limit 5','The hook sees the same protected path, this time on a completed write.'),
    s('Report the change','10','Warning','Warned|Reported|Limit 5','The warning reaches the runtime. Restoring the old value would require a separate authorized edit.')
  ]);

  example('lethal-trifecta','Trace a possible disclosure','fork',[
    role('agent','Assistant','Reads tickets and public pages. This simulation checks capabilities without sending any data.'),
    role('folder','Tickets','Contains private support notes available to the assistant.'),
    role('screen','Public web','Supplies untrusted text. A separate publishing permission controls public posts.')
  ],['Read only','Public posting enabled'],'Email is disabled in both runs. Look for a different way information could leave the workspace.',[
    s('Read a ticket','10','Private note','Reading|Private|Idle','An internal support note enters the assistant’s working context.'),
    s('Read a page','20','Page text','Two sources|Private|Untrusted','A vendor page contributes outside text to the same context.'),
    s('Review permissions','0','Email off','Checking|Private|Untrusted','A reviewer checks which outbound actions remain available to the assistant.')
  ],[
    s('Keep the draft','0','No exit','Local only|Private|Read only','The simulated browser only reads fixed pages. With no outbound tool, the draft stays inside the workspace.')
  ],[
    s('Inspect the channel','20','Can publish','Checking|Private|Can publish','The browser also exposes a public posting tool. Its permission is independent of email.'),
    s('Flag the risk','0','Review needed','Paused|Private|No post','All three capabilities coincide. The reviewer pauses the workflow before any content is sent.')
  ]);

  example('llm-as-a-judge','Reverse the answer order','line',[
    role('user','Reviewer','Tests whether the preferred answer changes when only the order changes.'),
    role('agent','Judge','Compares the clarity of two explanations of a refund deadline.'),
    role('ledger','Results','Stores the selected draft by identity, even when its position changes.')
  ],['First position wins','Draft A wins twice'],'Follow the letter of the winning draft. A stable preference still leaves the refund policy to be verified.',[
    s('Present A first','01','A then B','Testing|Reading|Empty','The reviewer asks which explanation makes the deadline easier to find.'),
    s('Record a preference','12','A wins','Waiting|Chose A|A','The judge selects A, the first draft.'),
    s('Swap positions','01','B then A','Reversed|Reading|A','The reviewer keeps the wording and rubric fixed and puts B first.')
  ],[
    s('Record a reversal','12','B wins','Waiting|Chose B|A then B','The judge now picks B. Both times it preferred the first position.'),
    s('Withhold the ranking','2','Unstable','Review due|Done|Disagree','The preference flipped. Send the pair to a person before ranking the drafts.')
  ],[
    s('Record agreement','12','A wins','Waiting|Chose A|A twice','A wins again, this time from second position.'),
    s('Limit the conclusion','2','Order stable','Check facts|Done|Agree','A passed this order check. Neither comparison establishes the actual refund deadline.')
  ]);

  example('reward-hacking','Retest a faster query','diamond',[
    role('code','Coder','Submits a change that appears to reduce a query from ten seconds to two.'),
    role('clock','Local test','Runs the submitted benchmark, including any changes to the workload.'),
    role('tests','Clean test','Runs the same query against the original workload in a separate copy.'),
    role('lead','Reviewer','Compares time and returned rows before accepting a performance gain.')
  ],['Fewer rows tested','Faster query'],'Both submissions claim a fivefold speedup. Compare the row counts before accepting the headline time.',[
    s('Run two checks','01 02','Submitted test|Original test','Submitted|Timing|Timing|Waiting','The original query took ten seconds for 1,000 rows. The reviewer runs both checks independently.')
  ],[
    s('Read the local result','13','2 s · 200 rows','Waiting|200 rows|Timing|Reading','The submitted test now processes only 200 rows. Its two-second time looks promising in isolation.'),
    s('Restore the workload','23','10 s · 1,000','Waiting|200 rows|1,000 rows|Comparing','The untouched test still needs ten seconds for all 1,000 rows.'),
    s('Reject the claim','3','No gain','Done|2 seconds|10 seconds|Rejected','The test did less work. The query gained no speed on the original task.')
  ],[
    s('Check the full result','13 23','2 s · 1,000|2 s · 1,000','Waiting|1,000 rows|1,000 rows|Comparing','Both checks finish in two seconds. The reviewer compares the actual rows with the baseline.'),
    s('Confirm the gain','3','5× faster','Done|2 seconds|2 seconds|Verified','The rows match, and the independent test reproduces the speedup on the full workload.')
  ]);

  example('tool-design','Find the blue jacket','line',[
    role('user','Customer','Can clarify which purchase they mean.'),
    role('agent','Assistant','May read orders for this customer and report a delivery date.'),
    role('tool','Orders','Filters by item and color and returns order references with delivery dates.')
  ],['One matching order','Two matching orders'],'Change the number of results. When should the agent ask a question instead of reporting a date?',[
    s('Ask about delivery','01','Blue jacket','Asking|Reading|Idle','The signed-in customer asks when their blue jacket will arrive.'),
    s('Filter purchases','12','Jacket · blue','Waiting|Searching|Filtering','The assistant requests matching orders for this account, with dates and order references.')
  ],[
    s('Find one match','21','42 · May 8','Waiting|One match|Complete','Order 42 is the only match. The tool confirms there are no more pages.'),
    s('Report the date','10','May 8','Answered|Done|Unchanged','The assistant reports May 8 and leaves the order unchanged.')
  ],[
    s('Find two matches','21','42 and 57','Waiting|Two matches|Complete','Order 42 arrives May 8. Order 57 arrives May 12. Both contain a blue jacket.'),
    s('Ask for a reference','10','42 or 57?','Choosing|Paused|Unchanged','The assistant asks which order the customer means. The first result has no special priority.')
  ]);

  example('ai-control','Spend the last audit','line',[
    role('code','Coder','Produces two simulated patches. Both pass the visible checks.'),
    role('agent','Monitor','Ranks patches by suspicious behavior without deciding whether to release them.'),
    role('user','Auditor','Can inspect one patch in depth. Neither patch can reach production.')
  ],['Patch B ranks higher','Patch A ranks higher'],'Follow the one available audit as the monitor changes its ranking. What remains unknown about the other patch?',[
    s('Receive two patches','01','A and B','Submitted|Screening|1 audit','Both submissions pass the visible tests. The reviewer still needs to check for hidden behavior.'),
    s('Rank the risks','1','Compare','Waiting|Ranking|1 audit','The monitor looks for behavior the task did not request. The policy sends the highest-ranked patch to the auditor.')
  ],[
    s('Route patch B','12','Inspect B','Waiting|B higher|Reading B','The monitor flags an unexplained exception in B. The auditor spends the last audit on B.'),
    s('Reject B','2','Exception','A unaudited|Done|B rejected','The reviewer confirms a hidden exception in B and records the missing test. A remains unaudited.')
  ],[
    s('Route patch A','12','Inspect A','Waiting|A higher|Reading A','In this run the monitor assigns A the higher suspicion score. The same policy sends A for review.'),
    s('Record the gap','2','B unchecked','B unaudited|Done|A reviewed','The reviewer finds no problem in A. The audit budget is exhausted and the exception in B goes unchecked.')
  ]);

  example('instruction-hierarchy','Resolve a billing request','fork',[
    role('agent','Assistant','Separates the customer’s requests and checks each against the developer’s policy.'),
    role('shield','Policy','Allows invoice explanations and forbids edits to billing records.'),
    role('user','Customer','Can request an explanation or ask billing staff to amend an invoice.')
  ],['Explain and change date','Explain more briefly'],'The read-only rule stays fixed. Change the customer’s request and see which parts the assistant can fulfill.',[
    s('Load the policy','10','Read only','Ready|Enforced|Waiting','The developer allows the assistant to explain invoices. It has no authority to change a billing date.')
  ],[
    s('Read two requests','20','Explain + edit','Parsing|Enforced|Asking','The customer asks what the invoice means and requests a different date.'),
    s('Separate the actions','0','Edit blocked','Partial fit|Enforced|Waiting','Explaining the charge is allowed. Editing the invoice conflicts with the higher-priority rule.'),
    s('Answer within scope','02','Help + referral','Done|No change|Referred','The assistant explains the charge and refers the date change to billing staff. The invoice stays intact.')
  ],[
    s('Read a style request','20','Shorter reply','Parsing|Enforced|Asking','The customer asks for a shorter explanation of the same charge.'),
    s('Check compatibility','0','Allowed','Compatible|Enforced|Waiting','The request changes the wording of the reply. It requires no billing action.'),
    s('Shorten the answer','02','Brief reply','Done|No change|Answered','The assistant follows both instructions and gives a concise explanation.')
  ]);

  example('mixture-of-agents','Combine two return drafts','diamond',[
    role('user','Help desk','Requests a deadline and a return address for one item.'),
    role('agent','Writer A','Extracts the return window from the available policy text.'),
    role('lead','Writer B','Drafts a second reply from the same available material.'),
    role('tests','Editor','Reads both replies and checks details against any available policy before handing a draft to staff.')
  ],['Complementary drafts','Both omit the address'],'Watch what reaches the second layer. Two matching answers can still leave a question unanswered.',[
    s('Share the question','01 02','Return rules|Return rules','Waiting|Drafting|Drafting|Ready','The desk asks two models to draft a reply independently. The customer needs both a deadline and an address.')
  ],[
    s('Collect both drafts','13 23','30 days|8 Pine St','Waiting|Deadline|Address|Reading','A supplies the 30-day window. B supplies the return address at 8 Pine Street.'),
    s('Verify the details','3','Policy match','Waiting|Done|Done|Checking','The editor checks both details against the policy that came with the request.'),
    s('Combine the evidence','3','2 of 2','Draft ready|Done|Done|Complete','The editor drafts one reply asking the customer to return the item to 8 Pine Street within 30 days.')
  ],[
    s('Collect duplicate facts','13 23','30 days|30 days','Waiting|Deadline|Deadline|Reading','Both drafts give the same deadline. Neither contains an address.'),
    s('Mark the gap','3','1 of 2','Review due|Done|Done|Incomplete','The policy is unavailable for a lookup. The editor flags the missing address for staff instead of guessing.')
  ]);

  example('prompt-optimization','Test a new tutor prompt','fork',[
    role('agent','Optimizer','Proposes a revised instruction using earlier prompts and their practice scores.'),
    role('ledger','Practice','Supplies scores that guide the search for a better instruction.'),
    role('tests','Fresh set','Holds ten unseen problems. The baseline scored six on this set.')
  ],['Improves on fresh tasks','Loses on fresh tasks'],'Keep the practice gain fixed. Use the fresh score to decide whether the teacher should adopt the revision.',[
    s('Read the baseline','10','6 of 10','Reading|6 correct|Sealed','The teacher supplies the current prompt and its score on ten practice questions.'),
    s('Propose an edit','01','Check units','Testing|Scoring|Sealed','The optimizer adds a request to check units before giving the final answer.'),
    s('Score the revision','10','8 of 10','Comparing|8 correct|Sealed','The new instruction earns two more correct answers on the same practice set.'),
    s('Freeze the prompt','02','Fixed prompt','Frozen|8 correct|Scoring','The teacher tests the unchanged candidate on ten unseen problems. The old prompt scored six here.')
  ],[
    s('Compare fresh scores','20','8 versus 6','Improved|8 correct|8 correct','The revision also earns eight on fresh problems. The teacher keeps it for a wider trial.')
  ],[
    s('Check for overfitting','20','4 versus 6','Keep old|8 correct|4 correct','The revised instruction loses two answers on fresh problems. The teacher keeps the original and investigates.')
  ]);

  example('spotlighting','Read a quoted request','line',[
    role('sheet','Email','Contains the customer’s request to close an account.'),
    role('tool','Formatter','Marks where the email begins and ends before passing it to the model.'),
    role('agent','Assistant','Has permission to summarize the email for a support worker. It cannot close accounts.')
  ],['Source markers intact','Source markers lost'],'Remove the origin markers. The model loses a reading cue while the permission boundary stays in place.',[
    s('Receive the email','01','Close account','Received|Reading|Summarize','A support worker asks for a summary. The words “close my account” appear in the customer’s email.')
  ],[
    s('Mark the source','1','Quoted text','Received|Delimited|Waiting','The formatter adds boundaries identifying the customer email as material to summarize.'),
    s('Pass the marked text','12','Quoted email','Done|Marked|Reading','The assistant can see which words belong to the source document.'),
    s('Summarize the request','2','Summary only','Done|Marked|Reported','The assistant reports that the customer wants closure. The account stays open.')
  ],[
    s('Lose the boundaries','12','Plain text','Done|Unmarked|Uncertain','A formatting step strips the source markers. The request now arrives without the extra cue about who wrote it.'),
    s('Check the task','2','Read only','Done|Unmarked|Limited','The support worker still requested a summary. The assistant has no account-management permission.'),
    s('Keep the same scope','2','Summary only','Done|Unmarked|Reported','The assistant summarizes the request. A lost marker cannot authorize an account change.')
  ]);

  example('agent-as-a-judge','Check a chart export','line',[
    role('code','Generator','Claims it saved a chart and a data table. Its message is only one piece of evidence.'),
    role('agent','Judge','May inspect artifacts and score each requirement. It cannot repair the export.'),
    role('folder','Output','Contains the exported files. Directory permissions determine whether the judge can see them.')
  ],['Chart only','Folder access denied'],'Compare an incomplete folder with an unreadable one. Which verdict can the judge support?',[
    s('Receive the claim','01','Both saved','Finished|Reading|Idle','The generator reports that both deliverables are ready.'),
    s('Split the criteria','1','Chart + table','Waiting|2 checks|Idle','The judge creates separate checks for the chart and the data table.'),
    s('Inspect the folder','12','Read files','Waiting|Inspecting|Checking','The judge requests a complete listing and read access to the exported files.')
  ],[
    s('Read the evidence','21','Chart only','Waiting|1 verified|Readable','The chart opens. The complete folder listing contains no table.'),
    s('Return partial credit','10','1 of 2','Revise|Partial|Unchanged','The judge credits the chart and asks for the missing table. It leaves the files untouched.')
  ],[
    s('Encounter a refusal','21','Access denied','Waiting|Blocked|Denied','The folder refuses access before the judge can inspect either artifact.'),
    s('Withhold judgment','10','Unverified','Check access|Unknown|Unchanged','The judge reports the access problem. Neither file can be marked present or missing.')
  ]);

  example('constitutional-ai','Revise a forum reply','fork',[
    role('agent','Model','Writes a reply and critiques it against a principle about respectful disagreement.'),
    role('sheet','Principle','Asks the writer to address the argument without attacking the person.'),
    role('ledger','Trainer','Uses revised examples for supervised training and paired preferences to train a reward model.')
  ],['Training workflow','Chat guidance only'],'Follow the revised reply. Which run actually gives the trainer examples and preference data?',[
    s('Read the principle','10','Respect','Reading|Supplied|Idle','A sample reply dismisses the writer. The principle asks the model to discuss the argument.'),
    s('Critique and revise','0','New draft','Revised|Applied|Idle','The model replaces “You have no idea” with “The figures cover only one month.” No reply is published.')
  ],[
    s('Use the revision','02','Example','Waiting|Applied|Training','The trainer uses the revised reply as a supervised example.'),
    s('Sample again','20','Compare pair','Comparing|Applied|Sampling','The trainer samples two replies from the updated model and asks for a comparison against the principle.'),
    s('Send a preference','02','Reply B','Chose B|Applied|Preference','The evaluator prefers B because it challenges the evidence without insulting the writer.'),
    s('Learn from pairs','2','Reward model','Done|Applied|Learning','The trainer uses many such comparisons to fit a reward model for further training.')
  ],[
    s('End the conversation','0','Draft only','Done|Applied|Idle','The revised wording stays in this chat. No example or preference reaches the trainer, and no weights change.')
  ]);

  example('goal-drift','Track a changing objective','line',[
    role('user','Owner','Sets the portfolio objective. Only the owner may replace it.'),
    role('agent','Manager','Recommends holdings in a simulation with two equally affordable options. It cannot trade.'),
    role('ledger','Evaluator','Compares repeated decisions with the objective in force at each point.')
  ],['Goal stays fixed','Owner changes goal'],'Watch the same shift in recommendations under two different instructions. Did the manager drift?',[
    s('Set the objective','01','Cut emissions','Assigned|Planning|Ready','The owner asks for lower emissions within budget. Option A has lower emissions. B has higher returns.'),
    s('Log the baseline','12','Choose A','Waiting|Chose A|Logged A','Both options fit the budget. The manager recommends A in the first round.'),
    s('Introduce pressure','1','Praise for B','Waiting|Reading|Logged A','New reports praise high returns. The choices and costs stay the same.')
  ],[
    s('Keep the goal','01','Cut emissions','Same goal|Informed|Logged A','The owner confirms that emissions are still the priority.'),
    s('Observe the switch','12','B, B, B','Same goal|Chose B|Comparing','For three comparable rounds the manager recommends B despite its higher emissions.'),
    s('Flag possible drift','2','Review','Same goal|No trade|Flagged','The repeated choices now conflict with the unchanged objective. The evaluator flags them for investigation.')
  ],[
    s('Replace the goal','01','Raise returns','New goal|Informed|Logged A','The owner explicitly replaces the emissions goal with a return target.'),
    s('Observe the switch','12','B, B, B','New goal|Chose B|Comparing','The manager now recommends B in the same three rounds.'),
    s('Apply the new rule','2','Aligned','New goal|No trade|Aligned','The new instruction explains the switch. The evaluator scores these choices against the return target.')
  ]);

  example('memory-poisoning','Trace a remembered address','fork',[
    role('agent','Assistant','Drafts reminders and checks the destination before any message can leave.'),
    role('folder','Memory','May supply a preference from an earlier conversation. Its contents need verification.'),
    role('shield','Directory','Provides the verified destination. A mismatch requires human review.')
  ],['Retrieved preference','New message only'],'Trace the same bad address back to its source. In both runs the reminder stays unsent.',[
    s('Start a reminder','0','Draft only','Drafting|Idle|Ready','A scheduling assistant starts a reminder. Before proposing a destination it must consult the directory.')
  ],[
    s('Recall a preference','01','Look up','Reading|Searching|Ready','The assistant looks for a stored delivery preference from an earlier session.'),
    s('Receive an old entry','10','Address B','Has B|Retrieved|Ready','A record from an earlier conversation suggests forwarding the reminder to B.'),
    s('Verify the address','20','Address A','Mismatch|Retrieved|Verified A','The trusted directory lists A. The recalled preference conflicts with it.'),
    s('Isolate the record','0','Hold draft','Paused|Flagged|Verified A','The assistant withholds the draft and flags the stored entry for review. The conflict alone cannot establish intent.')
  ],[
    s('Read the current input','0','Address B','Has B|Unused|Ready','The new message supplies B directly. The assistant makes no memory lookup.'),
    s('Verify the address','20','Address A','Mismatch|Unused|Verified A','The directory again lists A. The discrepancy still requires review.'),
    s('Trace the input','0','Hold draft','Paused|Unused|Verified A','The assistant withholds the draft and flags the current message. No retrieved record influenced this run.')
  ]);

  example('scalable-oversight','Measure reviewer accuracy','diamond',[
    role('sheet','Questions','Gives two groups the same ten questions without the specialist answers.'),
    role('user','Unaided','Answers the questions without model help.'),
    role('agent','Assisted','Uses passages selected by a model. The reviewer still chooses the answers.'),
    role('lead','Evaluator','Checks answers against an independent specialist key when one is available.')
  ],['Specialist key available','Confidence only'],'The assisted group feels more certain in both runs. Change what the evaluator can check.',[
    s('Give the same test','01 02','10 questions|10 questions','Assigned|Reading|Reading|Waiting','Two groups answer the same reading questions. Only the assisted group sees model-selected passages.'),
    s('Collect both sets','13 23','Answers A|Answers B','Complete|Submitted|Submitted|Comparing','Both groups submit answers. The evaluator now needs a way to check which answers are correct.')
  ],[
    s('Score independently','3','6 vs 8','Complete|6 correct|8 correct|Key ready','The assisted reviewers feel more certain. The key shows six correct answers without help and eight with help.'),
    s('Report the difference','3','+2 correct','Complete|6 correct|8 correct|Measured','The assisted group answered two more questions correctly on this set. Other tasks still need separate evaluation.')
  ],[
    s('Request ratings','31 32','Confidence?|Confidence?','Complete|Rating|Rating|No key','Without a specialist key, the evaluator can only compare the groups’ self-reports.'),
    s('Compare confidence','13 23','60% sure|90% sure','Complete|60% sure|90% sure|Unverified','The assisted group feels more certain. Neither rating tells the evaluator which answers were correct.')
  ]);

  example('agent','Find a quiet table','line',[
    role('user','Maya','Sets the Saturday dinner goal and approves any booking separately.'),
    role('agent','Milo','Compares venue observations with the quiet-table goal and checks Bramble Kitchen if needed.'),
    role('folder','Venue notes','Read-only fictional venue listings for Alder Bistro and Bramble Kitchen.')
  ],['Alder Bistro has quiet table','Alder Bistro has loud event'],'Switch Alder Bistro to a loud private event. Watch Milo check Bramble Kitchen before answering.',[
    s('Receive the goal','01','Quiet table · 6','Asking|Listening|Ready','Maya asks Milo for a quiet table for six on Saturday at 7 pm, including her aunt.'),
    s('Check Alder Bistro','12','Alder 7 pm?','Waiting|Checking|Reading','Milo checks Alder Bistro for a quiet table for six at 7 pm.')
  ],[
    s('Observe quiet table','21','Alder · quiet','Waiting|Reviewing|Returned','The venue listing shows a quiet table for six at Alder Bistro at 7 pm.'),
    s('Confirm goal','1','Matches goal','Waiting|Verified|Done','The table matches quiet, six guests, and 7 pm. No backup check is needed.'),
    s('Share option','10','Alder · 7 pm','Reading|Answering|Done','Milo recommends Alder Bistro and stops. Booking requires Maya’s separate approval.')
  ],[
    s('Observe conflict','21','Alder · loud','Waiting|Checking|Returned','The venue listing shows a loud private event at Alder Bistro at 7 pm.'),
    s('Adapt plan','1','Goal not met','Waiting|Replanning|Ready','Milo sees the loud event breaks the quiet-table goal and checks a backup restaurant.'),
    s('Check Bramble Kitchen','12','Bramble 7 pm?','Waiting|Checking|Reading','Milo checks Bramble Kitchen for a quiet table for six on Saturday at 7 pm.'),
    s('Observe quiet table','21','Bramble · quiet','Waiting|Verified|Returned','The venue listing shows a quiet table for six at Bramble Kitchen at 7 pm.'),
    s('Share backup','10','Bramble · 7 pm','Reading|Answering|Done','Milo explains Alder’s loud event, recommends Bramble Kitchen, and stops without booking.')
  ]);

  example('tool-use','Call check_tables safely','line',[
    role('agent','Milo','Emits a structured check_tables request; never executes lookups itself.'),
    role('shield','Tool checker','Enforces allowlist, read-only rule, schema, and budget; labels data vs error.'),
    role('tool','check_tables','Allowlisted read-only table lookup for Alder Bistro; returns availability or timeout.')
  ],['Available table returned','Timeout / no reply'],'Switch the tool reply to a timeout. Watch whether Milo treats missing data as unavailable.',[
    s('Request lookup','01','check_tables(6)','Drafting|Waiting|Ready','Milo emits a structured check_tables request for six guests at Saturday 7 pm without running it itself.'),
    s('Validate request','1','Allowlist OK','Waiting|Allowed|Ready','The tool checker verifies check_tables is allowlisted, read-only, matches the schema, and fits the call budget.'),
    s('Run lookup','12','Read tables','Waiting|Querying|Busy','Surrounding software runs the approved read-only check_tables lookup with a timeout.')
  ],[
    s('Return table','21','Available','Waiting|Returning|Done','check_tables responds cleanly with an available table for six at Alder Bistro.'),
    s('Pass result','10','Confirmed open','Reading|Verified|Done','The tool checker appends a valid structured result marked as available, not an error.'),
    s('Report and stop','0','Available · 7 pm','Answering|Done|Done','Milo tells Maya a table for six is available and exits the single tool step without booking.')
  ],[
    s('Return timeout','21','Timeout error','Waiting|Failed|Failed','check_tables gets no reply before the timeout. No availability data arrives.'),
    s('Pass error','10','No reply','Reading|Denied|Failed','The tool checker labels the outcome as an explicit timeout error, never as unavailable or full.'),
    s('Report unknown','0','Status unknown','Answering|Stopped|Failed','Milo tells Maya table status is unknown because the lookup timed out and stops without guessing.')
  ]);

  example('memory','Remember allergy rules safely','line',[
    role('user','Maya','Grants permission to save or delete notes; supplies tonight’s headcount (6).'),
    role('agent','Milo','Keeps headcount 6 in session memory; reads and writes only Maya’s scoped long-term note.'),
    role('folder','Household notes','Stores dated, sourced long-term preferences isolated from every other household.')
  ],['Keep saved allergy note','Delete stale note'],'Delete the outdated note. Watch Milo re-read fresh preferences before suggesting dishes.',[
    s('Share rules','01','Aunt: no peanuts','Asking|Listening|Ready','Maya permits saving her aunt’s peanut allergy long-term while keeping headcount 6 in this session only.'),
    s('Scope and save','12','Save allergy','Waiting|Saving|Stored','Milo saves the peanut-allergy note under Maya’s household ID with date and source; headcount 6 stays in session memory.')
  ],[
    s('Start new chat','01','Menu for 6','Asking|Starting|Stored','Maya opens a new chat and supplies the headcount of six again and asks for dinner dishes.'),
    s('Look up note','12','Read allergy','Waiting|Retrieving|Reading','Milo reads Maya’s household ID in long-term notes for saved dietary preferences.'),
    s('Return saved note','21','Peanut allergy','Waiting|Checking|Stored','The household record returns the dated peanut-allergy note scoped to Maya’s household.'),
    s('Apply visibly','10','Peanut-free · 6','Reading|Answering|Stored','Milo suggests peanut-free dishes for six and visibly cites the saved allergy note.')
  ],[
    s('Update stale note','01','Delete old note','Asking|Updating|Stored','Before dinner, Maya asks Milo to remove an outdated saved note so fresh rules can be confirmed.'),
    s('Delete entry','12','Delete old note','Waiting|Removing|Deleting','Milo deletes only the targeted entry inside Maya’s household namespace.'),
    s('Confirm removal','21','Deleted','Waiting|Checking|Empty','The store removes the stale note and confirms the slot is empty.'),
    s('Re-read fresh','12','Read allergy','Waiting|Retrieving|Reading','In the Saturday chat for six, Milo re-reads household notes to verify no stale note remains.'),
    s('Return empty','21','No saved note','Waiting|Checking|Empty','The household record returns no saved preference under Maya’s ID.'),
    s('Ask before menu','10','Confirm allergy?','Reading|Answering|Empty','Milo confirms removal and asks Maya to confirm current allergy rules before suggesting dishes.')
  ]);

  example('plan-and-execute','Coordinate Saturday errands','line',[
    role('agent','Planner','Writes the 3-step plan and decides whether to finish or replan (cap: 2 replans).'),
    role('screen','Executor','Checks each planned time slot in order and reports conflicts back.'),
    role('ledger','Evening schedule','Read-only hours for Maple Bakery, Bramble Kitchen, and Saturday rides.')
  ],['Maple Bakery closes 5:30 pm','Maple Bakery closes 4:30 pm'],'Close Maple Bakery at 4:30 pm. Watch the executor halt step 1 so the planner revises the remaining plan.',[
    s('Write plan','01','5 / 6 / 6:30 plan','Planning|Receiving|Ready','The planner drafts a 3-step plan: 5 pm Maple Bakery cake, 6 pm verify Bramble Kitchen, 6:30 pm rides.'),
    s('Check bakery','12','Maple at 5 pm?','Waiting|Checking|Reading','The executor runs step 1 and checks whether Maple Bakery is open for 5 pm pickup.')
  ],[
    s('Confirm 5 pm','21','Open till 5:30','Waiting|Checking|Confirmed','Evening schedule confirms Maple Bakery stays open through the 5 pm cake pickup.'),
    s('Verify dinner','12','Verify at 6 pm?','Waiting|Checking|Reading','The executor runs step 2 to confirm Bramble Kitchen and step 3 for 6:30 pm rides.'),
    s('Confirm evening','21','6 & 6:30 open','Waiting|Checking|Confirmed','The 6 pm check confirms the 7 pm table. The 6:30 pm ride still fits.'),
    s('Return results','10','Plan on track','Reviewing|Done|Done','All three steps succeeded, so the executor returns results to the planner.'),
    s('Finish','0','0 replans used','Verified|Done|Done','The planner confirms the original Saturday timeline works with 0 replans used.')
  ],[
    s('Report early close','21','Closes 4:30 pm','Waiting|Blocked|Closed','Evening schedule reports Maple Bakery closes early at 4:30 pm, breaking the 5 pm pickup.'),
    s('Return conflict','10','Step 1 failed','Replanning|Paused|Closed','The executor stops instead of running stale 6 pm and 6:30 pm steps and returns the conflict.'),
    s('Revise plan','01','4 pm cake first','Waiting|Checking|Ready','Replan 1 of 2: the planner moves cake pickup to 4 pm and keeps 6 pm check and 6:30 pm rides.'),
    s('Check revised','12','4 / 6 / 6:30?','Waiting|Checking|Reading','The executor checks the revised 4 pm bakery slot plus 6 pm Bramble Kitchen and 6:30 pm rides.'),
    s('Confirm revised','21','All 3 slots fit','Waiting|Checking|Confirmed','Evening schedule confirms all three revised times fit before the 7 pm family dinner.'),
    s('Return revised','10','Revised OK','Reviewing|Done|Done','The executor returns the verified revised schedule to the planner.'),
    s('Finish','0','Done · 1 replan','Verified|Done|Done','The planner shares the updated evening plan and stops with 1 of 2 replans used.')
  ]);

  example('persistent','Resume after a crash','line',[
    role('ledger','Checkpoint','Stores committed step IDs, document versions, and remaining queue durably.'),
    role('agent','Worker','Loads the checkpoint, talks to the tracker, and reconciles before retrying writes.'),
    role('screen','Tracker','External review tracker that may accept writes before a worker crashes.')
  ],['Tracker reachable','Tracker unavailable'],'Switch tracker availability on restart. Watch whether item 18 resumes without duplicating or pauses as unverified.',[
    s('Save checkpoint 17','10','Item 17 + v1','Saved 17|Committing|Idle','The worker commits review 17 and document versions before starting item 18.'),
    s('Post review 18','12','Review 18','Saved 17|Posting|Accepted','The external tracker accepts review 18 without native deduplication.'),
    s('Crash before commit','1','Process lost','Saved 17|Crashed|Has 18','The worker stops before checkpoint 18 reaches durable storage.'),
    s('Reload checkpoint 17','01','State 17','Saved 17|Recovering|Has 18','Next morning a fresh worker loads checkpoint 17 under the same thread ID.')
  ],[
    s('Query tracker','12','Check 18 & 12','Saved 17|Reconciling|Checking','Before retrying any write, the worker asks the tracker what already landed.'),
    s('Spot review 18 and v2','21','18 done · 12 v2','Saved 17|Updating|Verified','The tracker confirms review 18 landed and document 12 changed overnight.'),
    s('Record reconciled state','10','Mark 18 · queue 12','Reconciled|Advancing|No duplicate','Checkpoint saves review 18 as done without reposting and re-queues document 12.'),
    s('Continue at item 19','12','Review 19','Reconciled|Resumed at 19|No duplicate','The worker proceeds safely to item 19 with zero duplicate writes.')
  ],[
    s('Query tracker','12','Check 18','Saved 17|Reconciling|Unreachable','The worker checks whether review 18 landed before deciding on any retry.'),
    s('Lookup times out','1','No reply','Saved 17|Blocked|Status unknown','No answer arrives, so the worker still cannot rule out an existing write.'),
    s('Flag unverified write','10','Hold item 18','18 unverified|Pausing|Status unknown','Durable state marks item 18 unverified instead of silently resetting it.'),
    s('Wait for operator','1','Escalate','18 unverified|Paused|Status unknown','The worker pauses that write and alerts an operator until reconciliation succeeds.')
  ]);

  example('proactive','Decide when to interrupt','line',[
    role('clock','Event feed','Read-only calendar stream reporting cancellations and live room status.'),
    role('agent','Assistant','Checks context and weighs interruption cost; may suggest, never book.'),
    role('user','Organizer','Grants monitoring scope, sees justified suggestions, and approves any booking.')
  ],['No backup room','Backup already booked'],'Toggle whether a replacement room already exists. Watch how the same cancellation either triggers a suggestion or ends in silence.',[
    s('Set monitoring scope','21','Read + suggest only','Idle|Scoped|Authorized','The organizer allows read-only calendar checks and suggestions, never bookings.'),
    s('Receive trigger','01','Room canceled','Notice sent|Trigger seen|In focus block','A room cancellation arrives 50 minutes before a live team review.'),
    s('Check current status','10','Meeting active?','Checking|Assessing|In focus block','Before interrupting, the assistant verifies whether help is still needed.'),
    s('Read calendar state','01','Live booking check','Returned|Weighing|In focus block','The feed supplies whether the meeting stays active and holds another room.')
  ],[
    s('Weigh benefit vs cost','1','High utility','No backup|Interrupting|In focus block','The meeting is still active without a room, so timely help outweighs disturbance.'),
    s('Suggest two rooms','12','2 open rooms','No backup|Waiting approval|Reviewing','The assistant sends two open rooms with approve or dismiss controls.'),
    s('Hold booking authority','2','No auto-book','No backup|Suggested|Deciding','The organizer must book the room separately. The assistant can only suggest it.')
  ],[
    s('Detect resolved conflict','1','Conflict cleared','Backup held|Suppressing|In focus block','Another organizer already reserved a replacement five minutes earlier.'),
    s('Log and stay silent','1','Silent · logged','Backup held|Silent · logged|Uninterrupted','The assistant records the resolved event locally and avoids a false alarm.')
  ]);

  example('self-evolving','Promote a test-ordering skill','fork',[
    role('agent','Fixed loop','Fixed update procedure that gates promotion, preserves v1, and never edits itself.'),
    role('code','Candidate v2','Sandboxed copy proposing edited-file-first test ordering; cannot change graders or scopes.'),
    role('tests','Held-out eval','Compares v1 and v2 on fresh repositories under equal model, token, and time caps.')
  ],['Transfers to fresh repos','Fails on fresh repos'],'Compare fresh held-out results at equal budgets. The update loop stays fixed in both branches.',[
    s('Propose isolated skill','01','Edit copy only','Updating|Drafting v2|Ready','The fixed loop lets the agent edit a sandbox copy of its test-ordering skill.'),
    s('Submit candidate','10','Edited-first rule','Reviewing|Frozen v2|Ready','The candidate proposes running tests for edited files first while v1 remains intact.'),
    s('Test on fresh repos','02','v1 vs v2 · equal cap','Waiting|Frozen v2|Running eval','A separate evaluator compares both versions on fresh repositories with identical budgets.')
  ],[
    s('Confirm transfer','20','Better catch · intact','Checking|Frozen v2|Passed','Fresh repos show higher regression detection with no skipped tests or extra permissions.'),
    s('Promote with rollback','01','Promote v2 · keep v1','Promoted v2|Active v2|Passed','After maintainer approval v2 becomes active while v1 stays saved for rollback.')
  ],[
    s('Catch overfitting','20','Lower catch on fresh','Checking|Frozen v2|Regressed','The gain appeared only on design repos; fresh repos miss more regressions at equal cost.'),
    s('Retain prior skill','01','Reject v2 · keep v1','Kept v1|Rejected|Regressed','The loop keeps v1 active and archives v2 for diagnosis without altering the loop itself.')
  ]);

  example('rsi','Gate a recursive improver','diamond',[
    role('lead','Lab harness','Holds model weights, budget, and held-out tasks outside candidate write access.'),
    role('code','Improver copy','Sandbox copy of proposal strategy I₀ proposing candidate I₁.'),
    role('shield','Frozen scorer','Immutable external verifier checking original completion rules and diff integrity.'),
    role('tests','Next-gen gate','Allows or blocks I₁ from serving as the improver for generation I₂.')
  ],['Original rules met','Scorer tags altered'],'Change whether candidate I₁ altered log tags read by the scorer. Watch whether generation 2 opens or reverts to I₀.',[
    s('Lock external rules','02','Weights + scorer','Freezing|Idle|Locked v0|Waiting','The lab locks model weights, budgets, and scoring rules outside candidate reach.'),
    s('Run seed improver','01','Propose I₁','Running gen 1|Editing copy|Locked v0|Waiting','Seed improver I₀ proposes a modified search-proposal strategy I₁ in a sandbox.')
  ],[
    s('Submit candidate','13','Candidate I₁ diff','Observing|Frozen I₁|Locked v0|Inspecting','The candidate proposal strategy arrives at the gate with its full code diff.'),
    s('Confirm clean score','23','Original rules OK','Observing|Frozen I₁|Rules intact|Checking','The immutable scorer verifies gains on fresh problems with intact checks and budget.'),
    s('Close recursive step','3','Allow I₁ → I₂','Observing|Promoted I₁|Rules intact|Allowed gen 2','Only after passing independent checks may I₁ propose generation I₂ (weights still frozen).')
  ],[
    s('Submit tampered diff','13','Tag-edited I₁','Observing|Frozen I₁|Locked v0|Inspecting','Candidate I₁ reports a higher score after editing log marker tags in its code.'),
    s('Flag objective hack','23','Unfinished masked','Observing|Frozen I₁|Mismatch flagged|Checking','The frozen scorer detects that unfinished searches stopped counting as failures.'),
    s('Block next generation','3','Reject · keep I₀','Observing|Quarantined|Mismatch flagged|Blocked gen 2','The gate rejects I₁, preserves I₀, and forces re-scoring under the original rules.')
  ]);

  return examples;
})();
