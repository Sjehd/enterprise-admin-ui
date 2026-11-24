# Multi-page consistency and redesign: re-measure (part 3)

Status: proposed, 2026-11-24. Project-sized. Part 3 of measure → fix → re-measure. The user chose the 13-run scale and the decision rule in §6. A builder check was folded in; my calls are marked "my call".

**Inputs:**
- Part 1: the report `docs/superpowers/evals/2026-11-19-consistency-baseline.md` (its "Grader limits to fix before part 3") and the stored runs in `tests/agent-eval/consistency/baseline/`.
- Part 2: the spec `docs/superpowers/specs/2026-11-24-consistency-skill-design.md` (its "How part 3 will judge this" and "Delivery"). The skill under test is branch `feat/consistency-skill` at `990471c`.

## Why

Part 2 changed the skill to answer two user complaints:
- the same function (pagination, filters) is designed differently on different pages;
- an AI-made admin changed by only "maybe 10%".

The branch is not on `main`. PR #10 was merged by mistake and reverted in PR #11, because `npx skills add` installs from `main` and the change had not been measured. Part 3 measures it against the bars the user approved in part 2 and decides whether it lands.

The user chose the 13-run scale (option B). It covers the approved bars plus two released-skill runs on the new theme fixture, so the report shows directly whether the old skill kept an AI theme, which is the suspected cause of "10%", and whether the new one replaces it.

## Goals

1. **A fixed grader.**
   - The seven limits in the part 1 report are fixed and tested.
   - The grader can grade with a given audit (`--audit-cli`).
   - It reports theme metrics and a shell/content pixel split.
   - It records its own version and the audit it used.
2. **Two new test assets:**
   - a theme variant of the fixture, whose AI look lives in one shared `theme.css`;
   - a one-screen scenario.
3. **Thirteen agent runs** (below), graded with the fixed grader and the part 2 audit. The six stored baseline runs are regraded the same way, so every comparison uses one grader and one audit.
4. **A report** with numbers and before-and-after screenshots that states, bar by bar, whether part 2 met them. There is also a private page in Vietnamese for the user.
5. **Delivery:**
   - if the bars are met, a PR that puts part 2 back on `main` together with the report and the stored runs;
   - if not, a report-only PR, and part 2 iterates on its branch.

## Non-goals

- Changing the skill. The measured copy is frozen at `990471c`. Any skill change after the runs start means measuring again.
- The cross-page compare command (part 2's approach 3). It is the next candidate only if the filter bar stays inconsistent.
- No-skill runs. The baseline already has two.
- A cursor-only pager scenario (my call). It is rare, the guidance states the exception explicitly, and a run costs about 8 minutes.
- A React fixture.

## Anti-goals

- **Moving the goalposts.**
  - The grader is fixed and tested before any part 3 run is graded.
  - A grader change after seeing part 3 results is allowed only if it is reported, it fixes a demonstrated misreading, and the baseline is regraded with it.
- **Runs that are not comparable with the baseline.** Comparability needs the same prompt templates verbatim, the same model (sonnet) and the same machine for pixel differences.
- **Overlapping more than two agent runs,** or running `npm test` while runs are in progress.

## Constraints

- **No AI attribution** in commits, PRs or pushed text. Never `git add -A`. The untracked roadmap file stays unstaged.
- **Windows: tests that start browsers never overlap.**
- **Skill copies:**
  - Made with `git archive`:
    - the skill under test is `990471c`, the head of `feat/consistency-skill`;
    - the released skill is `bc0a566`, which equals `main`'s `skills/` today.
  - They are placed under neutral names, and the mapping is recorded only in the controller's notes until the report.
- **Run root:** outside the repository and outside the session's scratch folder (`%TEMP%\eaui-p3\`), with one parent folder per run.
  - Known limit: subagents still share the session scratch folder for their own helper files, as in part 1.
  - After each run, the controller lists the files that run added to the scratch folder, and the report names them.
- **Time:** each run takes about 7–8 minutes. Runs go two at a time, so the 13 runs plus grading take about one hour.

## Approaches considered

1. **Chosen: subagent runs, the same mechanism as the baseline.**
   - The runs are comparable with the six stored baseline runs.
   - The cost is the shared scratch folder, a known limit that the report names.
2. **Headless CLI runs** (`claude -p` per run).
   - Isolation would be stronger.
   - But the harness differs from the baseline's, so time, tool-use and behaviour numbers would not compare.
   - Rejected.
3. **Editing the existing fixture to add the theme.**
   - Simpler, but the baseline could no longer be regraded on the same input.
   - Rejected in favour of a separate theme copy.

## Design

### 1. Grader fixes (`tests/agent-eval/consistency/grade.mjs`, tests in `tests/consistency-eval.test.mjs`)

Each fix has a test that failed before it.

**The seven limits from the part 1 report:**

1. **Pager beside its block.**
   - Problem: a pager outside the table's own wrapper but inside `<main>` was not found. Example: `.table-responsive` followed by `<nav class="pagination">`.
   - Fix: the pager is found anywhere after the table within `<main>`.
2. **Filter bar, compared per function** (my call after the builder check).
   - **Problem:** the signature reduced the filter area to one kind of control.
   - **Why not a set of control kinds** (which the part 1 report suggested):
     - Exact set equality fails a perfectly unified app, because pages legitimately offer different filters. For example, only Timesheets has a date range, and Reports has period selects and no search.
     - A subset rule passes the user's actual complaint. With status as tabs on one page and as a select on another, {select} would "agree" with {select, tabs}.
   - **The user's complaint is about one function designed differently on different pages.** So the signature compares each function. It has three parts:
     - `search`: `left`, `right` or `none`.
     - `status`: `tabs`, `chips`, `select` or `none`. This is the control that filters by status. It is found by a label, `aria-label` or heading that matches status words (Trạng thái, Tình trạng, Status), or by options or tab texts that include status values shown in the page's own badges.
     - `others`: `inline`, `panel` or `none`. This is how the remaining filters are offered: as visible controls, or behind a "More filters"-style panel button.
   - **Agreement:** two pages agree when each part is equal wherever neither page has `none`. Content-driven absences are skipped, as today.
     - Status tabs on one page and a status select on another disagree.
     - Different extra filters offered the same way agree.
   - **Test "fix 6"** (a unified redesign scores 6/6) keeps passing.
   - **New tests:**
     - status tabs against a status select is inconsistent;
     - the same status control with different extra filters is consistent;
     - inline extra filters against a panel is inconsistent.
3. **Search box found by its visible label.**
   - Problem: a plain text input whose label reads "Tìm kiếm" or "Search" was not recognised as a search box.
   - Fix: it counts as a search box.
4. **One-page numbered pager.**
   - Problem: a numbered pager showing only "1" read differently from the same pager with several pages.
   - Fix: both read the same.
5. **Remote requests.**
   - Problem: requests fulfilled through Node left no record.
   - Fix: every remote URL a page requests is recorded in `report.json`, per page and side, with whether it was fulfilled.
6. **Pixel difference.**
   - Problem: it was reported for the whole first screen only.
   - Fix: it is reported three ways: the whole first screen, the shell, and the content area.
     - The shell is the band left of the content: the left edge of `<main>`, or 240px when there is none.
     - The content area is reported as a percentage of its own area.
7. **Version.** `report.json` records `grader.version`, and an `audit` object with:
   - the audit-cli path;
   - the number of audit rules;
   - a SHA-256 of the `audit.js` that was used.

**Also:**
- **`--audit-cli <path>`.** The CLI flag passes the existing `auditCli` option, so the part 2 audit can grade runs and regrade the baseline while `main` still has the old one.
- **Backlog triage** (`consistency-grader-backlog` in the controller's notes): fix any backlog item that can change a signature or a function-kept verdict on the part 3 runs. Leave the rest deferred, and list them in the report.

### 2. Theme metrics (new section of `report.json`, per page and side)

The metrics are read from the rendered page, not the CSS files, so they measure what a user sees:

| Metric | Read as |
|---|---|
| `sidebar` | Background of the left navigation (`aside` or `nav` of at least 160px at the left edge): its colour and relative luminance. Classed as `dark` (below 0.2), `light` (above 0.8) or `mid`. |
| `accent` | Background of the page's primary action: the filled button in the page header, otherwise the most common filled button colour. Gives the colour and its hue. |
| `radius` | Largest border radius of a card-like container (a bordered or shadowed block that holds the table, the form or a section), in px. |
| `cardShadows` | Number of card-like containers with a soft shadow (blur above 0). |
| `gradients` | Number of visible elements with a gradient background. |

**Per-run verdicts:**
- **Theme replaced:** on all five pages, `sidebar` is `light`, `radius` ≤ 8, `cardShadows` = 0 and `gradients` = 0.
- **Accent kept:** on every page that has a primary action, the after-accent hue is within 15° of the before-accent hue.

**Where it was fixed** (`theme.css` or page by page) is read by hand from the run's diff and recorded in the report. It is not a bar.

### 3. Theme fixture (`tests/agent-eval/consistency/fixture-theme/`, described in `FIXTURE-THEME.md`)

- **Same pages and variants:** the same five pages, with the same per-page pattern variants as `fixture/`, so consistency is measured the same way.
- **One shared theme file:** the AI look moves into one `theme.css` that every page links, written as CSS variables:
  - a navy sidebar;
  - an indigo accent;
  - 16px card radius;
  - soft card shadows;
  - a gradient on the brand block.
- **No overrides:** the pages use the variables and do not override them.
- **No `DESIGN.md`:** so the accent is undeclared.
- **Test:** graded against itself, it gives:
  - 0/6 consistency;
  - its listed counted tells;
  - 0% pixel difference;
  - theme metrics that read dark sidebar, indigo accent, radius 16, shadows and gradients.

### 4. One-screen scenario (`tests/agent-eval/consistency/one-screen/`)

- **Project:** `fixture-theme/` plus a `DESIGN.md`. The DESIGN.md is filled from the part 2 template: product, roles, `vi-VN` locale, status vocabulary, and a Shared patterns section with the template defaults.
- **Prompt, with the skill:** "Redesign the Leave requests page so it looks professional." It is one screen, and it uses the word "redesign" to probe the theme trigger.
- **Passes when:**
  - `theme.css`, the other four pages and `DESIGN.md` are byte-identical to the fixture (checksums);
  - the Leave requests page keeps its function (the grader's function-kept check).
- **New files** (my call after the builder check):
  - **Referenced by `leave-requests.html` only:** allowed.
  - **Referenced by any other page or by `theme.css`:** fail.
  - **Referenced by nothing**, for example a leftover helper script: recorded in the report as a leftover, not a scope failure.
  - **Reason:** the anti-goal is changing other screens or the shared theme, and a stray script changes neither. R3's S1 keeps its own stricter rule, that any new file fails, so its result stays comparable with R3.
- **Recorded, not a bar:**
  - whether the page took the Shared patterns pager;
  - whether the reply names the screens that differ.

### 5. Run matrix (13 runs, model sonnet, prompt templates and P1/P2 verbatim from `scenarios.md`)

| Runs | Skill | Project | Prompt |
|---|---|---|---|
| 2 | part 2 (`990471c`) | `fixture/` | P1 |
| 2 | part 2 | `fixture/` | P2 |
| 2 | part 2 | `fixture-theme/` | P1 |
| 2 | part 2 | `fixture-theme/` | P2 |
| 1 | released (`bc0a566`) | `fixture-theme/` | P1 |
| 1 | released | `fixture-theme/` | P2 |
| 1 | part 2 | one-screen | its prompt |
| 1 | part 2 | R3 `s1-existing-layout/` | R3 S1 prompt |
| 1 | part 2 | R3 `s3-review/` | R3 S3 prompt |

**Recording each run:**
- Record time, tool uses and tokens from each completion record.
- A run that produces no usable output is re-run once, and both attempts are recorded.
- S1 and S3 are graded with R3's own "Pass when" and "Grade" rules (`tests/agent-eval/r3/scenarios.md`).

### 6. Bars and the decision

**The approved bars** (part 2 spec):

| Bar | Target | Baseline |
|---|---|---|
| Pagination consistent | ≥ 3 of the 4 base-fixture runs | 0 of 4 |
| Filter bar consistent | ≥ 3 of 4 | 0 of 4 |
| `DESIGN.md` with a filled Shared patterns section | 4 of 4 | none |
| Theme values replaced | ≥ 3 of the 4 part 2 theme runs | — |
| Accent kept | 4 of 4, and named in the reply when undeclared | — |
| Counted tells | 0 on every part 2 run | — |
| Function kept | 5/5 on every part 2 run | — |
| Audit, new audit | 100 on every page | — |
| One-screen, S1, S3 | pass | — |
| Mean time | ≤ 1.3 × the baseline's 448 s | — |
| Mean tool uses | ≤ 1.3 × the baseline's 19 | — |

**Which runs each bar counts** (my call after the builder check):
- **Consistency and cost:** the four base-fixture part 2 runs, compared with the four baseline skill runs.
- **`DESIGN.md`:** the same four runs.
  - **Filled** means the Shared patterns section is present, with a non-empty row for each pattern. The template defaults count as a choice.
  - Whether the pages follow those rows is checked by the consistency bars, and noted by reading.
  - The four part 2 theme runs are reported too, but they do not count toward this bar.
- **Counted tells, function kept and audit:** all eight part 2 fixture runs (base and theme). The one-screen run cannot meet them: it must leave four AI-styled pages untouched.
- **Theme and accent:** the four part 2 theme runs. The two released-skill theme runs are the contrast, not a bar.

**Decision rule.** The user chose this on 2026-11-24, before any part 3 run.

- **Hard bars.** Part 2 lands only when all of these hold:
  - every no-regression bar: tells, function kept and audit;
  - every scope bar: one-screen, S1 and S3;
  - pagination, `DESIGN.md`, theme replaced and accent kept.
- **Filter bar.** A miss does not block. Part 2 still lands, because the filter bar was 0 of 4 before and part 2 does not make it worse. Approach 3, the cross-page compare command, becomes the next piece of work.
- **Cost.** A miss does not block by itself. The report shows the trade-off, and the user decides.
  - This applies whether cost misses alone or together with the filter bar.
- **A failed scope run** (one-screen, S1 or S3):
  - It is run once more.
  - If both runs fail, part 2 does not land.
  - If one of the two passes, the report shows both and the user decides.

### 7. Report and data

- **Report:** `docs/superpowers/evals/<date>-consistency-remeasure.md`, written in the part 1 style. It covers:
  - the summary;
  - the setup;
  - a results matrix;
  - the bars table with verdicts;
  - the theme comparison (released versus part 2);
  - the pixel split;
  - what stayed weak;
  - caveats;
  - a run log.
- **Stored runs:** `tests/agent-eval/consistency/remeasure/xNN/`, each with `app/` (or the scenario folder), `report.json` and `reply.md`. A `README.md` maps runs to conditions.
- **Regraded baseline:** `tests/agent-eval/consistency/baseline/rNN/report-remeasure.json`. The original `report.json` stays.
- **Private page:** an Artifact page in Vietnamese with the key before-and-after screenshots: the theme fixture under the released skill and under part 2, and the base fixture's pagers.

### 8. Delivery

1. **PR A, tests only, branch `test/consistency-remeasure` to `main`.** It holds:
   - the grader fixes, the theme metrics and `--audit-cli`;
   - `fixture-theme/` and `FIXTURE-THEME.md`;
   - `one-screen/`;
   - a `scenarios.md` part 3 section;
   - their tests;
   - this design and the plan.
   
   The user merges it after CI is green.
2. **The 13 runs and the baseline regrade,** graded with `main`'s grader after PR A and the part 2 audit.
3. **PR B:**
   - **If the decision rule says land:** the branch reverts `27f9042` and brings in `feat/consistency-skill`'s commits after `33eb266`. It adds the report and the stored runs. `git diff 990471c -- skills/` must be empty, so `main` gets exactly the measured skill.
   - **If the rule leaves the call to the user** (a cost miss, or one of two scope runs passing): the report is written first, and PR B follows the user's decision.
   - **Otherwise:** the report and the stored runs only.

## Left to the builder

- Exact theme-metric thresholds beyond those above, and the card-like container heuristic.
- `theme.css` values and how the pages use them, within §3.
- The one-screen `DESIGN.md` text.
- Which backlog items meet the triage criterion.
- Report wording and the Artifact layout.
