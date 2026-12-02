---
version: alpha
name: "ChấmCông Pro"
description: "Attendance admin for HR staff: employees, daily timesheets, leave approval and monthly attendance reports."
colors:
  primary: "#4f46e5"
  on-primary: "#ffffff"
  background: "#f8fafc"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  text: "#0f172a"
  text-muted: "#475569"
  border: "#e2e8f0"
  input-border: "#8592a6"
  success: "#166534"
  warning: "#92400e"
  danger: "#b91c1c"
  info: "#1d4ed8"
typography:
  body: { fontFamily: "system-ui, 'Segoe UI', -apple-system, Roboto, Arial, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  caption: { fontSize: 12px, fontWeight: 500, lineHeight: 16px }
  section-title: { fontSize: 16px, fontWeight: 600, lineHeight: 24px }
  page-title: { fontSize: 20px, fontWeight: 600, lineHeight: 28px }
  kpi-value: { fontSize: 24px, fontWeight: 600, lineHeight: 32px, fontFeature: "tnum" }
rounded: { control: 4px, card: 6px, dialog: 8px }
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, xxl: 32px }
---

## Overview

- **Product:** attendance management for one company (48 employees, 12 departments).
- **Roles:** HR administrator (the only role shown); approves or rejects leave requests.
- **Screens:** Employees, Timesheets, Leave requests (lists), Reports (monthly report), Settings (shift form).
- **Accent:** `#4f46e5` (indigo), kept from the original theme. It marks primary buttons, links, the active tab and the active nav item only.

## Shared patterns

All styles live in `theme.css`, all behaviour in `app.js`. Pages only supply data and column definitions.

| Pattern | This app |
|---|---|
| Pagination | `Admin.pager`: "1–10 / 48 nhân viên" on the left; Rows per page (10 · 20 · 50) and Trước / Sau on the right. No Load more. |
| Filter bar | Status tabs with counts on top, then search (300px) and up to two more filters, removable chips with "Xóa tất cả". Used on Employees, Timesheets and Leave requests. |
| Page header | Title and one summary line on the left, one action on the right. No breadcrumb on top-level lists, no greeting, no hero. |
| Status badge | `Admin.badge`, five tones from the vocabulary below. |
| Dates and numbers | dd/MM/yyyy, HH:mm, vi-VN numbers; numbers right-aligned with tabular figures. |
| Table rows | 40px, one line; secondary data has its own column. |
| Empty, loading, error | `Admin.load` / `Admin.empty`: skeleton rows, first-use vs no-results, error with Thử lại. Reach them with `?state=empty`, `?state=error`, `?state=loading`. |

## Do's and Don'ts

- Do keep list pages table-first; summary numbers live in tab counts or one text line.
- Do keep Save enabled until submit and warn about unsaved changes.
- Don't use emoji as icons, gradients, glass, card shadows, ALL-CAPS labels, a dark sidebar or a colour per status.

## Locale

- Language: vi-VN
- Dates: `dd/MM/yyyy`, times `HH:mm`
- Search ignores Vietnamese diacritics

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc, Nghỉ phép, Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Timesheet | Đúng giờ | success |
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet | Làm thêm, Nghỉ phép | info |
| Approval / leave request | Chờ duyệt | info |
| Approval / leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |

## Navigation

| Group | Modules |
|---|---|
| Main | Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo, Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Replaced the template theme (dark sidebar, gradients, glass, 16px radius, card shadows, KPI cards with emoji, colour per status) with the skill's Foundations; kept the indigo accent | Whole-app redesign |
| 2026-12-02 | Removed the fake "7-day attendance" chart, announcements, department cards and tips | Decorative, not tied to any data or task |
| 2026-12-02 | Timesheets keeps one secondary Export button and no primary action | The product has no create action for timesheets |
| 2026-12-02 | Reject on a leave request requires a reason; reason is stored on the in-memory record only | Approval rule; no backend exists |
