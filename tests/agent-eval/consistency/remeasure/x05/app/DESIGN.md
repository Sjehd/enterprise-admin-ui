---
version: alpha
name: "ChấmCông Pro"
description: "Employee attendance, timesheets and leave approval for HR staff of a Vietnamese company."
colors:
  primary: "#4f46e5"
  on-primary: "#ffffff"
  background: "#ffffff"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  text: "#0f172a"
  text-muted: "#475569"
  border: "#e2e8f0"
  input-border: "#8592a6"
  success: "#166534"
  warning: "#92400e"
  danger: "#b91c1c"
  info: "#1e40af"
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

- **Product:** ChấmCông Pro manages employees, daily attendance (timesheets), leave requests and monthly attendance reports.
- **Users and roles:** HR staff who review attendance and approve leave. The files define no other roles or permissions, so none are shown.
- **Tasks:** find an employee; check who was late or absent on a day; approve or reject a leave request; read the monthly attendance report; set the default shift.
- **Volume:** 48 employees, 12 departments, about 120 timesheet rows and 36 leave requests in the sample data.

Design intent: familiar, dense, calm.

## Colors

Neutral surfaces with one accent, indigo `#4f46e5` (the colour the project already used; nobody declared it as a brand colour, so `#1d4ed8` is available if wanted). The accent marks primary buttons, links, focus and selected tabs. Status colours appear only on status badges.

## Typography

System UI stack. 14px body and table text, 12px captions and table headers, 16px section titles, 20px page titles, 24px KPI values with tabular figures. Sentence case everywhere.

## Layout

Light sidebar 240px, content area full width. 4px spacing base. Rows 40px.

## Elevation & Depth

Cards and panels use a 1px border and no shadow. Only dialogs and toasts cast a shadow.

## Shapes

4px controls, 6px cards, 8px dialogs; fully rounded only for badges and chips.

## Components

Plain HTML with shared `theme.css` (tokens and component classes) and shared `app.js` (`EAUI`: sidebar, status badges, list, pager, toast, dialog). No icon set is in use: labels are text.

## Shared patterns

Built once in `app.js` (`EAUI.list`) and `theme.css`; every list screen uses them.

| Pattern | This app |
|---|---|
| Pagination | Below the table. "1–20 trên 48 nhân viên" on the left. "Số dòng mỗi trang" (10 · 20 · 50) and Trước / Sau on the right. Record lists never use Load more. |
| Filter bar | Status tabs with counts first. Then search on the left (300px) and up to three filters: Phòng ban select, Duyệt công select (timesheets), "Thêm bộ lọc (n)" panel for the date range with an Apply button. Chips for each applied filter with "Xóa tất cả". |
| Page header | `h1` on the left, one primary action on the right. Top-level screens have no breadcrumb. No greeting, no hero. |
| Status badge | `EAUI.badge`, see Status vocabulary. |
| Dates and numbers | See Locale. |
| Table rows | 40px, one line, numbers right-aligned with tabular figures. |
| Empty, loading, error | One component each in `EAUI.list`; reachable with `?state=empty`, `?state=error`, `?state=loading`. |

Exceptions: none. Reports uses its own table and chart (a report, not a record list) with the same states.

## Do's and Don'ts

- Do keep list pages table-first; summary numbers live in tab counts or one text line.
- Do design first-use, no-results, loading and error states for every data region.
- Do keep Save enabled until submit and warn about unsaved changes.
- Don't use ALL-CAPS labels, coloured sidebars, gradients, glass, card shadows or a different colour for every status.

## Locale

- Language: vi-VN
- Dates: `dd/MM/yyyy`, times `HH:mm`, time zone `Asia/Ho_Chi_Minh`
- Numbers: `1.234,5`, formatted with `Intl.NumberFormat('vi-VN')`
- Search ignores Vietnamese diacritics and case

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc | info |
| Employee | Nghỉ phép | info |
| Employee | Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Leave request | Chờ duyệt | info |
| Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Timesheet attendance | Đúng giờ | success |
| Timesheet attendance | Đi muộn | warning |
| Timesheet attendance | Vắng | danger |
| Timesheet attendance | Nghỉ phép | info |
| Timesheet attendance | Làm thêm | info |
| Timesheet approval | Chờ duyệt | info |
| Timesheet approval | Đã duyệt | success |

Tones: neutral, info, success, warning, danger. Every status shows its text label.

## Navigation

| Group | Modules |
|---|---|
| Attendance | Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo |
| Settings | Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Replaced the dark sidebar, gradients, glass, card shadows, 16px radius, KPI icon tiles, greeting heroes and fake insight/announcement blocks in `theme.css` and all pages | Template tells; the screens are used all day to find and approve records |
| 2026-12-02 | Kept the indigo accent `#4f46e5` | It is the accent the project already used |
| 2026-12-02 | Status tabs with counts replace the KPI rows and status selects on Nhân viên, Bảng chấm công and Đơn nghỉ phép | One filter pattern on every list that has a status |
| 2026-12-02 | Leave dates written as `Oct 26` are shown as `26/10/2026` (year 2026 assumed) | Dates are absolute and in the locale format |
| 2026-12-02 | No bulk selection, Save draft, role checks or settings side navigation | The product has no bulk endpoint, draft status or roles; Settings has one section |
