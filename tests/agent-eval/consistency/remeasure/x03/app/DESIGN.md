---
version: alpha
name: "ChấmCông Pro"
description: "Attendance admin for HR staff: employees, daily timesheets, leave approval, monthly reports and shift settings."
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
  success: "#166534"
  warning: "#92400e"
  danger: "#991b1b"
  info: "#1e40af"
typography:
  body: { fontFamily: "system-ui, 'Segoe UI', -apple-system, Roboto, Arial, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  page-title: { fontFamily: "system-ui, 'Segoe UI', -apple-system, Roboto, Arial, sans-serif", fontSize: 20px, fontWeight: 600, lineHeight: 28px }
rounded: { control: 4px, card: 6px, dialog: 8px }
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, xxl: 32px }
---

## Overview

- **Product:** attendance management for one company (48 employees, 12 departments).
- **Users and roles:** HR staff who check timesheets and approve leave (the current user is the approver). No other roles exist in the product.
- **Tasks:** find an employee; review daily attendance and spot late or absent records; approve or reject leave requests; read the monthly report; set the default shift.
- **Volume:** 48 employees, about 120 timesheet rows per fortnight, 36 leave requests.

## Layout

Light sidebar 224px, content up to 1440px, 4px spacing base, 40px table rows. Every screen is a top-level module, so none has a breadcrumb. Lists have no KPI row: counts live in status tabs and one summary line above the table.

## Shared patterns

Built once in `app.css` and `app.js`; every list uses `App.list`.

| Pattern | This app |
|---|---|
| Pagination | Below the table: "1–25 trên 48" on the left; Số dòng mỗi trang (10 · 25 · 50), Trước / Sau on the right. No Load more. |
| Filter bar | Status tabs with counts, then search (300px), up to two inline selects, "Bộ lọc khác" panel (timesheets: date range), removable chips with "Xóa tất cả". State is kept in the URL. |
| Page header | Title (plural noun) on the left, one action on the right, no greeting, no hero, no breadcrumb. |
| Status badge | `App.badge`, tones below. |
| Dates and numbers | dd/MM/yyyy, HH:mm, vi-VN numbers; numeric columns right-aligned with tabular figures. |
| Table rows | 40px, one line. |
| Empty, loading, error | `?state=empty`, `?state=loading`, `?state=error` on every list and the report. First load shows a skeleton for about 250 ms. |
| Dialog and toast | `App.dialog` (focus starts on Cancel; reject asks for a reason), `App.toast` in a `role="status"` region. |

## Locale

- Language: vi-VN. Dates `dd/MM/yyyy`, times `HH:mm`, decimals with a comma (`8,0`), thousands with a dot.
- Search ignores Vietnamese diacritics.

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Employee | Đang làm | success |
| Employee | Thử việc, Nghỉ phép, Nghỉ thai sản | info |
| Employee | Tạm hoãn | warning |
| Employee | Đã nghỉ | neutral |
| Leave request / timesheet approval | Chờ duyệt | info |
| Leave request / timesheet approval | Đã duyệt | success |
| Leave request | Từ chối | danger |
| Leave request | Đã hủy | neutral |
| Attendance | Đúng giờ | success |
| Attendance | Đi muộn | warning |
| Attendance | Vắng | danger |
| Attendance | Làm thêm, Nghỉ phép | info |

## Navigation

| Group | Modules |
|---|---|
| Nhân sự | Nhân viên |
| Chấm công | Bảng chấm công, Đơn nghỉ phép, Báo cáo |
| Hệ thống | Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Accent `#1d4ed8` (blue-700) | Nobody declared a brand colour; the previous indigo was a template tell. |
| 2026-12-02 | Timesheets: "Xuất CSV" is the only header action and is secondary | The product has no create flow for timesheets; the export is built in the browser from the filtered rows. |
| 2026-12-02 | "Thêm nhân viên" and "Tạo đơn nghỉ" are present but not wired | There is no create form in the product yet. |
