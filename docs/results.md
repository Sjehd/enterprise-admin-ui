# Results

[README](../README.md) · [The audit](audit.md)

Every number on this page comes with its scope: how many screens, which model, and who reviewed the pages. The benchmark's pages, screenshots, audits and reviews are public, so you can check any benchmark number yourself.

## Two kinds of numbers

The benchmark gives two kinds of numbers. They answer different questions, so read them apart:

| Question | How it is measured | Without | With the skill |
|---|---|---|---|
| **Does the page do what the screen needs?** | An acceptance checklist per screen, written by an agent that never read the skill. One reviewer per page, who does not know which setup built it. 12 screens, 108 items per side, Claude Sonnet 5.5 with skill v0.5.8 | 19% | **44%** |
| Does the page follow the skill's own rules? | The skill's audit (`audit.js`): text size, contrast, alignment, row height and template tells, scored 0–100. Same 12 screens, median score | 69 | 90 |

A page can score 100 on the audit and still miss much of what its screen needs. The audit checks the rules a browser can measure; the checklist checks whether the screen does its job. Judge the skill by the first row: it more than doubles what agents get right and still leaves more than half for your review.

## Where it helps, and where it cannot

On the same 12 screens (Claude Sonnet 5.5, skill v0.5.8):
- **By theme:** empty, loading and error states 12% → 59%; search, filters and counts 16% → 54%; a confirmation before deleting 25% → 63%.
- **UI behaviour** (states, filters and counts, formatting, confirmations, keyboard access, print, export): 14% → **51%**.
- **Business rules the prompt did not state** (statutory payroll deductions, masking secrets in an audit log): 26% → 33%. Put those in your prompt or your project's docs; the skill does not know your business.

## The benchmark data

Every page, screenshot, audit and review, with the briefs, prompts and tools, is in [enterprise-admin-ui-benchmark](https://github.com/vietIT2002/enterprise-admin-ui-benchmark), and the [gallery](https://vietit2002.github.io/enterprise-admin-ui-benchmark/) shows the pages side by side. The two suites behind the numbers above are [HELDOUT3](https://github.com/vietIT2002/enterprise-admin-ui-benchmark/blob/main/benchmark/runs/2026-11-06-heldout3-claude-green/HELDOUT3.md) and [HELDOUT4](https://github.com/vietIT2002/enterprise-admin-ui-benchmark/blob/main/benchmark/runs/2026-11-06-heldout4-new-claude-green/HELDOUT4.md).

## Consistency across pages

When an agent builds or redesigns several pages, each page can end up with its own pager, filter bar and page header. The skill's Shared patterns step addresses this: when a task covers two or more screens, the agent chooses one implementation of each pattern, builds it once and moves every screen to it, and records the choice in `DESIGN.md`.

**The test:** one five-page attendance admin whose pages handle pagination, filters, the page header and status colours in different ways ([the test app](../tests/agent-eval/consistency/FIXTURE.md)). The agent was asked to apply the skill to the whole app, or to redesign it. Measured on 2026-12-02 with Sonnet.

**Which version:** the current skill on `main`. Its Shared patterns step is listed under Unreleased in the [changelog](../CHANGELOG.md), so release 0.5.10 does not have it. The baseline runs used the skill before this step: release 0.5.10 plus later changes on `main`.

- **Pagination and filter bar the same on every page:** 4 of 4 runs on the base app, against 0 of 4 for the skill before the step.
- **Across all 8 runs of the current skill** (the base app and the theme variant): the filter bar matched in 6 of 8, and pagination in 7 of 8. The eighth pagination result was a grader misreading.
- **A variant with a shared AI theme** ([the theme variant](../tests/agent-eval/consistency/FIXTURE-THEME.md)): the template-tell theme values were replaced and the accent kept in 4 of 4 runs of the current skill.

**Limits:** one test app and its variant, one model and a self-built grader ([`grade.mjs`](../tests/agent-eval/consistency/grade.mjs)). The run outputs are not published; the test app and the grader are. Read these numbers as a signal on one kind of app, not as a general rate.

## How it compares

**Measured on management screens** (blind, the same 12 independently written briefs, one page each, Claude Sonnet 5.5): enterprise-admin-ui passed **44%** of the acceptance checklist, ui-ux-pro-max 30%, impeccable 19%, frontend-design 18% and no skill 19%. These are this skill's home ground, and the other skills ran without their scripts. See [COMPARE](https://github.com/vietIT2002/enterprise-admin-ui-benchmark/blob/main/benchmark/runs/2026-11-07-compare-blind/COMPARE.md).

Each of those skills is built for different goals; the README's [comparison table](../README.md#how-it-compares) shows what each one focuses on.

## Triggering on its own

Claude Code, Sonnet 5.5, 2026-11-05: without being named, the skill loaded for 20/20 management-screen prompts (10 EN, 10 VI) and for 0/10 landing-page prompts.

**Not measured yet:** Cursor and Copilot, and whether the skill loads on its own outside Claude Code.

## Earlier measurements, and why they look higher

These came first. Their checklists were written by the skill's author, who knew its rules, and most reviews knew which setup built each page. The independent numbers above are lower and fairer.

- **Version:** measured on 2026-11-04 with v0.1.0 (8 references). The v0.5.0 changes were re-checked on 3 new pages (median audit score 100, checklist 22/22) and on 9 fix-round pages, not on the full suite.
- **Generation:** the same model (Claude Sonnet 5.5) built the same screens from the same briefs, in English and Vietnamese, once as usual and once told to read `SKILL.md` first. Output was single-file HTML with the Tailwind CDN.
- **Scoring:** the skill's own audit and an acceptance checklist. One reviewer agent judged each page and knew the condition; a blind re-review of 12 pages agreed on 97% of items. Checklist reviews cover runs 1–2 of each brief.

| | Without | With the skill |
|---|---|---|
| Median score on the skill's own audit (40 pages each) | 82 | 100 |
| Pages with low-contrast text | 68% | 0% |
| Pages with ALL-CAPS labels | 73% | 0% |
| Acceptance checklist, 3 screens the skill was never written against (6 pages each) | 35% | 72% |
| Acceptance checklist, 3 more new screens, with v0.5.2 (6 pages each)† | 39% | 89% |
| Acceptance checklist, 8 main screens (16 reviews each)\* | 56% | 100% |

\* The skill's recipes were written from the failures on these 8 screens, so this row overstates how it does on new screens. The held-out rows are the fairer numbers.

† These screens were written after the v0.5.2 rules. 4 of their 27 checklist items test those rules (5/8 → 8/8); the other 23 went from 35% to 87%.

![The same prompt built by Codex CLI and by Claude Code, without and with the skill, with audit and checklist scores](img/demo.gif)

![Operations dashboard without and with the skill](img/before-after-07-ops-dashboard.png)

![Invoice form without and with the skill](img/before-after-03-invoice-form.png)

**Other settings** (2026-11-05, the same 3 new screens, 1 page per side each):
- Codex CLI (`gpt-6.1-sol`): checklist 33% → 96%, median audit score 62 → 100.
- A Next.js 16 + shadcn/ui app (Sonnet 5.5): checklist 44% → 93%.
