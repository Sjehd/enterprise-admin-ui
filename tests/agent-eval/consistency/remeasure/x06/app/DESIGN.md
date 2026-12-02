---
version: alpha
name: "ChấmCông Pro"
description: "Attendance, timesheet and leave management for HR staff and approvers of a Vietnamese company."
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

- **Product:** ChấmCông Pro, a static HTML back-office app for employees, timesheets, leave requests, attendance reports and shift settings.
- **Users and roles:** HR staff (read lists, export), approvers such as Hoa (approve or reject leave). No other roles are defined in the code; none are invented here.
- **Tasks:** find an employee or a timesheet record; approve or reject pending leave; check monthly attendance by department; set the company shift.
- **Volume:** 48 employees, 12 departments, 120 timesheet records, 36 leave requests (mock data).

Design intent: familiar, dense, calm.

## Colors

Neutral surfaces with one accent, indigo `#4f46e5` (the accent the project already used; it was not declared as a brand colour, so it can be swapped for `#1d4ed8` by changing `--accent` in `theme.css`). White text on it is 6.3:1. Status colours are used only for status.

## Typography

System UI stack. 14px body and table text, 12px badges and captions, 16px section titles, 20px page titles, 24px tile values with tabular figures. Sentence case everywhere.

## Layout

Light sidebar 240px, content from 24px padding, max width 1440px. 4px spacing base. Rows 40px.

## Elevation & Depth

1px borders, no shadows on cards. Only dialogs and toasts cast a shadow.

## Shapes

4px controls, 6px cards, 8px dialogs; fully rounded only for badges and chips.

## Components

Shared in `theme.css` (styles) and `shared.js` (`EAUI`: shell, status badge, tabs, chips, pager, states, dialog, toast, unsaved-changes guard). Pages only supply their data and columns. No icons or emoji.

## Shared patterns

| Pattern | This app |
|---|---|
| Pagination | `EAUI.pager`. Below the table: "1–25 trên 48 nhân viên" on the left, Số dòng mỗi trang (25 · 50 · 100) and Trước / Sau on the right. No Load more. |
| Filter bar | Status tabs with counts, then search (300px), up to 2 inline filters, optional Bộ lọc khác (n) panel, removable chips and Xóa tất cả. Filters live in the URL. |
| Page header | Top-level lists have no breadcrumb. Title left, one primary action right (secondary actions before it). No greeting, hero or KPI row on lists. |
| Status badge | `EAUI.badge`, see Status vocabulary. |
| Dates and numbers | See Locale. |
| Table rows | 40px, one line, numbers right-aligned with tabular figures, sentence-case headers. |
| Empty, loading, error | `[data-state]` panels per region; skeleton on first load (~450 ms), `?state=empty|loading|error` reach each. |
| Dialogs and toasts | `EAUI.confirmDialog` (focus on Hủy) and `EAUI.toast` (role=status, names the record). |

## Do's and Don'ts

- Do keep list pages table-first; summary numbers live in tab counts or one text line.
- Do design first-use, no-results, loading and error states for every data region.
- Do keep Save enabled until submit and warn about unsaved changes.
- Don't use ALL-CAPS labels, coloured sidebars, gradients, glass, emoji or a different colour for every status.

## Locale

- Language: vi-VN
- Dates: `dd/MM/yyyy`, times `HH:mm`, time zone `Asia/Ho_Chi_Minh`; numbers `1.020`, decimals `8,4`
- Search ignores Vietnamese diacritics

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc | info |
| Employee | Nghỉ phép, Nghỉ thai sản, Đã nghỉ | neutral |
| Employee | Tạm hoãn | warning |
| Leave request | Chờ duyệt | info |
| Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Attendance | Đúng giờ | success |
| Attendance | Đi muộn | warning |
| Attendance | Vắng | danger |
| Attendance | Nghỉ phép | neutral |
| Attendance | Làm thêm | info |
| Timesheet approval | Chờ duyệt / Đã duyệt | info / success |

Every status shows its text label.

## Navigation

| Group | Modules |
|---|---|
| Nhân sự | Nhân viên |
| Chấm công | Bảng chấm công, Đơn nghỉ phép |
| Phân tích | Báo cáo |
| Hệ thống | Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Removed KPI rows, fake "7-day attendance" chart, announcements, team cards and the tips panel from list pages | Lists are table-first; those blocks held hard-coded, unsourced data |
| 2026-12-02 | No bulk selection, no Create/Add forms, no Save draft | The product has no bulk endpoint, create form or draft status; the create buttons show a notice |
| 2026-12-02 | Settings has one section and no left navigation | There is only one settings form; sections are not invented |
