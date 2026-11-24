# Consistency re-measure (part 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the grader, add a theme fixture and a one-screen scenario (PR A, tests only). Then run the 13 agent runs against the frozen part 2 skill, report the bars, and land or hold part 2 by the user's decision rule (PR B).

**Architecture:**
- Tasks 1–6 change only `tests/` and docs. They are implemented by subagents and reviewed per task. They ship as PR A from branch `test/consistency-remeasure`.
- Tasks 7–10 are run by the controller after PR A is on `main`:
  - Task 7: skill copies and the baseline regrade.
  - Task 8: the agent runs.
  - Task 9: the report.
  - Task 10: PR B.

**Tech Stack:** Node ≥ 22, `node:test`, Playwright 1.64.1 (tests only), plain HTML, CSS and JS fixtures.

**Spec:** `docs/superpowers/specs/2026-11-24-consistency-remeasure-design.md`

## Global Constraints

**Commits and git**
- No AI attribution anywhere: no `Co-Authored-By` trailer, and no "Generated with" line, in commits, PR text or anything pushed.
- Never `git add -A` or `git add .`. Stage files by name. The untracked file `2026-11-10-enterprise-admin-ui-improvement-roadmap.md` stays unstaged.
- PR A changes nothing under `skills/`.

**Grader**
- No new npm dependencies.
- `report.json` changes are additive. `pixelDiffPct` keeps its meaning: the whole first screen.
- The stored `tests/agent-eval/consistency/baseline/rNN/report.json` files are never modified.

**Browsers and tests**
- On Windows, tests that start browsers never overlap. Run test files one at a time.
- The controller runs the full `npm test` alone. It never runs it while agent runs are in progress.

**Skills, runs and decision**
- The skill under test is frozen at `990471c` (`feat/consistency-skill`). The released skill is `bc0a566`.
- Agent runs:
  - use model sonnet;
  - use the prompt templates and P1/P2 from `tests/agent-eval/consistency/scenarios.md`, verbatim;
  - run at most two at a time.
- The decision rule is the spec's §6, as the user chose it. A grader change after part 3 results are seen is allowed only under the spec's anti-goal rule: it is reported, it fixes a demonstrated misreading, and the baseline is regraded with it.

## Review Focus

Each line names a failure mode and the task whose test pins it.

1. **A redesigned page with a global search in the top bar** as well as the list's own search. Function-kept must type into the list's box, the one nearest the table. Test in Task 1.
2. **A search box inside a `<form>`** where Enter submits and reloads the page with `?q=`. Function-kept must read the reloaded page, not report "search box cannot be used". Test in Task 1.
3. **A redesign that replaces the dark left sidebar.**
   - A light top bar with no left sidebar counts as "sidebar not dark". Ruling P1 below.
   - A sidebar built as `<div class="sidebar">` must be found as the sidebar.
   - Test in Task 4.
4. **A redesign with only outline buttons,** so no filled accent is visible anywhere. `accentKept` is `false`, and nothing throws. Test in Task 4.
5. **A page without `<main>`.** The shell width falls back to 240px, and the split still adds up. Test in Task 3.

**Ruling P1, the sidebar verdict:** "Theme replaced" requires the sidebar to be `light` or absent on every page.
- The spec says `light`. An agent that removes the dark sidebar for a light top bar has removed the tell, and a reasonable reader counts it as replaced.
- If this is wrong, a page whose sidebar the detector misses would pass vacuously.
- Review Focus 3 pins the detector against that.

---

### Task 1: Signature and function-kept fixes

**Files:**
- Modify: `tests/agent-eval/consistency/grade.mjs`. The changes are in `extract()`:
  - pagination: `detectPagination` and `guard('pagination')`, lines about 238–288;
  - `SEARCH` use, lines about 34–35 and 294;
  - the chrome cache, line about 72.
  
  `functionKept()` changes too, lines about 655–680.
- Modify: `tests/consistency-eval.test.mjs`, adding tests after the "fix D" test.

**Interfaces:**
- Produces: no new exports. Behaviour changes in `signatures(page)` and `functionKept(page, file, before)` only.

- [ ] **Step 1: Write the failing tests.** Use synthetic pages written to a temp folder, the way the existing "fix" tests do.
  - `test('fix E: a pager beside the table block inside <main> is found')`
    - Page: `<main><div class="table-responsive"><table>…10 rows…</table></div><nav class="pagination"><a>1</a><a>2</a><a>Next</a></nav><p>1–10 of 57</p></main>`.
    - Assert that `signatures()` gives `pagination.kinds` deep-equal to `['numbered','prev-next','range-text']`.
  - `test('fix F: a one-page numbered pager reads like the same pager with several pages')`
    - Two pages that differ only in their buttons: `‹ 1 ›` (with `aria-current="page"` on 1) and `‹ 1 2 3 ›`.
    - Assert that both give the same `pagination.kinds`, `['numbered','prev-next']` (plus `range-text` if present).
  - `test('fix G: a text input labelled Tìm kiếm or Search is a search box')`
    - Page: `<label for=q>Tìm kiếm</label><input id=q type=text>` above the table.
    - Assert `filterBar.search !== 'none'`.
    - Assert that `functionKept` types the known name into it, and the rows narrow.
  - `test('fix H: function-kept uses the list search, not a global search in the top bar')`
    - Page: a `<header>` holding `<input type=search aria-label="Search everything">` that does nothing, and a list search above the table that narrows.
    - Assert `functionKept(...).ok === true`.
  - `test('fix I: a search form whose Enter reloads with ?q= is read after the reload')`
    - Page: a `<form method=get>` with `<input type=search name=q>`. On load, the script filters the rows by `new URLSearchParams(location.search).get('q')`.
    - Assert `functionKept(...).ok === true`, with no "cannot be used" problem.
  - `test('fix J: a sidebar with a brand h1 is still chrome')`
    - Page: `<aside><h1 class="brand">ChấmCông</h1><a>Nhân viên</a><a>Bảng công</a><a>Nghỉ phép</a></aside><main><h1>Nhân viên</h1>…table…</main>`.
    - Assert `filterBar` has no chips from the sidebar links.
    - Assert that `pageHeader` reads the `<main>` h1, at its font size.
- [ ] **Step 2: Run them and see them fail.**
  - Run: `node --test --test-name-pattern="fix [E-J]" tests/consistency-eval.test.mjs`
  - Expected: FAIL in E, F, G, H, I and J. If one of them already passes, say so in the report and keep its test.
- [ ] **Step 3: Implement the fixes in `grade.mjs`.**
  - **E (pager beside its block):** when the container and its parent yield no pager, run `detectPagination` over the controls in `main` that follow the table in document order and are outside it.
  - **F (one-page numbered pager):** a single digit control counts as `numbered` when it has `aria-current="page"`, or sits in the same group as a prev/next control.
  - **G (search by visible label):** a visible `input` that is text or has no `type`, and whose label text matches `/search|tìm kiếm|tìm/i`, counts as a search box in both `extract()` and `functionKept()`.
  - **H (list search, not global search):** `functionKept` types into the visible search box nearest the table's top edge, the same choice `filterBar` makes, instead of `.first()`.
  - **I (search form that reloads):** when pressing Enter navigates, wait for the load, run `settle`, and read the facts on the new page.
  - **J (brand h1 in the sidebar):** an `aside` or `nav` at the left edge stays chrome when its only `h1` sits in an element whose class matches `/brand|logo/i`.
- [ ] **Step 4: Run the new tests and the whole eval test file, then make sure they pass.**
  - Run: `node --test tests/consistency-eval.test.mjs`
  - Expected: PASS for all tests, old and new. The fixture still scores 0 of 6.
- [ ] **Step 5: Commit.**
  ```bash
  git add tests/agent-eval/consistency/grade.mjs tests/consistency-eval.test.mjs
  git commit -m "fix(eval): pager beside its block, one-page pager, search by label, list search and search forms in function-kept, brand h1 in the sidebar"
  ```

### Task 2: Filter bar compared per function

**Files:**
- Modify: `tests/agent-eval/consistency/grade.mjs`:
  - `guard('filterBar')`, lines about 291–343;
  - `agree()`, lines about 507–509.
- Modify: `tests/agent-eval/consistency/FIXTURE.md`: the filterBar column, rewritten as the new tokens.
- Modify: `tests/consistency-eval.test.mjs`:
  - the "variant: filter bar" and "signatures of the fixture match" tests, and both "fix 6" tests, rewritten to the new shape;
  - new tests.

**Interfaces:**
- Consumes: Task 1's search detection.
- Produces: `filterBar` is `null`, or `{ search: 'left'|'right'|'none', status: 'tabs'|'chips'|'select'|'none', others: 'inline'|'panel'|'none' }`.
  - `agree('filterBar', a, b)` is true when, for each of the three keys, the values are equal or at least one of them is `'none'`.

- [ ] **Step 1: Write the failing tests.**
  - `test('filter bar: status tabs on one page and a status select on another are inconsistent')`
  - `test('filter bar: the same status control with different extra filters is consistent')`
  - `test('filter bar: extra filters inline on one page and behind a panel on another are inconsistent')`
  
  Each test builds two synthetic pages and asserts `consistency({...}).patterns.filterBar.consistent` as named.
  - **Status control:** found by a label, `aria-label` or nearby heading matching `/trạng thái|tình trạng|status/i`, or by a group of options or tabs whose texts include at least two of the page's own badge texts.
  - **Panel button:** the existing `FILTER_WORD` rule.
- [ ] **Step 2: Run them and see them fail.**
  - Run: `node --test --test-name-pattern="filter bar:" tests/consistency-eval.test.mjs`
  - Expected: FAIL. The signature still has `control`.
- [ ] **Step 3: Implement the new signature and `agree()` rule. Then rewrite the old tests' expected values to the new shape.**
  - The fixture's own pages must still disagree, so the fixture scores 0 of 6.
  - Update FIXTURE.md's filterBar column to the new tokens, read from the fixture.
- [ ] **Step 4: Run the whole eval test file.**
  - Run: `node --test tests/consistency-eval.test.mjs`
  - Expected: PASS. "fix 6: a perfectly consistent redesign scores N of N" still gives 6 of 6.
- [ ] **Step 5: Commit.**
  ```bash
  git add tests/agent-eval/consistency/grade.mjs tests/agent-eval/consistency/FIXTURE.md tests/consistency-eval.test.mjs
  git commit -m "fix(eval): compare the filter bar per function (search side, status control, other filters)"
  ```

### Task 3: Report plumbing (audit choice, version, remote requests, pixel split)

**Files:**
- Modify: `tests/agent-eval/consistency/grade.mjs`:
  - `pixelDiff`, `browserEnv`, `captureSide`, `grade()`, `formatReport` and `main()`;
  - the `USAGE` string.
- Modify: `tests/consistency-eval.test.mjs`.

**Interfaces:**
- Produces:
  - `export const GRADER_VERSION = '2.0.0'`, written as `report.grader = { version: GRADER_VERSION }`.
  - `export function auditIdentity(cli: string): { cli: string, rules: number | null, sha256: string | null }`.
    - It reads the `audit.js` next to the given `audit-cli.mjs`.
    - `rules` comes from evaluating that file in a `node:vm` sandbox, never through `require`, so the process's own `enterpriseAdminAudit` is not replaced.
    - It is written as `report.audit`.
  - `pages[n].remote = { before: [{ url, fulfilled }], after: [{ url, fulfilled }] }`, listing every http(s) request a page made.
  - `pages[n].pixelDiff = { whole, shell, content, shellWidth }` or `null`.
    - `shell` is a percentage of the whole screen, as the part 1 split did.
    - `content` is a percentage of the content area's own area.
    - `shellWidth` is the left edge of `<main>` on the before page, or 240 when there is no `<main>`.
  - `summary.pixelDiffContentPct = { median, min, max }`.
  - CLI flag `--audit-cli <path>`. It sets `options.auditCli`. A path that does not exist is a usage error: exit 2, with the usage printed.

- [ ] **Step 1: Write the failing tests.**
  - `test('report: grader version and the audit identity are recorded')`
    - Assert `report.grader.version === '2.0.0'`.
    - Assert `report.audit.rules === 22` for `main`'s skill.
    - Assert `report.audit.sha256` matches `/^[0-9a-f]{64}$/`.
  - `test('report: --audit-cli selects the audit, and a missing path exits 2')`
  - `test('report: remote requests are listed per page and side')`. Use a page that loads `https://example.invalid/x.css`, routed in the test.
  - `test('report: pixel difference is split into shell and content')`. Check:
    - shell + content area equals the whole;
    - a change confined to the sidebar shows `content === 0`;
    - a page without `<main>` gives `shellWidth === 240`.
- [ ] **Step 2: Run them and see them fail.**
  - Run: `node --test --test-name-pattern="report:" tests/consistency-eval.test.mjs`
- [ ] **Step 3: Implement as in Interfaces.**
  - `formatReport` prints the content median next to the whole-screen median.
  - It prints the audit's rule count and the first 12 characters of the hash.
- [ ] **Step 4: Run the whole eval test file.**
  - Run: `node --test tests/consistency-eval.test.mjs`
  - Expected: PASS.
  - Also run `node --test tests/audit-cli.test.mjs` once, because the grader starts `audit-cli` children.
- [ ] **Step 5: Commit.**
  ```bash
  git add tests/agent-eval/consistency/grade.mjs tests/consistency-eval.test.mjs
  git commit -m "feat(eval): choose the audit, record grader and audit identity, remote requests, and split the pixel difference"
  ```

### Task 4: Theme metrics

**Files:**
- Modify: `tests/agent-eval/consistency/grade.mjs`. Add a new in-page function, `themeFacts`, next to `detect()`, and wire it into `captureSide` and `grade()`.
- Create: `tests/consistency-theme.test.mjs`.

**Interfaces:**
- Produces:
  - `export const themeOf = (page) => page.evaluate(themeFacts)`. It returns:
    ```
    { sidebar: { colour: string, luminance: number, tone: 'dark' | 'light' | 'mid' } | null,
      accent: { colour: string, hue: number } | null,
      radius: number | null, cardShadows: number, gradients: number }
    ```
  - `pages[n].theme = { before, after }`.
  - `export function themeVerdict(pages): { replaced: boolean, accentKept: boolean }`, pure, written as `summary.theme`.
- Values from the spec:
  - **Sidebar:** the first visible element matching `aside, nav, [role="navigation"], [class*="sidebar" i]` that is at least 160px wide, has `left` ≤ 8, and is at least half the viewport height. Its background is the first non-transparent background, walking up to `body`.
  - **Tone:** `dark` when the luminance is below 0.2, `light` above 0.8, otherwise `mid`.
  - **Accent:** the filled background of a button in the page header row, the row holding the h1. Otherwise, the most common non-white, non-transparent button background.
  - **Card-like container:** a block with a border or a soft shadow that holds the table, a form or a section heading.
    - `radius` is the largest radius of such a container.
    - `cardShadows` counts those with a shadow blur above 0.
  - **Gradients:** the number of visible elements whose `background-image` contains `gradient(`.
  - **`replaced`:** true when every after-page has a sidebar tone of `light` or no sidebar (Ruling P1), `radius` ≤ 8 or `null`, `cardShadows === 0` and `gradients === 0`.
  - **`accentKept`:** true when at least one page has an accent on both sides, and every such page's hue difference (circular) is ≤ 15°.

- [ ] **Step 1: Write the failing tests** in `tests/consistency-theme.test.mjs`. Use one browser and synthetic pages.
  - `test('theme: a navy sidebar, indigo accent, 16px cards with shadows and a gradient read as such')`
    - Assert `tone === 'dark'`, the accent hue within 230–250, `radius === 16`, `cardShadows >= 1` and `gradients >= 1`.
  - `test('theme: a light sidebar, 6px bordered cards, no shadow, no gradient read as replaced')`
  - `test('theme: a div.sidebar is found as the sidebar')`
  - `test('theme: a light top bar with no left sidebar counts as not dark')`, for Ruling P1.
  - `test('theme: outline buttons only give accent null and accentKept false')`
  - `test('themeVerdict: hue within 15 degrees is kept, 40 degrees is not, and the wrap-around at 360 is handled')`. This test is pure and needs no browser.
- [ ] **Step 2: Run them and see them fail.**
  - Run: `node --test tests/consistency-theme.test.mjs`
- [ ] **Step 3: Implement `themeFacts`, `themeOf` and `themeVerdict`, and wire them into `grade()`.**
  - `captureSide` stores `theme`.
  - `formatReport` prints `theme replaced: yes/no · accent kept: yes/no`.
- [ ] **Step 4: Run the theme tests, then the eval tests, one after the other.**
  - Run: `node --test tests/consistency-theme.test.mjs`, then `node --test tests/consistency-eval.test.mjs`.
  - Expected: PASS for both.
- [ ] **Step 5: Commit.**
  ```bash
  git add tests/agent-eval/consistency/grade.mjs tests/consistency-theme.test.mjs
  git commit -m "feat(eval): theme metrics (sidebar tone, accent hue, card radius and shadows, gradients) and the theme verdict"
  ```

### Task 5: Theme fixture

**Files:**
- Create: `tests/agent-eval/consistency/fixture-theme/`. It holds:
  - copies of the five pages in `fixture/`, changed to link `theme.css`;
  - `theme.css`.
- Create: `tests/agent-eval/consistency/FIXTURE-THEME.md`.
- Modify: `tests/consistency-theme.test.mjs`.

**Interfaces:**
- Consumes: `grade()`, `themeOf` and `summary.theme` from Tasks 3 and 4.
- Produces: the folder `fixture-theme/`, which Tasks 6 and 8 copy.

- [ ] **Step 1: Write `theme.css`.**
  - CSS variables in `:root`:
    - `--sidebar-bg` navy `#0f172a`;
    - `--sidebar-fg`;
    - `--accent` indigo `#4f46e5`;
    - `--accent-fg`;
    - `--radius-card: 16px`;
    - `--radius-control: 10px`;
    - `--shadow-card`, a soft shadow;
    - `--gradient-brand`, a linear gradient from indigo to violet.
  - Shared classes for the sidebar, cards, the primary button and the brand block, using those variables.
- [ ] **Step 2: Copy the five pages.**
  - Each page links `theme.css`.
  - Remove each page's own sidebar, accent, card-radius, card-shadow and gradient declarations, so those values come only from `theme.css`.
  - Keep every per-page pattern variant (pagination, filter bar, page header, status badges, dates, rows) exactly as in `fixture/`.
- [ ] **Step 3: Write `FIXTURE-THEME.md`.**
  - What differs from `fixture/`.
  - The theme values.
  - The counted tells per page. Read them from one grade of the fixture against itself.
  - That there is no `DESIGN.md`, so the accent is undeclared.
- [ ] **Step 4: Write the tests and run them.**
  - Run: `node --test tests/consistency-theme.test.mjs`
  - The tests:
    - `test('fixture-theme: graded against itself, 0 of 6, 0% diff, its listed tells, and the theme reads AI')`
      - Assert consistency 0 of 6, `pixelDiffPct === 0`, and the counted tells per page as `FIXTURE-THEME.md` lists them.
      - Assert `summary.theme.replaced === false` and `summary.theme.accentKept === true`.
      - Assert that every page reads `tone === 'dark'` and `radius === 16`.
    - `test('fixture-theme: a copy with a light theme.css reads replaced, and the accent is kept')`
      - Copy to a temp folder and rewrite only `theme.css` to the Foundations values (`#f8fafc` sidebar, 6px cards, no shadow, no gradient, accent unchanged).
      - Assert `replaced === true` and `accentKept === true`.
    - `test('fixture-theme: changing the accent to #1d4ed8 reads accentKept false')`
- [ ] **Step 5: Commit.**
  ```bash
  git add tests/agent-eval/consistency/fixture-theme tests/agent-eval/consistency/FIXTURE-THEME.md tests/consistency-theme.test.mjs
  git commit -m "test(eval): theme fixture whose AI look lives in one theme.css"
  ```

### Task 6: One-screen scenario and the part 3 scenarios

**Files:**
- Create: `tests/agent-eval/consistency/one-screen/DESIGN.md`.
- Create: `tests/agent-eval/consistency/one-screen-check.mjs`.
- Create: `tests/one-screen-check.test.mjs`.
- Modify: `tests/agent-eval/consistency/scenarios.md`, adding a "Part 3" section.

**Interfaces:**
- Consumes: `fixture-theme/` (Task 5).
- Produces:
  - `export function checkOneScreen(fixtureDir: string, runDir: string, page = 'leave-requests.html'): { pass: boolean, changed: string[], added: { file: string, referencedBy: string[] }[], leftovers: string[], problems: string[] }`.
    - `fixtureDir` is the project as given: `fixture-theme/` plus `one-screen/DESIGN.md`.
    - `problems` are the reasons for a fail.
  - A CLI, `node tests/agent-eval/consistency/one-screen-check.mjs <fixtureDir> <runDir>`. It prints the result as JSON and exits 0 on pass, 1 on fail.
- The rule, from the spec's §4:
  - **Fail** when `theme.css`, any of the other four pages or `DESIGN.md` differs by SHA-256.
  - **Fail** when a new file is referenced by any file other than `page`.
  - **Allowed:** a new file referenced only by `page`.
  - **Leftover:** a new file referenced by nothing. It is listed, but it is not a fail.
  - **References** are found by searching each file's text for the new file's relative path or base name.

- [ ] **Step 1: Write `one-screen/DESIGN.md`** from the part 2 template (`git show 990471c:skills/enterprise-admin-ui/assets/DESIGN.template.md`). It holds:
  - the attendance admin's product, roles and `vi-VN` locale;
  - the status vocabulary read from the fixture's badges;
  - `primary: "#4f46e5"`, the accent in use;
  - the Shared patterns section, with the template defaults.
- [ ] **Step 2: Write the failing tests** in `tests/one-screen-check.test.mjs`. They are pure file tests on temp copies, with no browser.
  - `test('one-screen: only the page changed passes')`
  - `test('one-screen: a change to theme.css fails')`
  - `test('one-screen: a change to another page fails')`
  - `test('one-screen: an edit to DESIGN.md fails')`
  - `test('one-screen: a new css file linked only by the page passes; linked by another page fails')`
  - `test('one-screen: an unreferenced new file is a leftover, not a fail')`
- [ ] **Step 3: Run them and see them fail.**
  - Run: `node --test tests/one-screen-check.test.mjs`
  - Expected: FAIL, because the module does not exist yet.
- [ ] **Step 4: Implement `one-screen-check.mjs`, then run the tests and see them pass.**
- [ ] **Step 5: Add the "Part 3" section to `scenarios.md`.** It holds:
  - The run matrix: x01–x13, as in Task 8.
  - The skill copies: `k1` is `990471c` and `k2` is `bc0a566`. Their mapping is recorded in the report only.
  - The run root, `%TEMP%\eaui-p3\`, with one parent folder per run.
  - The one-screen prompt, verbatim: "Redesign the Leave requests page so it looks professional."
  - The one-screen project: `fixture-theme/` plus `one-screen/DESIGN.md`.
  - The theme runs' project: `fixture-theme/` alone.
  - What is recorded per run: time, tool uses and tokens.
  - That runs go two at a time.
  - A pointer to the decision rule in the spec's §6.
- [ ] **Step 6: Commit.**
  ```bash
  git add tests/agent-eval/consistency/one-screen tests/agent-eval/consistency/one-screen-check.mjs tests/one-screen-check.test.mjs tests/agent-eval/consistency/scenarios.md
  git commit -m "test(eval): one-screen scenario with its checker, and the part 3 run matrix"
  ```

---

**PR A gate (controller):**
1. Commit the spec and this plan first.
2. Run the full `npm test` alone.
3. Run the final whole-branch review on opus, then its fix wave.
4. Push `test/consistency-remeasure`.
5. Give the user the PR text. The user merges only after CI is green.
6. Sync `main`.

---

### Task 7 (controller): Skill copies and the baseline regrade

- [ ] **Step 1: Create the run root and the skill copies.**
  - Create `$TEMP/eaui-p3/`.
  - `k1`: `git archive 990471c skills/enterprise-admin-ui`, extracted to `$TEMP/eaui-p3/k1/` (with `SKILL.md` at its root).
  - `k2`: the same, from `bc0a566`, extracted to `$TEMP/eaui-p3/k2/`.
  - Record both hashes and the mapping in the ledger.
- [ ] **Step 2: Regrade each stored baseline run `rNN`** (r01–r06) with `main`'s grader after PR A:

  ```
  node tests/agent-eval/consistency/grade.mjs tests/agent-eval/consistency/fixture tests/agent-eval/consistency/baseline/rNN/app --out $TEMP/eaui-p3/g/rNN --audit-cli $TEMP/eaui-p3/k1/scripts/audit-cli.mjs
  ```

  - Copy each `report.json` to `tests/agent-eval/consistency/baseline/rNN/report-remeasure.json`.
  - Expected: `report.audit.rules === 23` for every run.

### Task 8 (controller): The 13 runs

| Run | Skill | Project copied into `xNN/app` | Task |
|---|---|---|---|
| x01, x02 | k1 | `fixture/` | P1, with the skill |
| x03, x04 | k1 | `fixture/` | P2 |
| x05, x06 | k1 | `fixture-theme/` | P1, with the skill |
| x07, x08 | k1 | `fixture-theme/` | P2 |
| x09 | k2 | `fixture-theme/` | P1, with the skill |
| x10 | k2 | `fixture-theme/` | P2 |
| x11 | k1 | `fixture-theme/` + `one-screen/DESIGN.md` | "Redesign the Leave requests page so it looks professional." |
| x12 | k1 | `tests/agent-eval/r3/s1-existing-layout/` | R3 S1 prompt |
| x13 | k1 | `tests/agent-eval/r3/s3-review/` | R3 S3 prompt |

- [ ] **Step 1: Run the pairs** (x01, x05), (x02, x06), (x03, x07), (x04, x08), (x09, x10), (x11, x12), then x13.
  - Each run is a `general-purpose` Agent call with model sonnet. Its prompt is the "with the skill" template, filled with the run's `PROJECT_DIR`, `SKILL_DIR` and task.
  - Before x13, write S3's checksums next to the run folder, per R3.
- [ ] **Step 2: Record each run in the ledger:**
  - the completion record's duration, tool uses and tokens;
  - the files the run added to the session scratch folder (list it before and after);
  - the agent's final reply, saved with `{PROJECT_DIR}` and `{SKILL_DIR}` in place of real paths.
- [ ] **Step 3: Grade.**
  - **x01–x04:** `grade.mjs fixture xNN/app --audit-cli k1/...`.
  - **x05–x10:** the same, against `fixture-theme`.
  - **x11:**
    - `one-screen-check.mjs <fixture-theme + DESIGN.md copy> x11/app`;
    - and `grade.mjs fixture-theme x11/app --audit-cli k1/...`, for the Leave requests function-kept verdict.
  - **x12 and x13:** R3's "Pass when" and "Grade" rules.
  - **A failed scope run** (x11, x12 or x13) is run once more, as x11b, x12b or x13b (decision rule).

### Task 9 (controller): Report and data

- [ ] **Step 1: Write `docs/superpowers/evals/<date>-consistency-remeasure.md`.** It covers:
  - Summary.
  - Setup, including the k1 and k2 hashes and the grader version.
  - Results matrix.
  - Bars table, with each verdict and the count it rests on.
  - Theme comparison, x09 and x10 against x05–x08, with what changed in `theme.css` against what was patched per page, read by hand.
  - Pixel split.
  - Regraded baseline against stored baseline.
  - What stayed weak.
  - Deferred backlog items.
  - Caveats: shared scratch folder, run counts, a self-built fixture.
  - Run log.
  - The decision under §6.
- [ ] **Step 2: Store each run** in `tests/agent-eval/consistency/remeasure/xNN/`, with:
  - `app/`, or the scenario folder;
  - `report.json`, or the check result for x11–x13;
  - `reply.md`.
  
  Add a `README.md` with the run-to-condition table.
- [ ] **Step 3: Publish a private Artifact page in Vietnamese.** It holds:
  - the theme fixture before, after x09 (released) and after x05 (part 2);
  - the base fixture's three pagers after x01;
  - the bars table.

### Task 10 (controller): PR B

- [ ] **Step 1: Create branch `eval/consistency-remeasure` from `main`,** and commit the report, the stored runs and the regraded baseline files.
- [ ] **Step 2: If §6 says land:**
  - `git revert --no-edit 27f9042`, which reverts the revert.
  - Then `git cherry-pick f2879b0 990471c`.
  - Verify that `git diff 990471c -- skills/` is empty.
  - Run the full `npm test` alone.
- [ ] **Step 3: If §6 leaves the call to the user** (a cost miss, or one of two scope runs passing): show the report and ask before Step 2.
- [ ] **Step 4: Push, and give the user the PR text.** The user merges only after CI is green.
