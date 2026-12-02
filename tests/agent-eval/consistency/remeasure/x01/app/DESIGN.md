---
version: alpha
name: "ChấmCông Pro"
description: "Employee attendance management: staff directory, daily timesheets, leave approval, monthly reports and shift settings for HR staff."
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
rounded:
  control: 4px
  card: 6px
  dialog: 8px
---

## Overview

- **Product:** ChấmCông Pro, internal attendance management for one company (48 employees, 12 departments).
- **Users and roles:** HR staff who maintain the directory, check timesheets and approve leave (the person using the app is the approver). No other roles exist in the product.
- **Tasks:** find an employee; review and approve daily timesheets; approve or reject leave requests; read the monthly attendance report; set the default shift.
- **Volume:** about 50 employees, ~10 timesheet rows a day, ~40 leave requests a quarter.

Design intent: familiar, dense, calm. Static HTML pages; shared styles in `assets/app.css`, shared behaviour in `assets/app.js`.

## Colors

Neutral surfaces with one accent, `#1d4ed8` (blue-700), for primary buttons, links, focus and selection. The accent was not declared by the product: it replaces the indigo of the earlier theme. Change it in `assets/app.css` (`--primary`, `--ring`) and here together. Status colours are used only for status.

## Typography

System UI stack. 14px body and table text, 12px badges and captions, 16px section titles, 20px page titles, 24px report figures with tabular numbers. Sentence case everywhere.

## Layout

Light sidebar 240px (56px rail under 1024px), no top bar, 24px page padding. 4px spacing base. Table rows 40px.

## Elevation & Depth

1px borders and no shadow on cards. Only dialogs and toasts cast a shadow.

## Shapes

4px controls, 6px cards, 8px dialogs; fully rounded only for badges and chips.

## Components

Plain HTML and CSS, no library. Icons: lucide paths inlined in `assets/app.js`, 16px.

## Shared patterns

All three record lists (Employees, Timesheets, Leave requests) are built by one component, `EAUI.createList` in `assets/app.js`, so they cannot drift.

| Pattern | This app |
|---|---|
| Pagination | Below the table. "1–10 trên 48" on the left; Rows per page (10 · 20 · 50), "Trang n/N", Trước / Sau on the right. Never Load more. The set is 10 · 20 · 50 instead of 25 · 50 · 100 because the largest list has 120 rows. The Reports table has 12 department rows and is not paged. |
| Filter bar | Status tabs with counts on top (every list has a status). Below: search 300px with magnifier, then Phòng ban or Loại nghỉ as an inline select, then "Bộ lọc khác (n)" with an Apply panel when a list has more (Timesheets: date range). Applied filters show as removable chips ending in "Xóa tất cả". Department is the same inline select on Employees and Timesheets. |
| Page header | No breadcrumb on top-level lists (all five pages are top level). Title on the left, one primary action on the right (Employees: Thêm nhân viên; Leave: Tạo đơn nghỉ). Timesheets has only a secondary Xuất CSV: the product has no action that creates a timesheet row. |
| Status badge | `EAUI.badge`; vocabulary below. |
| Dates and numbers | Dates `dd/MM/yyyy`; numbers with `Intl.NumberFormat('vi-VN')`; numeric columns right-aligned with tabular figures. |
| Table rows | 40px, one line. Secondary data (email, reason) has its own column; reasons truncate with the full text in `title`. |
| Empty, loading, error | Same component on every list and on Reports. `?state=empty`, `?state=error`, `?state=loading`; no parameter shows a skeleton for about 450 ms. Retry reloads. |
| Default order | Newest first: employees by join date, timesheets by date, leave by start date. |

## Do's and Don'ts

- Do keep list pages table-first; summary figures live in tab counts or one text line above the table.
- Do design first-use, no-results, loading and error states for every data region.
- Do keep Save enabled until submit and warn about unsaved changes.
- Don't use ALL-CAPS labels, coloured sidebars, gradients, emoji icons or a different colour per status.

## Locale

- Language: vi-VN
- Dates: `dd/MM/yyyy`, times `HH:mm`, time zone `Asia/Ho_Chi_Minh`
- Decimals use a comma ("8,5 giờ"), thousands a dot
- Search ignores Vietnamese diacritics

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc | info |
| Employee | Nghỉ phép, Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Leave request | Chờ duyệt | info |
| Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Timesheet | Đúng giờ | success |
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet | Nghỉ phép, Làm thêm | info |
| Timesheet approval | Chờ duyệt / Đã duyệt | info / success |

Tones: neutral, info, success, warning, danger. Every status shows its text label. Same status text, same tone on every screen.

## Navigation

| Group | Modules |
|---|---|
| (single list) | Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo, Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Removed the greeting hero, KPI cards, "Chuyên cần 7 ngày" bars, announcements, team cards and the tips panel from the lists | Not tied to the task; the bars were fixed decoration, not data |
| 2026-12-02 | Rejecting a leave request asks for a reason | Skill rule for Reject; the reason is kept on the request in memory only |
| 2026-12-02 | No bulk selection, no Save draft, no approver history | The product has no bulk action, draft status or approver field |
| 2026-12-02 | Settings has no left navigation | The page holds a single section (shift) |
