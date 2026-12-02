---
version: alpha
name: "ChấmCông Pro"
description: "Attendance admin: employees, timesheets, leave approvals and monthly reports for HR."
colors:
  primary: "#1d4ed8"
  on-primary: "#ffffff"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  text: "#0f172a"
  text-muted: "#475569"
  border: "#e2e8f0"
  input-border: "#8592a6"
rounded:
  control: 4px
  card: 6px
  dialog: 8px
---

## Overview
- **Product:** attendance management for a 48-person company in 12 departments.
- **Users:** HR admin (Hoa). Tasks: find employees, review timesheets, approve or reject leave, read the monthly report, set shift rules.
- Design intent: familiar, dense, calm. Light neutral sidebar, one blue accent, flat bordered cards, 40px single-line rows, sentence case, no KPI cards on list pages.

## Locale
vi-VN; dates dd/MM/yyyy, times HH:mm; numbers with Intl vi-VN; search ignores diacritics.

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
| Timesheet | Đi muộn | warning |
| Timesheet | Vắng | danger |
| Timesheet | Nghỉ phép, Làm thêm | info |
| Timesheet approval | Chờ duyệt / Đã duyệt | info / success |

## Navigation
Quản lý: Nhân viên, Bảng chấm công, Đơn nghỉ phép, Báo cáo. Hệ thống: Cài đặt.
