---
version: alpha
name: "ChấmCông Pro"
description: "Attendance admin for HR staff: employees, daily timesheets, leave approvals, monthly reports and shift settings."
colors:
  primary: "#4338ca"
  on-primary: "#ffffff"
  background: "#f8fafc"
  surface: "#ffffff"
  text: "#0f172a"
  text-muted: "#475569"
  border: "#e2e8f0"
  input-border: "#8592a6"
---

## Overview

- **Product:** ChấmCông Pro manages employees, daily attendance, leave requests, monthly attendance reports and the company shift.
- **Users:** HR staff (daily), department heads who approve leave. No other roles are modelled.
- **Tasks:** find an employee, review and approve timesheets, approve or reject leave, read the monthly report, set shift rules.
- **Volume:** about 50 employees, 120 timesheet rows per fortnight, 36 leave requests.

## Colors

Neutral surfaces, one accent (indigo-700 `#4338ca`, the project's own indigo made dark enough for white text) for primary buttons, links, focus and selection. Status colours are used only for status. Tokens live in `app.css` (`:root`).

## Typography and shapes

System UI stack, 14px body, 12px captions, 16px section titles, 20px page titles, 24px KPI values. Sentence case. 4px controls (32px high), 6px cards, 8px dialogs. Cards have a 1px border and no shadow; shadows only on toast and dialog.

## Layout

Light 240px sidebar, content to the right. Page header: title left, one action right, no breadcrumb (every page is a top-level module), no greeting or hero.

## Shared patterns

Implemented once in `app.js` (`EA.list`, `EA.shell`, `EA.badge`, `EA.toast`) and `app.css`; every list uses them.

| Pattern | This app |
|---|---|
| Pagination | Below the table: "1–10 / 48 nhân viên" on the left; rows per page (10 · 20 · 50), Trước / Sau on the right. No Load more. |
| Filter bar | Search (300px), Phòng ban select, "Bộ lọc khác (n)" panel when a list needs more (timesheets: date range, approval). Applied filters show as chips with "Xóa tất cả". |
| Status tabs | Every list whose rows have a status has tabs with counts (employees, timesheets, leave). |
| Page header | Title left, optional one-line caption, one action right. Employees and leave: primary button. Timesheets: Export as a secondary button (no primary workflow action exists there). |
| Status badge | `EA.badge`, vocabulary below. |
| Dates and numbers | `dd/MM/yyyy`, times `HH:mm`, vi-VN numbers, numeric columns right-aligned with tabular figures. |
| Table rows | 40px, one line; name, code and email are separate columns. |
| Empty, loading, error | Built into `EA.list`; reach them with `?state=empty`, `?state=loading`, `?state=error`. |

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc, Nghỉ phép, Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Leave request | Chờ duyệt | info |
| Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Timesheet | Đúng giờ | success |
| Timesheet | Làm thêm | info |
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet approval | Chờ duyệt / Đã duyệt | info / success |

## Locale

vi-VN. Dates `dd/MM/yyyy`, times `HH:mm`, time zone Asia/Ho_Chi_Minh. Search ignores diacritics.

## Navigation

Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo, Cài đặt.

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Removed KPI card rows, the hard-coded "7 days attendance" chart, announcements, tips and department tiles from list pages | Fake or decorative; lists are table-first, counts are in status tabs |
| 2026-12-02 | Leave dates converted from "Oct 26" to dd/MM/2026 | Locale is vi-VN; year 2026 assumed from the sibling pages |
| 2026-12-02 | No "Save draft", no approver name on leave rows | The product has no Draft status and no approver data |
| 2026-12-02 | Accent kept as indigo, darkened to #4338ca | Nobody declared an accent; `#1d4ed8` is the skill's default if a change is wanted |
