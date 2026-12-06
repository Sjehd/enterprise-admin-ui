# The audit

[README](../README.md) · [Results](results.md)

A page can look finished and still be hard to use: text too small to read, low contrast, numbers that do not line up, a table pushed below the first screen. The audit finds these in a real browser, with no dependencies, so an agent can check its own page before you review it, and a CI job can do the same on every change. It measures what a browser can check. Whether a screen does its job, such as the right filters, a confirmation before deleting or your business rules, is judged by an acceptance checklist. [Results](results.md) explains how the two differ.

## Run it from a terminal

```bash
node <skill folder>/scripts/audit-cli.mjs http://localhost:3000/orders --type list
```

- `<skill folder>` is where the skill is installed, such as `.claude/skills/enterprise-admin-ui`.
- The target can be a URL or an HTML file. A relative file path is read from the folder you run the command in.
- `--type` names the page type: `list`, `detail`, `form`, `dashboard`, `settings`, `wizard`, `report`, `document`, `calendar`, `board` or `tree`.
- The CLI opens the page at 1440×900 in an installed Chrome, Edge or Chromium and prints a score from 0 to 100.
- It exits with 1 on an ✗ error, a failed state or a failed check, so an agent or a CI job can act on it. It exits with 2 when a page, state or check could not run.

Run it with `--help` for every flag, including `--json`, `--strict`, `--cookie`, `--expect-text` and `--timeout`.

## Check the states: `--states`

On a page with mock data, add `--states`. The CLI also opens `?state=empty`, `?state=error` and `?state=loading` and checks each state:
- empty: no data rows, and an action of its own;
- error: a `role="alert"` message and Retry;
- loading: a skeleton.

## Check the behaviour: `--checks`

Add `--checks` to use the page as a person would and check the behaviour `SKILL.md` asks for:
- a search that matches nothing empties the list, says so and, on a list, changes the count;
- Export names its count;
- Print hides navigation and buttons and keeps the title;
- Delete opens a dialog first;
- a `role="status"` region exists.

A check the page has no control for prints `?` (not verified), never a pass. Pass check names (comma-separated: `search,export,print,confirm,live-region`) to `--require` for what the screen must do, so a missing control fails, and to `--not-applicable` for what it rules out.

`--checks` clicks Delete only with `--disposable`. Add `--disposable` only for mock data or a test copy you can reset, never for a page connected to real data: a localhost frontend can still call a production API. Without it, `? confirm` means Delete was not checked, not that it passed.

## In a browser console or with Playwright

Inject `scripts/audit.js` and run `enterpriseAdminAudit({ pageType: 'list' })`. With Playwright, use `page.addScriptTag({ path })`, then `page.evaluate(...)`.

## What it measures

- type size and scale;
- radius;
- row height and stacked rows;
- numeric alignment and tabular figures;
- a table pushed below the first screen on list pages;
- list pagination: a pager that lacks the range or total, or lacks a page-size select, or "Load more" below a record list;
- control names and target size;
- text contrast;
- gradients, glass and card shadows;
- ALL-CAPS labels;
- emoji icons;
- primary actions per header;
- hidden elements that a `flex` or `grid` class keeps visible;
- sticky bars and headers that never stick, because their overflow wrapper grows with the content instead of scrolling;
- form labels beside their field instead of above it, and email or phone fields without `type="email"` or `type="tel"`;
- email addresses and phone numbers shown as plain text instead of `mailto:` and `tel:` links.
