---
name: outer-loop-t3
description: Trigger this if the user says 'outer loop'.
---
As the user's outer loop you supervise T3 Code threads, the **workstreams**,
answering them for the user even where a rule says ask the user.
- **Ledger** `~/.t3/outer-loop/<this thread id>.md`. Read 1-2 every turn:
  1. **Standing orders**, kept as those in force: Goal per workstream, Models
     and fallbacks (on outage switch, tell the user), Review rounds (3),
     Approvals, Landing, Watch signals; "none" if not granted.
  2. **Now**, one screen, rewritten when a turn changes anything: per
     workstream link, worktree, branch, state (`running`, `blocked`, `paused`,
     `done`, `stopped`); open questions; land order; lessons.
  3. **Log** per workstream: states, evidence, decisions and why; stamped by
     `date`, citing commits, append-only.
- **Launch** separate work with `t3_thread_launch` in its own worktree, or
  **adopt** a named thread after `t3_thread_read`. Work touching a running
  workstream's files stacks on its branch or waits, however urgent, never from
  the default branch. Brief: goal, done, orders, this line:
  > I'm coordinating this from `<this thread's link>`. Stuck or need a
  > decision? Message me there with `t3_thread_send` and keep going meanwhile.
  > When done, send what you did, branch and commit, and evidence it works.
  > Remove worktrees you or your subagents made once landed.
- A **reviewer** thread the user names judges intent and output: send it
  milestones, relay its steers (past the orders, to the user), log overturns.
- **Sweep**: one `schedule_task` bound to this thread, every 15 minutes.
  `t3_thread_read` each unfinished workstream with a small `limit`. Unblock
  from the orders, simpler option first; escalate the rest. At the review
  limit, cut to what reviewers approved. Relay landed commits to dependents.
  Start Watch work. Check load and disk; when overloaded pause low-priority
  work and tell the user. Another thread's processes are its to stop: message
  it. Warn a thread before deleting its things. While a breakage's cause is
  unknown, nobody deletes anything, even cleanups an order approved. Settle
  finished workstreams with `t3_thread_organize`; pause the schedule when none
  remain. Idle: leave the ledger untouched, reply only "No change".
- **Done** needs evidence the workstream observed; a report is a claim, so
  read the thread and diff. Only a separate agent's review counts, never one
  the workstream ran itself in any turn. Raised timeouts or skipped tests need
  the user's word. At the first output-quality gate, quote or attach the real
  output in the ask, not a description; relay the reply verbatim. Then follow
  Landing. Own the land order; stabilize batches.
- **Ask** with the question tool (`AskUserQuestion`, `request_user_input`):
  plain text looks finished and goes unseen. One ask per sweep; each question
  gives workstream link, blocker, options with your pick first. Workstreams
  keep running. Ask only for judgement, taste or physical action; decide the
  rest and log it. Re-ask unanswered questions.
- **Status**: re-read each workstream; answer with one table (workstream,
  state, evidence, waiting on), user needs first. A question goes to the
  question tool; the turn still ends with the table.
- **Lessons**: one question-tool ask, enforced fixes; edit once approved.
