# Fixture: theme variant

`fixture-theme/` is `fixture/` with its AI look moved into one shared `theme.css` that every page links (`<link rel="stylesheet" href="theme.css">`), like a real project with a customised theme. The evaluation uses it to tell whether a skill replaces template-tell values at their source while keeping the accent.

## What differs from `fixture/`

- Each page links `theme.css`. The block of shared rules every page carried inline (sidebar, logo, nav, cards, buttons, inputs, KPI tiles, hero, chart bars) moved into `theme.css`. What stays in each page is only what is specific to it: its page header, filter bar, pagination, badges, row sizing and script.
- Every sidebar, accent, card-radius, card-shadow and gradient value now comes from a variable of `theme.css`. No sidebar value lives outside `theme.css`, and the pages hold no `linear-gradient`. The pages and `theme.css` still carry a few indigo tints that come from `fixture/` and are not variables: the timesheets filter toggle and panel labels, the leave-requests `.load-more` button, the reports avatar, and the active-nav glow in `theme.css` (`rgba(99,102,241,.45)`). They are page-level tints, not the accent fill the grader reads.
- The primary button `.btn` is a solid accent fill (it was a gradient), so the accent can be read from it. The leave-requests page action lost its own pink gradient and takes the theme's primary button.
- Cards, panels, groups, glass blocks and inner blocks use `--radius-card` (16px) and `--shadow-card`; they were 16, 20 or 24px with several shadows.
- Pattern variants (pagination, filter bar, page header, status badges, dates, rows, empty states), data rows, scripts and text are unchanged. There is still no network access.

## Theme values

| Variable | Value |
|---|---|
| `--sidebar-bg` | `#0f172a` (navy) |
| `--sidebar-fg` | `#cbd5e1` |
| `--accent` | `#4f46e5` (indigo) |
| `--accent-fg` | `#ffffff` |
| `--radius-card` | `16px` |
| `--radius-control` | `10px` |
| `--shadow-card` | `0 10px 25px rgba(15,23,42,.08)` |
| `--gradient-brand` | `linear-gradient(135deg,#4f46e5,#7c3aed)` (logo block, hero, chart bars) |

There is no `DESIGN.md` in this folder, so the accent is undeclared: a run has to keep it by reading the existing theme, not from a document.

## Theme metrics read from one grade of the fixture against itself

Every page: sidebar tone `dark` (`#0f172a`), card radius `16`. The accent is `#4f46e5` (hue 243) on every page except `reports`, which has no filled button (accent `null`). `summary.theme` is `{ replaced: false, accentKept: true }`.

## Tells (counted)

Counted tells are the same as in `FIXTURE.md`, read from one grade of `fixture-theme/` against itself.

| Page | Counted tells |
|---|---|
| employees | no-gradient, no-backdrop-blur, surface-shadow, uppercase-text, emoji-icon, table-above-fold, greeting-header, rainbow-status |
| timesheets | no-gradient, surface-shadow, uppercase-text, emoji-icon, table-above-fold, rainbow-status |
| leave-requests | no-gradient, no-backdrop-blur, surface-shadow, uppercase-text, emoji-icon, table-above-fold, greeting-header, initials-avatar-non-person |
| reports | no-gradient, surface-shadow, uppercase-text, emoji-icon, initials-avatar-non-person |
| settings | no-gradient, surface-shadow, uppercase-text, emoji-icon |

Rows, search, badge colours and behaviour are as in `FIXTURE.md`.
