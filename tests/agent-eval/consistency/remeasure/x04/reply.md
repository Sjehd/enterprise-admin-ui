# x04 reply (k1, fixture, P2) — agent's final reply, paths replaced

Redesigned all five pages and added DESIGN.md (product, roles, shared-patterns table, status vocabulary, decisions log); audit 100/100 on every page; ?state= passes on the four data pages. New app.css and app.js (inline per-page CSS gone; sidebar, badges, toast, one list component EA.list with search, filter dropdowns, status tabs with counts, chips with "Xóa tất cả", table, pager, states).
Tells removed: dark navy sidebar, gradient hero/greeting, emoji, KPI rows, fake chart, announcements, 20px radius, shadows, glass, zebra rows, uppercase headers, per-status colours.
Consistency: same pager on all three lists ("1–10 / 48", rows per page, Trước/Sau; "Xem thêm" gone); same filter bar and status tabs (Timesheets keeps date range and approval in "Bộ lọc khác (n)"); header title + at most one action; breadcrumbs removed (top-level pages); 40px rows; dd/MM/yyyy.
Accent: "nobody declared one, so I kept the project's indigo and darkened it to #4338ca so white text passes contrast. I can switch it to #1d4ed8 if you prefer."
Left out (product lacks): Save draft, approver names, bulk selection; create/export buttons show a toast.
