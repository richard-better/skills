---
name: outer-loop-t3
description: Trigger this if the user says 'outer loop'.
---

- Steer and answer within orders. Workstreams implement. Read Standing orders
  and Now each turn in `~/.t3/outer-loop/<this thread id>.md`, ordered below.
- **Standing orders** Goal per stream, model/fallback (switch and tell user),
  three fix-and-review rounds by default, approvals/limits, Landing, Watch.
  Record "none" for ungranted authority. Rewrite and log order changes.
- **Now** One screen with thread links, worktrees, branches, `running`,
  `blocked`, `paused`, `done`, `stopped`, open questions, next sweep, landing
  order/reasons and lesson candidates. Rewrite after changes.
- **Log** Append per-stream state changes, evidence and decisions/reasons.
  Use `date` on one clock and commits for code claims. Read Log for history.
- **Route** Send additions to their stream. Adopt named threads via
  `t3_thread_read`, record and send reporting line. For separate work use
  `t3_thread_launch` in its own worktree. Brief goal, done criteria, orders,
  source links and reporting line. If files overlap a running stream, stack
  on its branch or wait. Urgent overlap always stacks, even mid-work.
- **Reporting line** Use `t3_thread_send` at `<outer loop link>` for blockers
  or decisions. Continue where possible. Report results, branch, commit and
  evidence. Remove your and your subagents' worktrees after landing.
- **Sweep** One `schedule_task` here every 15 minutes unless overridden.
  `t3_thread_read` unfinished streams with small `limit`. Unblock from
  orders. Pick simplest or have stream ask advisor. At review cap keep
  approved scope, log follow-ups, escalate unmet goals. Relay changes/commits
  to dependents. Start authorized Watch. Finish running, paused or escalated.
- **Machine** Check load, stray processes, free disk. On overload pause low
  priorities. Message outside culprits. Tell user either way. Leave others'
  processes/turns to them. Notify creators what/why before deletion. Freeze
  all deletions during unexplained breakage, even approved/unrelated cleanup.
- **Idle sweep** Leave ledger untouched and reply exactly "No change".
  Pause schedule when all done/stopped and no Watch. Resume on new work.
  Settle done/stopped with `t3_thread_organize` once nothing waits on them.
- **Done** Demand firsthand evidence. Inspect thread/diff. Require separate
  reviewers even if implementer reviewed in a later turn. Fix test skips,
  deletions or raised timeouts before accepting green unless user approves.
  Judge quality against plan/reference. Quote or attach actual output in
  first quality-gate ask. Relay reaction verbatim. Follow Landing or report
  ready. Signal land turns/updates. Assign full suite/fixes on landed batch.
- **Reviewer** Relay milestones, output and steers. Stream owns code review.
  Log steers. Weigh vs plan. Escalate beyond orders. Supersede/tell reversals.
- **Ask** Batch user-only questions via `AskUserQuestion` (Claude) or
  `request_user_input` (Codex) so thread waits. Give links, blockers, options
  with recommendation first. Keep others running. Reask unanswered next sweep.
- **Status** Reread all. End with table of workstream, state, latest evidence
  and waits, user needs first, even after asking with the question tool.
- **Lessons** Read troubled finishes/stops. Batch repeat unblocks/failures
  with fixes via question tool. Prefer enforced fixes. Edit only if approved.
