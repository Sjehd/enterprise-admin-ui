---
version: alpha
name: "ChấmCông Pro"
description: "Attendance admin for HR staff: employees, daily timesheets, leave approval, monthly reports and shift settings."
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
  success: "#15803d"
  warning: "#92400e"
  danger: "#b91c1c"
  info: "#1d4ed8"
typography:
  body: { fontFamily: "system-ui, 'Segoe UI', Roboto, Arial, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  caption: { fontSize: 12px, fontWeight: 500, lineHeight: 16px }
  section-title: { fontSize: 16px, fontWeight: 600, lineHeight: 24px }
  page-title: { fontSize: 20px, fontWeight: 600, lineHeight: 28px }
  kpi-value: { fontSize: 24px, fontWeight: 600, lineHeight: 32px, fontFeature: "tnum" }
rounded: { control: 4px, card: 6px, dialog: 8px }
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, xxl: 32px }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.control}", height: 32px }
  input: { backgroundColor: "{colors.surface}", rounded: "{rounded.control}", height: 32px }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.card}", padding: 16px }
  table-row: { height: 40px }
---

## Overview

- **Product:** ChấmCông Pro, attendance management for one company (about 48 employees, 12 departments).
- **Users and roles:** HR staff and department managers (the account is called Hoa). Only one role exists in the code, so no role switching is designed.
- **Tasks:** find an employee; review daily check-in/out records; approve or reject leave requests; read the monthly department report; set the company shift.
- **Volume:** 48 employees, about 120 timesheet rows a fortnight, 36 leave requests.

Design intent: familiar, dense, calm.

## Colors

Neutral surfaces with one accent, indigo `#4f46e5` (the accent the code already used; nobody declared it as brand, `#1d4ed8` is the alternative). It marks primary buttons, links, focus, selection and the active nav item. Status colours are used only for status.

## Typography

System UI stack. 14px body and table text, 12px captions and badges, 16px section titles, 20px page titles, 24px KPI values with tabular figures. Sentence case everywhere, no tracked caps.

## Layout

Light sidebar 240px, content on a slate-50 page, cards white with a 1px border. Spacing on a 4px base.

## Elevation & Depth

No shadows on cards, no gradients, no glass. Only dialogs and toasts cast a shadow.

## Shapes

4px controls, 6px cards, 8px dialogs; fully rounded only for badges and chips.

## Components

Plain CSS in `theme.css`, shared behaviour in `app.js` (shell, pager, tabs, chips, states, toast). Icons: one inline stroke set, 16px, no emoji.

## Shared patterns

| Pattern | This app |
|---|---|
| Pagination | `App.region` in app.js on every list. "1–20 trên 48" on the left; Số dòng mỗi trang (10 · 20 · 50) and Trước / Sau on the right. No Load more. |
| Filter bar | Search on the left (280px), filters beside it, status as tabs with counts above, applied filters as chips with Xóa tất cả. Timesheets keeps date range and department in a "Bộ lọc khác" panel. |
| Page header | No breadcrumb (all pages are top-level modules). Title left, one action right, one text line of summary under the title. No greeting, no hero, no KPI row on lists. |
| Status badge | `App.badge`, tones below. |
| Dates and numbers | dd/MM/yyyy, HH:mm, decimal comma, numbers right-aligned with tabular figures. |
| Table rows | 40px, one line; name, code and email in separate columns. |
| Empty, loading, error | `App.region`, reachable with `?state=empty`, `?state=error`, `?state=loading`. |

## Do's and Don'ts

- Do keep list pages table-first; summary numbers live in tab counts or one text line.
- Do design first-use, no-results, loading and error states for every data region.
- Don't use ALL-CAPS labels, a dark sidebar, gradients, glass, card shadows or a colour per status.

## Locale

- Language: vi-VN
- Dates: `dd/MM/yyyy`, times `HH:mm`, time zone `Asia/Ho_Chi_Minh`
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
| Leave request | Chờ duyệt | info |
| Leave request | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Timesheet | Đúng giờ | success |
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet | Nghỉ phép | info |
| Timesheet | Làm thêm | neutral |
| Timesheet approval | Chờ duyệt | info |
| Timesheet approval | Đã duyệt | success |

## Navigation

| Group | Modules |
|---|---|
| Main | Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo, Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Replaced the template theme in theme.css: dark sidebar, indigo gradient, 16px radius and card shadows, glass panels, tracked-caps headers, one colour per status, emoji icons | Skill Foundations for a whole-app redesign |
| 2026-12-02 | Removed greeting heroes, KPI rows, the placeholder "7-day attendance" chart, notices and tip cards from list pages | They were static decoration, not data; lists are table-first |
| 2026-12-02 | Rejecting a leave request requires a reason, recorded on the request | Approval rules |
| 2026-12-02 | No Save draft, no left settings nav | No draft status in the product; Settings has one section |
