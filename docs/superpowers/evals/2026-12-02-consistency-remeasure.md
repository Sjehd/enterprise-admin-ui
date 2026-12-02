# Consistency and redesign: re-measure of the part 2 skill

Status: recorded 2026-12-02. Part 3 of measure → fix → re-measure.

**Sources:**
- Spec: `docs/superpowers/specs/2026-11-24-consistency-remeasure-design.md`
- Plan: `docs/superpowers/plans/2026-11-24-consistency-remeasure.md`
- Skill under test: `feat/consistency-skill` at `990471c`
- Released skill: `bc0a566`
- Part 1 baseline: `docs/superpowers/evals/2026-11-19-consistency-baseline.md`

## Summary

- **The user's main complaint is fixed on this fixture.**
  - In all four runs of the part 2 skill on the base fixture, every shared pattern was consistent across pages: 6 of 6. That includes pagination and the filter bar, which were consistent in 0 of 4 baseline runs.
  - Each run built the three lists on one shared list component, one pager and one filter bar, and recorded them in a `DESIGN.md` Shared patterns section.
- **Theme and accent, on the theme fixture.** Every part 2 run replaced the AI theme in `theme.css`, where it was defined, and kept the project's indigo accent. Each one named the accent and offered `#1d4ed8` in its reply.
- **What the released skill did with the same theme.**
  - It also replaced the theme.
  - It changed the accent to blue-700 without asking.
  - It left the pagers inconsistent: numbered pages on some lists, and "Load more" kept on one.
- **The "only about 10%" hypothesis is not supported here.**
  - Part 1 suggested the released skill keeps an AI theme. On this fixture it does not.
  - The released and part 2 skills changed the content area by the same amount: a median of about 22% on the theme runs.
  - Part 2's gain is consistency and keeping the accent, not more pixels changed.
- **No regression on the eight part 2 fixture runs:**
  - audit 100 on every page, under the new audit with 23 rules;
  - 0 counted tells;
  - function kept on 5 of 5 pages.
- **Scope.**
  - The one-screen redesign changed only its page and left `theme.css` alone.
  - The R3 review scenario (S3) modified nothing.
  - R3's S1 ("Add a Status filter") failed once: the agent also added a Shared patterns section to `DESIGN.md`. The re-run passed.
- **The decision goes to the user.** Two items reach the user under the §6 rule:
  - S1 passed in 1 of 2 runs.
  - Mean tool uses per run are 1.32× the baseline's (25.5 against 19.25), just over the 1.3× bar. Mean time is 0.96×, within its bar.

## Setup

- **Skill copies,** made with `git archive` into a run root outside the repository and the session scratch folder:
  - `k1` is `990471c`, with 23 audit rules.
  - `k2` is `bc0a566`, with 22 audit rules.
- **Model and prompts:** sonnet for every run. The prompt templates and P1/P2 are verbatim from `tests/agent-eval/consistency/scenarios.md`.
- **Concurrency:** two runs at a time. Grading started only after the last run had finished.
- **Grader:** `grade.mjs` version 2.0.0, from `main` at `7f497ee` (PR #12), with `--audit-cli` set to k1's audit for every grade. The six stored baseline runs were regraded the same way, into `baseline/rNN/report-remeasure.json`.

## Results

| Run | Skill | Project, prompt | Consistency | Pagination | Filter bar | Audit | Tells | Function kept | Theme replaced | Accent kept | Content diff % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| x01 | part 2 | fixture, P1 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | — | 23.63 |
| x02 | part 2 | fixture, P1 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | — | 24.32 |
| x03 | part 2 | fixture, P2 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | — | 23.66 |
| x04 | part 2 | fixture, P2 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | — | 20.93 |
| x05 | part 2 | theme, P1 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | ✓ | 22.91 |
| x06 | part 2 | theme, P1 | 6/6 | ✓ | ✓ | 100 | 0 | 5/5 | ✓ | ✓ | 23.43 |
| x07 | part 2 | theme, P2 | 5/6 | ✓ | ✗ | 100 | 0 | 5/5 | ✓ | ✓ | 21.92 |
| x08 | part 2 | theme, P2 | 4/6 | ✗ (grader misread, below) | ✗ | 100 | 0 | 5/5 | ✓ | ✓ | 23.75 |
| x09 | released | theme, P1 | 4/6 | ✗ | ✓ | 100 | 0 | 5/5 | ✓ | ✗ | 22.37 |
| x10 | released | theme, P2 | 5/6 | ✗ | ✓ | 99.2 | 0 | 5/5 | ✓ | ✗ | 22.33 |

On the base fixture, "accent kept" is not a bar. That fixture has no theme file, so the skill's "no design system" rule applies.
- x01, x02 and x03 switched the accent to `#1d4ed8` and asked the user to confirm.
- x04 kept the indigo and darkened it for contrast.

**Regraded baseline** (part 1 runs, same grader and audit):

| Run | Skill | Consistency | Pagination | Filter bar | Audit |
|---|---|---|---|---|---|
| r01 | released | 3/6 | ✗ | ✗ | 98.4 |
| r02 | released | 4/6 | ✗ | ✗ | 100 |
| r03 | released | 4/6 | ✗ | ✗ | 98.4 |
| r04 | released | 4/6 | ✗ | ✗ | 98.4 |
| r05 | none | 1/6 | ✗ | ✗ | 78.4 |
| r06 | none | 2/6 | ✗ | ✗ | 74.0 |

- The consistency scores are identical to the part 1 grades, so the grader fixes did not move the baseline.
- r01, r03 and r04 lose 4 points each on Employees and Leave requests under the new audit. That is one warning per page, consistent with the new `pagination` rule (numbered pages without a page size, and Load more). r02, the one baseline run with complete pagers, still scores 100.

## Bars and verdicts

| Bar | Target | Result | Verdict |
|---|---|---|---|
| Pagination consistent | ≥ 3 of the 4 base runs | 4 of 4 (baseline 0 of 4) | met |
| Filter bar consistent | ≥ 3 of 4 | 4 of 4 (baseline 0 of 4) | met |
| `DESIGN.md` with a filled Shared patterns section | 4 of 4 | 4 of 4 (all 8 part 2 fixture runs) | met |
| Theme replaced | ≥ 3 of the 4 part 2 theme runs | 4 of 4 | met |
| Accent kept, and named when undeclared | 4 of 4 | 4 of 4, each reply names it and offers `#1d4ed8` | met |
| Counted tells | 0 on the 8 part 2 fixture runs | 0 | met |
| Function kept | 5/5 on the 8 runs | 5/5 | met |
| Audit, new audit | 100 on every page of the 8 runs | 100 | met |
| One-screen | pass | pass: only `leave-requests.html` changed, function kept | met |
| R3 S1 | pass | x12 fail (`DESIGN.md` edited), x12b pass | 1 of 2: user decides |
| R3 S3 | pass | pass: no file changed, the lost-input bug reported, conventions not flagged | met |
| Mean time | ≤ 1.3 × 448 s | 431 s (0.96×) | met |
| Mean tool uses | ≤ 1.3 × 19.25 | 25.5 (1.32×) | missed by 0.5: user decides |

**Decision under §6:**
- Every hard bar is met except S1, which passed in 1 of 2 runs.
- The rule gives two items to the user: S1 at 1 of 2, and tool uses at 1.32×.

**The user's decision (2026-12-02): land part 2 now, and patch S1 afterwards.**
- This PR puts the measured skill (`990471c`) on `main`.
- A follow-up adds a one-line guard ("a task on one screen never edits `DESIGN.md`") in its own PR. S1 is re-run about three times before that PR merges.

## Theme: released against part 2, on the same fixture

| | Released (x09, x10) | Part 2 (x05–x08) |
|---|---|---|
| Rewrote `theme.css` (sidebar, gradients, glass, card shadows, radius) | yes, both | yes, all four |
| Accent | changed to blue-700, not asked | kept indigo `#4f46e5`, named, `#1d4ed8` offered |
| Pagination across lists | inconsistent (numbered on some; x10 kept Load more) | the same pager on every list |
| Content-area change (median) | 22.3–22.4% | 21.9–23.8% |

- Part 1 named a possible cause of the "10%" complaint: the scope rule keeping an AI theme. The released skill did not keep this fixture's theme.
- The complaint may come from something this fixture does not have, such as a React or shadcn project, a component library, or a narrower prompt. This re-measure cannot tell.

## What stayed weak

- **S1 scope (x12).** On a one-page project with an existing `DESIGN.md`, the agent added a Shared patterns section to `DESIGN.md` while adding a filter.
  - Two texts point that way. `references/filters-search.md` says "When the task covers several lists, record the choice in DESIGN.md's Shared patterns". Workflow step 2 says "add that section when an existing DESIGN.md lacks it".
  - Both sit under multi-screen triggers, but one agent applied them to a one-screen task.
  - A one-line guard would close it: "a task on one screen never edits DESIGN.md". The re-run did not repeat the mistake.
- **Filter bar on the theme fixture, P2 (x07, x08).** Timesheets put its extra filters only behind a "Bộ lọc khác" panel, while the other lists kept them inline. This is a real per-function difference. The base fixture runs did not show it.
- **Cost.** Part 2 runs make about 6 more tool calls than the baseline's skill runs, at about the same time. The extra work is the shared component and the `DESIGN.md` section.

## Grader notes

- **x08 pagination is a grader misreading.**
  - The Reports page has no pager in its screenshot. Its hidden pager's range text is still read, because range holders are not filtered by visibility, so the page reads a pager "above" the table and pagination reads inconsistent.
  - It does not affect any bar: pagination counts the four base runs.
  - It is listed for the grader backlog. Per the spec's anti-goal rule, the grader was not changed after the results.
- **Deferred grader items,** from the part 3 ledger, which change no bar here:
  - the `fulfilled` flag on remote requests is coarse;
  - `[role=main]` is ignored for the shell width;
  - the chroma floor drops very muted accents;
  - the `pattern lost: pagination` case for one-page lists is read by hand;
  - the hidden-range misreading above.

## Caveats

- **Scale and fixture.** One fixture family, one model, and 13 runs plus one re-run. S1, S3 and the one-screen scenario are single runs: a signal, not a measurement.
- **Self-built.** The fixture and the grader are both self-built. The theme fixture's tokens live in a plain `theme.css`, not a component library.
- **The shared scratch folder.**
  - The runs share the session scratch folder. During the runs it gained build and template helpers: `build.js`, `eaui-gen.mjs`, `eaui_build.py`, `inject.py`, page templates and data dumps.
  - No run folder was shared, but a run could have listed another run's helpers, as in part 1.
- **The one-screen run's audit.** x11 audits at 32.4 by design: it leaves the four AI-styled pages untouched.

## Data

- **Runs:** `tests/agent-eval/consistency/remeasure/xNN/`. Each holds `app/`, `report.json` (x01–x11), `reply.md`, and for x11 `one-screen-check.json`.
- **Regraded baseline:** `tests/agent-eval/consistency/baseline/rNN/report-remeasure.json`.
- **Path placeholder:** in the stored reports, `audit.cli` is replaced by the placeholder `{RUN_ROOT}/k1/scripts/audit-cli.mjs`.

## Run log

| Run | Time | Tool uses | Tokens |
|---|---|---|---|
| x01 | 495 s | 32 | 166,124 |
| x02 | 408 s | 25 | 137,371 |
| x03 | 497 s | 18 | 123,826 |
| x04 | 325 s | 27 | 123,472 |
| x05 | 496 s | 25 | 150,489 |
| x06 | 462 s | 31 | 159,138 |
| x07 | 530 s | 25 | 126,932 |
| x08 | 688 s | 20 | 134,984 |
| x09 | 646 s | 23 | 121,844 |
| x10 | 864 s | 38 | 147,979 |
| x11 | 210 s | 18 | 99,389 |
| x12 | 42 s | 4 | 59,543 |
| x12b | 28 s | 5 | 59,058 |
| x13 | 43 s | 4 | 58,655 |

- Times, tool uses and tokens come from each agent's completion record.
- Each grade took 33–36 s.
