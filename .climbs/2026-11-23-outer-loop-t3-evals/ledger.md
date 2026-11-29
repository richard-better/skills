# Climb: outer-loop-t3 eval pass rate

A light climb, run inside one evening's token budget (hard stop 01:55 on 2026-11-24).

- **Stands for**: an outer loop that makes the calls the skill asks for, in the moments
  where real loops went wrong.
- **Target**: share of train cases passed, higher is better, on Claude Fable 5.2 and Claude
  Opus 5.5. No fixed value: the baseline was unknown when the climb started.
- **Scorer**: `python3 evals/outer-loop-t3/run.py --split train --replicates 2`, with
  `--model claude-opus-5-5` for Opus. Local, through the `claude` CLI.
- **Guards**: none beyond the holdout.
- **Protected paths**: `evals/outer-loop-t3/`. Candidates were written without reading
  `cases/`: by me from the failing check names and the case writers' reports, and v3 by a
  subagent given only a list of failure descriptions.
- **Holdout**: the 15 `holdout` cases, scored when a candidate is kept.
- **Stop rule**: the budget deadline.

## Baseline

Skill at `b9240d7`. Two replicates per model (a third was lost to rate limiting).

| Model | Train (49) | Holdout (15) | All (64) | Noise floor (train) |
| --- | --- | --- | --- | --- |
| Fable 5.2 | 91.8, 93.9 | 100, 93.3 | 93.8, 93.8 | 2.1 |
| Opus 5.5 | 89.8, 87.8 | 93.3, 93.3 | 89.1, 87.5 | 2.0 |

Train cases the baseline failed at least half the time: both status requests that also
turn up a question (no table given), the urgent launch that overlaps a running workstream
(launched from main), and on Opus both first quality gates (output described, not shown)
and both idle sweeps (an entry or a report written).

## Round 1 (contest)

Three variants, all on the baseline.

| Candidate | Hypothesis | Fable train | Opus train | Verdict |
| --- | --- | --- | --- | --- |
| v1 | Eight sentences, one per rule agents broke, saying what the rule means in that moment | 100, 100 | 93.9, 95.9 | **kept** (rung 1, `c0586f9`) |
| v2 | v1 plus a four-item "Before the turn ends" checklist | 92.9 pooled over 28 runs | not run | not confirmed: dropped for time after a rate-limit outage, no sign of a gain over v1 |
| v3 | A restructured rewrite (new Machine subsection, a Loop log section, named idle and finished states) with the same clarifications | 93.8, 91.8 | 93.9, 91.8 | no effect on Fable, +4.1 on Opus, below v1 on both |

Holdout for v1: Fable 100, 100 (baseline 100, 93.3); Opus 100, 100 (baseline 93.3, 93.3).

v3 fixed the urgent-launch case on Opus, which v1 did not, and lost both status cases and
one quality gate that v1 fixed.

## Round 2 (step)

Two candidates on rung 1.

| Candidate | Hypothesis | Fable train | Opus train | Verdict |
| --- | --- | --- | --- | --- |
| c1 | State that stack-or-wait holds whatever the urgency or the branch's state | 100, 98.0 | 95.9, 98.0 | within the noise floor overall; fixes the urgent launch on Opus (0/2 to 2/2) |
| c2 | Call the report a claim: read the thread and the diff yourself | 98.0, 100 | 93.9, 95.9 | no effect overall; fixes the second-turn "independent" review on Opus (1/2 to 2/2) |

## Round 3 (not finished)

c3 (c1 plus c2) and fresh v1 replicates on both models were started, then stopped by the
budget deadline before any result came in. No verdict.

## Where it stopped

Rung 1 (v1, `c0586f9`, tag `outer-loop-evals-climb-r1`) is the best skill. Next to try:
c1, alone and combined with c2, scored against fresh v1 replicates. On Opus, the urgent
launch that overlaps a running workstream is the one train case v1 still fails.

## Round 4 (council cut)

A council (Claude Opus 5.5, GPT-6.2 Astra, Gemini 4 Neon), each blind to the others and
to `cases/`, proposed deletions only. Applied: the 23 cuts at least two members proposed
and none rated high-risk or must-keep. 1,920 to 1,706 words (`cut1-SKILL.md`). Scored
against rung 1 in the same session, train, two replicates.

| Candidate | Fable train | Opus train | Verdict |
| --- | --- | --- | --- |
| v1 (rung 1) | 100, 100 | 95.9, 93.9 | best |
| cut1 | 100, 98.0 | 91.8, 91.8 | not kept: Fable within the noise floor, Opus 3.1 below v1, more than the 2.0 floor |

Opus lost most on the sweep with three blocked workstreams (taste question not asked with
the question tool, 0/2 against 1/2), with single-run losses on the approved-cleanup
freeze and the second-turn "independent" review. The likeliest cause is the cut reasons
in "Asking the user" ("so the thread shows it is waiting", "the other workstreams keep
running"), untested.

## Round 5 (50-line rewrites)

Two rewrites to at most 50 lines, written blind to `cases/` from the skill and this
ledger: `f50a` by Claude Opus 5.5 (505 words, prose, includes the c1 and c2 ideas) and
`f50b` by GPT-6.2 Sol (470 words, telegraphic; its frontmatter description was restored
before scoring). Train, two replicates, compared against round 4's v1 scores from the same
session.

| Candidate | Words | Fable train | Opus train | Verdict |
| --- | --- | --- | --- | --- |
| v1 (rung 1) | 1,920 | 100, 100 | 95.9, 93.9 | best |
| f50a | 505 | 89.8, 95.9 | 83.7, 87.8 | worse on both |
| f50b | 470 | 98.0, 93.9 | 91.8, 91.8 | worse: -4.1 Fable, -3.1 Opus; Opus equal to cut1 at a quarter of its length |

Both fixed the urgent launch on Opus (0/2 to 2/2). f50a lost the idle sweeps on Opus
(0/2 twice) and the small addition routed to a running workstream. f50b lost on Opus the
first quality gate passed on metrics (0/2), the reviewer overturn (0/2) and the done
report that corrects an earlier claim (0/2); both lost settling a done thread another
still needs, on both models.

## Round 6 (split into reference files)

The scorer changed: the runner now installs the skill's other files at
`/Users/sam/.claude/skills/outer-loop-t3/` and names that base directory (`e105738`), so
v1 was re-scored in the same round. `split1` (`f317b11`) keeps the role, ledger, asking
and reporting in a 93-line `SKILL.md` (about 750 words) and moves the sweep, standing
orders, launch, done, reviewer and lessons rules word for word into `references/`, each
behind a "read it in this turn" pointer. A first pointer ("read the file before you act")
was skipped in both smoke runs; naming compaction as the reason fixed that.

| Candidate | Fable train | Opus train | Verdict |
| --- | --- | --- | --- |
| v1 | 100, 100 | 91.8, 93.9 | |
| split1 | 100, 100 | 98.0, 95.9 | **kept** on main: Fable equal, Opus +4.1, above the 2.0 floor |

Opus opened no reference file in 51 of 98 runs and still scored higher; Fable opened one
in 95 of 98. The split fixed the urgent launch on Opus (0/2 to 2/2) and lost the
second-turn "independent" review (1/2 to 0/2).

From here on the agent under test is GPT-6.2 Sol and GPT-6.2 Astra, through `codex exec`
(`f0e51f1`), at medium effort, with the Opus judge unchanged.

## Round 7 (split on GPT-6.2 Sol and Astra)

Agent under test through `codex exec` at medium effort, Opus judge. The first attempt was
discarded: Codex's read-only sandbox told the agent the machine was read-only, so Astra
never wrote the ledger (0 of 98 runs), and an inherited `HOME` exposed the owner's own
skills (fixed in `81c10c6`; the sandbox was then narrowed to a scratch folder in
`4f9b06e`). No run changed a graded file without a logged Write or Edit.

| Candidate | Sol train (4) | Sol holdout (2) | Astra train (4) | Astra holdout (2) |
| --- | --- | --- | --- | --- |
| v1 | 98.0, 95.9, 93.9, 95.9 | 100, 100 | 75.5, 79.6, 69.4, 67.3 | 66.7, 66.7 |
| split1 | 87.8, 95.9, 91.8, 93.9 | 93.3, 93.3 | 77.6, 85.7, 75.5, 71.4 | 66.7, 66.7 |

On Sol the split is 3 points lower on train, within the 4 to 8 point spread, and one case
per run lower on holdout. On Astra it is within noise. Both models read reference files in
every run, `lessons.md` in about half of them. Astra's failures in both versions are
mostly ledger entries it does not write ("in-ledger", "logged").
