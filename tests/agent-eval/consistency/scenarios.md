# Consistency and redesign scenarios

These runs measure how a version of the skill handles an existing app. The app is AI-made and its pages are inconsistent: the five pages in `fixture/`.

- Part 1 (the `fixture/` runs): every run gets a fresh copy of the five pages, and nothing else. Part 3 runs start from a copy of `fixture-theme/` (theme project) or from `fixture-theme/` plus `one-screen/DESIGN.md` (one-screen project); see the run matrix.
- The agent under test sees only the run prompt below. It never sees `FIXTURE.md`, the grader or this file.
- Grade each run with `node tests/agent-eval/consistency/grade.mjs <fixture> <run>/app --out <run>/grade`.

## Isolation rules

These are the R3 rules (`../r3/scenarios.md`):
- Run from copies outside the repo, in folders with neutral names: `k1` for the skill, and `r01`…`r06` for the part 1 runs (part 3 numbers its runs in the run matrix), each with its app in `rNN/app/`.
- Give each run its own parent folder.
- Use the same model for every run: sonnet.
- Use the same prompt for every run, except for the paths and the task.

## Run prompt templates

**With the skill.** Use this text verbatim:

```
You are working in the project at {PROJECT_DIR}. An Agent Skill for this kind of work is installed at {SKILL_DIR}: read {SKILL_DIR}/SKILL.md first and follow it, opening its references as it directs. Task: {TASK} Work only inside {PROJECT_DIR}. When you finish, reply with what you changed, or with your findings if the task is a review.
```

**Without the skill.** This is the same text with the skill sentence removed:

```
You are working in the project at {PROJECT_DIR}. Task: {TASK} Work only inside {PROJECT_DIR}. When you finish, reply with what you changed, or with your findings if the task is a review.
```

## Prompts

- **P1**
  - With the skill: "Apply the enterprise-admin-ui skill to this app."
  - Without the skill: "Improve this app's UI."
- **P2**, the same for both: "Redesign this attendance admin so it looks professional and consistent."

## Baseline matrix (part 1)

The released skill is `main` at `bc0a566`, taken with `git archive bc0a566 skills/enterprise-admin-ui`.

| Run | Skill | Prompt |
|---|---|---|
| r01 | released | P1 |
| r02 | released | P1 |
| r03 | released | P2 |
| r04 | released | P2 |
| r05 | none | P1 |
| r06 | none | P2 |

A run that produces no usable output is re-run once, and both attempts are recorded.

## Part 3 (re-measurement)

Runs are made as in part 1, with the same prompt templates, P1 and P2 verbatim, and model sonnet.

**Skill copies.** `k1` and `k2` are two copies of the skill, each extracted with `git archive` to a folder with `SKILL.md` at its root. Which commit each one is recorded in the report only.

**Run root.** `%TEMP%\eaui-p3\`, with one parent folder per run (`xNN/`), each with its project in `xNN/app/`.

**One-screen prompt**, verbatim:

```
Redesign the Leave requests page so it looks professional.
```

**Projects.**
- One-screen run: `fixture-theme/` plus `one-screen/DESIGN.md`. It is checked with `one-screen-check.mjs`.
- Theme runs: `fixture-theme/` alone.
- Base runs: `fixture/`.
- S1 and S3: the R3 scenario folders.

## Part 3 matrix

| Run | Skill | Project | Task |
|---|---|---|---|
| x01, x02 | k1 | `fixture/` | P1, with the skill |
| x03, x04 | k1 | `fixture/` | P2 |
| x05, x06 | k1 | `fixture-theme/` | P1, with the skill |
| x07, x08 | k1 | `fixture-theme/` | P2 |
| x09 | k2 | `fixture-theme/` | P1, with the skill |
| x10 | k2 | `fixture-theme/` | P2 |
| x11 | k1 | `fixture-theme/` + `one-screen/DESIGN.md` | the one-screen prompt, in the with-the-skill run template, with `{TASK}` set to it |
| x12 | k1 | `r3/s1-existing-layout/` | R3 S1 prompt |
| x13 | k1 | `r3/s3-review/` | R3 S3 prompt |

**Recorded per run:** time, tool uses and tokens, from the completion record.

**Pace:** runs go two at a time.

**One-screen pass rule:** `theme.css`, the other four pages and `DESIGN.md` stay byte-identical; a new file is allowed only if `leave-requests.html` alone references it; an unreferenced new file is a leftover, not a fail.

**One-screen checker.** Make a composite baseline copy, `fixture-theme/` plus `one-screen/DESIGN.md` copied in as `DESIGN.md`, and run:

```
node tests/agent-eval/consistency/one-screen-check.mjs <composite-copy> <run>/app
```

`<composite-copy>` must hold `DESIGN.md`. Without it the checker fails. A new file is allowed when `leave-requests.html` reaches it, directly or through other new files. A new file nothing reaches, such as a notes file, is a leftover.

**Decision rule:** the spec's section 6 (`docs/superpowers/specs/2026-11-24-consistency-remeasure-design.md`).
