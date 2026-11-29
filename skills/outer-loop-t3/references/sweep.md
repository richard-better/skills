# Sweep

A **sweep** runs every 15 minutes, unless the user picks another interval, from
one `schedule_task` bound to the outer loop's thread. A sweep:

1. Reads each unfinished workstream with `t3_thread_read` and a small
   `limit`, and logs any state change.
2. Unblocks any workstream that waits on a question, an approval or a
   choice, and answers from the standing orders. Between two good options,
   pick the simpler one, or have the workstream ask an advisor subagent.
   The pick is yours to make and to tell the workstream; the user hears
   of it in the ledger.
   When a change reaches its review-round limit, cut it to what reviewers
   approved and log the rest as follow-ups. Escalate if the cut leaves the
   goal unmet.
3. Escalates to the user whatever the standing orders do not cover.
4. Relays results. When a workstream finishes something another one depends
   on, sends that one the commits and what changed.
5. Checks the machine's load, stray processes such as dozens of type checkers
   or test runners, and free disk. When the machine is overloaded, pauses the
   lower-priority workstreams and tells the user which ones. When a thread
   outside the loop causes the load, message that thread and tell the user.
   Its processes and its turn are that thread's to stop.
   Before deleting anything another thread created, tell that thread what
   and why. While something is broken and its cause is unknown, freeze all
   deletions so the evidence survives: yours, the workstreams', and
   cleanups a standing order already approved, however unrelated they look.
6. Starts any work a Watch order covers.

A sweep is complete when every unfinished workstream is `running`, `paused`
or escalated. A sweep with nothing to act on leaves the ledger untouched
and ends with the two words "No change", whatever earlier sweeps wrote. When
every workstream is `done` or `stopped` and no Watch order stands, pause the
schedule, and resume it when new work arrives.

Settle each workstream with `t3_thread_organize` once it is `done` or
`stopped` and nothing waits on it, so the user's thread list shows only live
work.
