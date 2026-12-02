---
version: alpha
name: "ChấmCông Pro"
description: "Attendance and leave management for HR staff of a mid-size company (48 employees, 12 departments)."
colors:
  primary: "#1d4ed8"
  on-primary: "#ffffff"
  background: "#ffffff"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  text: "#0f172a"
  text-muted: "#475569"
  border: "#e2e8f0"
  input-border: "#8592a6"
  success: "#15803d"
  warning: "#b45309"
  danger: "#b91c1c"
  info: "#1d4ed8"
typography:
  body: { fontFamily: "system-ui, 'Segoe UI', -apple-system, Roboto, Arial, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  caption: { fontSize: 12px, fontWeight: 500, lineHeight: 16px }
  section-title: { fontSize: 16px, fontWeight: 600, lineHeight: 24px }
  page-title: { fontSize: 20px, fontWeight: 600, lineHeight: 28px }
  kpi-value: { fontSize: 24px, fontWeight: 600, lineHeight: 32px, fontFeature: "tnum" }
rounded:
  control: 4px
  card: 6px
  dialog: 8px
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, xxl: 32px }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.control}", height: 32px }
  input: { backgroundColor: "{colors.surface}", textColor: "{colors.text}", rounded: "{rounded.control}", height: 32px }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.card}", padding: 16px }
  table-row: { height: 40px }
---

## Overview

- **Product:** ChấmCông Pro manages employees, daily timesheets, leave requests and monthly attendance reports.
- **Users and roles:** HR staff (the signed-in user, Hoa) review timesheets and approve or reject leave requests. No other roles are defined in the code, so none are modelled.
- **Tasks:** find an employee; check attendance for a day or range; approve or reject pending leave; read the monthly attendance report; set the default shift.
- **Volume:** 48 employees, 120 timesheet rows (two weeks of November 2026), 36 leave requests.

Design intent: familiar, dense, calm.

## Colors

Neutral surfaces with one accent, `#1d4ed8`, for primary buttons, links, focus and selection. The app's earlier indigo/violet gradient accent was a template default nobody declared and was replaced by this accent. Status colours are used only for status.

## Typography

System UI stack. 14px body and table text, 12px captions and badges, 16px section titles, 20px page titles, 24px KPI values with tabular figures. Sentence case everywhere.

## Layout

Light sidebar 240px, no top bar, content max width 1440px. 4px spacing base. Table rows are 40px and one line.

## Elevation & Depth

Cards and panels have a 1px border and no shadow. Only dialogs and toasts cast a shadow. No gradients, glass or blur.

## Shapes

4px controls, 6px cards, 8px dialogs; fully rounded only for status badges and filter chips.

## Components

Plain HTML with `shared.css` (tokens, shell, table, badge, form, dialog) and `shared.js` (sidebar, pager, list states, status badges, tabs, chips, toast). Icons are inline 16px lucide-style SVG, used only in the sidebar.

## Shared patterns

Every list is built by `EAUI.makeList` in `shared.js`.

| Pattern | This app |
|---|---|
| Pagination | Below the table. "1–25 trên 48" on the left; Rows per page (25 · 50 · 100), Trước / Sau on the right. No Load more. |
| Filter bar | Status tabs with counts, then search (300px) and up to two inline filters, applied filters as removable chips with "Xóa tất cả". The timesheet list keeps date range and approval in a "Thêm bộ lọc" panel. |
| Page header | Title left, one primary action right; no breadcrumb on top-level modules, no greeting, no hero. |
| Status badge | `EAUI.badge(status)`, see Status vocabulary. |
| Dates and numbers | dd/MM/yyyy, tabular figures, numbers right-aligned. |
| Table rows | 40px, one line; secondary data (email, reason) is its own column. |
| Empty, loading, error | First use, no results, skeleton and error with "Thử lại", reachable by `?state=empty`, `?state=error`, `?state=loading`. |

## Do's and Don'ts

- Do keep list pages table-first; summary numbers live in tab counts and one text line.
- Do design every state of every data region.
- Do keep Save enabled until submit and warn about unsaved changes.
- Don't use ALL-CAPS labels, a coloured sidebar, gradients, emoji icons or a different colour per status.

## Locale

- Language: vi-VN
- Dates `dd/MM/yyyy`, times `HH:mm`, decimals with a comma (`8,5`), thousands with a dot
- Search ignores Vietnamese diacritics

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc | info |
| Employee | Nghỉ phép | info |
| Employee | Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Timesheet | Đúng giờ | success |
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet | Nghỉ phép | info |
| Timesheet | Làm thêm | info |
| Timesheet approval / Leave request | Chờ duyệt | info |
| Timesheet approval / Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |

## Navigation

| Group | Modules |
|---|---|
| Main | Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo, Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Removed KPI card rows, "7 days attendance" bars, announcements, department cards and the "approval tip" panel from list pages | Lists are table-first; counts moved to status tabs and a summary line; the removed widgets held static or invented data |
| 2026-12-02 | Leave reject asks for a reason in a dialog | Reject requires a reason |
| 2026-12-02 | Leave dates in the data had no year ("Oct 26"); shown as dd/MM/yyyy with Oct–Dec = 2026, Jan–Jun = 2027 | Assumption, confirm with real data |
