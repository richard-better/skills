# Outer loop (T3 Code)

Turns one T3 Code thread into the only conversation you need. It launches, unblocks and
supervises your other threads, the workstreams, and brings you just the decisions that are yours.

![One outer loop keeps several inner loops moving](../../.assets/outer-loop-t3/loops.png)

## How it works

Each workstream is its own T3 thread in its own worktree, running its own build, check and fix
loop. The outer loop circles around them:

1. **Standing orders.** Your request becomes a goal per workstream, plus what the loop may
   approve for you, how finished work lands, and which signals may start work.
2. **Launch or adopt.** New threads start with `t3_thread_launch`; existing ones are adopted.
   Every workstream gets a reporting line back to the outer loop.
3. **Sweep** every 15 minutes with `schedule_task`: read each thread, answer what the standing
   orders cover, batch the rest into one question for you, relay results between workstreams,
   and pause low-priority work when the machine is overloaded.
4. **Done** means the workstream reported evidence: a passing reproduction, checks it ran, a
   screenshot.

The ledger keeps the orders in force and a one-screen view of every workstream and open question
in `~/.t3/outer-loop/<thread id>.md`, rewritten each turn, and a dated history in
`<thread id>.log.md` beside it, so the loop survives compaction without rereading the history.

## Use it

Say "outer loop" in a T3 Code thread and describe the work. It needs T3 Code's thread tools; see
[what each skill needs](../../README.md#skills).
