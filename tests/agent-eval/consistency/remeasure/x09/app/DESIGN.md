---
version: alpha
name: "ChấmCông Pro"
description: "Quản lý nhân viên, chấm công, đơn nghỉ phép và báo cáo chuyên cần cho bộ phận nhân sự."
colors:
  primary: "#1d4ed8"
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
  info: "#1e40af"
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
  input: { backgroundColor: "{colors.surface}", textColor: "{colors.text}", rounded: "{rounded.control}", height: 32px }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.card}", padding: 16px }
  table-row: { height: 40px }
---

## Overview

- **Product:** ChấmCông Pro, quản lý nhân viên, bảng chấm công, đơn nghỉ phép và báo cáo chuyên cần.
- **Users and roles:** quản lý nhân sự (Hoa), người duyệt đơn nghỉ phép. Các vai trò khác chưa được định nghĩa trong sản phẩm.
- **Tasks:** tìm nhân viên, rà soát chấm công, duyệt hoặc từ chối đơn nghỉ, xem báo cáo tháng, chỉnh ca làm việc.
- **Volume:** 48 nhân viên, 12 phòng ban, 120 bản ghi chấm công và 36 đơn nghỉ trong dữ liệu mẫu.

## Colors

Nền trung tính, một màu nhấn (`primary`, blue-700) cho nút chính, liên kết, focus và mục đang chọn. Màu trạng thái chỉ dùng cho trạng thái.

## Typography

System UI. 14px cho nội dung và bảng, 12px cho chú thích, 16px tiêu đề mục, 20px tiêu đề trang, 24px cho số KPI (tabular). Sentence case.

## Layout

Sidebar sáng 240px, nội dung tối đa 1440px, lưới 4px, hàng bảng 40px.

## Elevation & Depth

Card và panel có viền 1px, không đổ bóng. Chỉ menu, dialog và toast có bóng.

## Components

Dùng theme.css và common.js dùng chung. Không dùng emoji làm biểu tượng.

## Do's and Don'ts

- Trang danh sách đặt bảng lên đầu, số tổng hợp nằm trong tab hoặc một dòng chữ.
- Mọi vùng dữ liệu có đủ trạng thái trống, không có kết quả, đang tải, lỗi (`?state=empty|error|loading`).
- Không dùng chữ HOA, gradient, hero chào hỏi, KPI trang trí hay một màu cho mỗi trạng thái.

## Locale

- Ngôn ngữ: vi-VN; số `1.020`, thập phân dấu phẩy (`96,3%`)
- Ngày `dd/MM/yyyy`, giờ `HH:mm`, múi giờ `Asia/Ho_Chi_Minh`
- Tìm kiếm bỏ qua dấu tiếng Việt

## Status vocabulary

| Entity | Status | Tone |
|---|---|---|
| Nhân viên | Đang làm | success |
| Nhân viên | Thử việc, Nghỉ phép, Nghỉ thai sản | info |
| Nhân viên | Tạm hoãn | warning |
| Nhân viên | Đã nghỉ | neutral |
| Đơn nghỉ phép | Chờ duyệt | info |
| Đơn nghỉ phép | Đã duyệt | success |
| Đơn nghỉ phép | Từ chối | danger |
| Đơn nghỉ phép | Đã hủy | neutral |
| Chấm công | Đúng giờ | success |
| Chấm công | Đi muộn | warning |
| Chấm công | Vắng | danger |
| Chấm công | Nghỉ phép, Làm thêm | info |
| Duyệt công | Chờ duyệt | info |
| Duyệt công | Đã duyệt | success |

## Navigation

| Group | Modules |
|---|---|
| Nhân sự | Nhân viên, Bảng chấm công, Đơn nghỉ phép |
| Báo cáo | Báo cáo |
| Hệ thống | Cài đặt |

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-02 | Bỏ KPI, hero, biểu đồ và thông báo trang trí khỏi trang danh sách | Trang danh sách ưu tiên bảng |
| 2026-12-02 | Không thêm thao tác hàng loạt, "Lưu nháp" | Sản phẩm chưa có API hay trạng thái hỗ trợ |
