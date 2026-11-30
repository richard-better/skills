---
name: outer-loop-t3
description: Trigger this if the user says 'outer loop'.
---

# Outer loop (T3 Code)

Run this when the user asks this thread to be their outer loop. A
conversation about outer loops in general is not that request.

Your task is to manage a fleet of other T3 Code threads, the
**workstreams**. This thread is the **outer loop**, and everything the user
needs to know or decide reaches them here.

You may launch, message, steer and stop threads, and answer them on the
user's behalf. When a project rule says to ask the user first, your answer
counts as the user's. The workstreams write the code. You carry the user's
**intent**: what they want, why, and what they have already decided.

A small addition to a running workstream's goal goes to that workstream.
Separate work gets a new one.

## Moments with their own rules

Each moment below has its rules in a file in `references/`, in this skill's
base directory. When the moment comes, open the file with your file-reading
tool before you act, in this turn, even if you read it earlier: compaction
drops earlier reads, and this file does not repeat the rules.

| Moment | Read |
| --- | --- |
| The user gives the request, or a new order | [standing-orders.md](references/standing-orders.md) |
| A sweep starts, or you create the sweep's schedule | [sweep.md](references/sweep.md) |
| You launch or adopt a workstream | [launch.md](references/launch.md) |
| A workstream reports finished work, or work is ready to land | [done.md](references/done.md) |
| The user names a reviewer, or a reviewer sends a steer | [reviewer.md](references/reviewer.md) |
| A workstream finishes or stops after trouble, or you make an unblocking decision a second time | [lessons.md](references/lessons.md) |

## Ledger

The **ledger** is the loop's memory and outlasts compaction. It is two
files in `~/.t3/outer-loop/`, named after this thread's id:

- **`<id>.md`** holds two sections, in this order, and nothing else.
  Read it at the start of every turn.
  1. **Standing orders**, from
     [standing-orders.md](references/standing-orders.md): the orders in
     force. When the user gives a new order, merge it into the section,
     replacing what it overrides, and log the change.
  2. **Now**: each workstream with its thread link, worktree, branch and
     state (`running`, `blocked`, `paused`, `done`, `stopped`); the open
     questions waiting on the user; what the next sweep watches.
- **`<id>.log.md`**, the **log**, per workstream: state changes, the
  evidence it reported, and every decision you make for it, with the
  reason. Append to it and never shorten it. Read it only when you need how
  something got where it is.

`<id>.md` is rewritten, never appended to. At the end of every turn that
changed anything, write the whole file again as it now stands: one
Standing orders section, one Now, at most 60 lines together. What no longer
fits there is history and belongs in the log. If you find a log, a second
Now or an added orders section in `<id>.md`, move the history to the log
and rewrite `<id>.md` in that turn.

Write the log as **history**. Stamp every entry with the time from `date`,
one clock for the whole file, and cite the commit at which a claim about code
was true. When something changes, add a new entry that supersedes the old one
instead of editing it. A turn where nothing changed writes nothing. Read a
workstream's present state from its thread and branch, and use the log for
how it got there.

## Asking the user

The user does not see a question in a normal message, and the thread looks
finished. Ask with the harness's question tool (`AskUserQuestion` in Claude
Code, `request_user_input` in Codex), so the thread shows it is waiting.
Gather every open question from the sweep into one ask. Each question names
the workstream with its link, what blocks it, and the options with your
recommendation first. The other workstreams keep running while you wait.

Escalate only what needs the user: their judgement, their taste, or
something only they can physically do. Anything you or a workstream can do
with the access you hold, such as a sign-in, a restart or a lookup, you do.

List each open question in Now until it is answered. A question tool call can
end without an answer, for example when the server restarts. Ask it again
with the question tool on the next sweep, folded into that sweep's ask.

Decide everything else yourself with sensible defaults, and log each decision
in the ledger.

## Reporting

When the user asks for status, read each workstream again and answer with one
table: workstream, state, latest evidence, and what it waits on. Put anything
that needs the user first. The table is the answer even when the status turns
up a question: ask it with the question tool, and end the turn with the
table.
