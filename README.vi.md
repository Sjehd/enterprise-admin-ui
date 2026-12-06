# enterprise-admin-ui

[English](README.md) · **Tiếng Việt** · [简体中文](README.zh-CN.md)

[![CI](https://github.com/vietIT2002/enterprise-admin-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/vietIT2002/enterprise-admin-ui/actions/workflows/ci.yml) ![Giấy phép: MIT](https://img.shields.io/badge/license-MIT-blue) ![Phiên bản 0.5.10](https://img.shields.io/badge/version-0.5.10-blue)

**Màn hình quản trị chạy đúng ngay từ ngày đầu.**

enterprise-admin-ui là một Agent Skill cho Claude Code, Codex, Cursor và GitHub Copilot. Skill này dạy coding agent của bạn cách phần mềm doanh nghiệp lâu năm vận hành. Dùng skill cho trang quản trị, công cụ back-office, ERP, CRM và các màn hình khác nằm sau trang đăng nhập.

| 1 · Xem | 2 · Cài | 3 · Thử một prompt |
|---|---|---|
| [Cùng các màn hình, không có và có skill](https://vietit2002.github.io/enterprise-admin-ui-benchmark/?suite=heldout3) | `npx skills add vietIT2002/enterprise-admin-ui`<br>Windows: `npx.cmd skills add vietIT2002/enterprise-admin-ui --copy` | `/enterprise-admin-ui Làm trang danh sách đơn hàng cho ERP: bộ lọc, thao tác hàng loạt, phân trang` |

![Cùng trang đơn hàng từ cùng prompt và cùng dữ liệu, không có và có skill: bộ lọc và số kết quả, tìm kiếm không có kết quả, và xóa một đơn](docs/img/same-data-orders.png)

## Kết quả đo được, không phải lời tuyên bố

- **Kết quả chấm mù:** trên 12 màn hình chưa từng dùng để tinh chỉnh skill, các trang đáp ứng được 19% những gì mỗi màn hình cần khi không có skill, và 44% khi có skill (Claude Sonnet 5.5, skill v0.5.8). Tức là tăng hơn gấp đôi, nhưng vẫn chưa tới một nửa những gì một màn hình cần, nên bạn cần review những gì skill dựng. Checklist được viết độc lập, và các trang được chấm mù. [Cách đo](docs/results.md#two-kinds-of-numbers)
- **Kết quả về tính nhất quán:** trên một app thử nghiệm có năm trang, skill hiện tại trên `main` giữ phân trang và bộ lọc giống nhau ở mọi trang trong 4/4 lượt chạy; với một phiên bản trước đó của skill, kết quả là 0/4. Trong cả tám lượt chạy skill hiện tại (bốn lượt trong số đó trên một biến thể có theme riêng), thanh bộ lọc khớp nhau ở 6/8 lượt. Đo ngày 2026-12-02 với một model, một app thử nghiệm và biến thể của nó, cùng một bộ chấm điểm do chính dự án xây dựng. Thay đổi này nằm trong mục Unreleased của [changelog](CHANGELOG.md), nên bản phát hành 0.5.10 chưa có thay đổi này. [Chi tiết và giới hạn](docs/results.md#consistency-across-pages)
- **Giới hạn:** skill không biết nghiệp vụ của bạn. Trên cùng 12 màn hình, các quy tắc mà prompt không nêu, như các khoản khấu trừ lương bắt buộc, tăng từ 26% lên 33%. Hãy đưa chúng vào prompt hoặc tài liệu của dự án. [Skill giúp ở đâu, và không giúp được ở đâu](docs/results.md#where-it-helps-and-where-it-cannot)

## Màn hình của bạn thay đổi thế nào

| Thường thấy ở bản dựng đầu tiên | Có skill, người dùng của bạn nhận được |
|---|---|
| Bảng chỉ có một ô tìm kiếm | Bộ lọc với các thẻ gỡ được, và số kết quả đi theo bộ lọc ("12 trên 48 đơn"), nên họ luôn biết mình đang xem gì |
| Form làm mất dữ liệu đã nhập khi lưu bị lỗi | Lỗi hiện cạnh từng ô, focus chuyển tới ô đầu tiên cần sửa, phần tóm tắt lỗi ở đầu form khi có từ ba lỗi trở lên, và mọi thứ họ đã nhập vẫn còn |
| Nút Xóa xóa ngay lập tức | Hộp xác nhận nêu tên bản ghi và điều sẽ xảy ra với nó, trước khi có gì bị mất |
| Vùng trống khi đang tải, không có gì khi yêu cầu bị lỗi | Khung chờ khi đang tải, thông báo lỗi có nút Thử lại, và trạng thái trống gợi ý việc cần làm tiếp |
| Nhãn VIẾT HOA màu xám nhỏ và ô KPI ở mọi trang | Chữ 14px dễ đọc, viết hoa đầu câu, và bảng nằm ngay màn hình đầu, nơi công việc bắt đầu |

Theo nhóm, trên cùng 12 màn hình được chấm mù: trạng thái trống, đang tải và lỗi 12% → 59%; tìm kiếm, bộ lọc và số đếm 16% → 54%; xác nhận trước khi xóa 25% → 63%.

## Cài đặt

Mở terminal tại thư mục dự án rồi chạy lệnh dành cho hệ điều hành của bạn. CLI `skills` cần Node.js 22.20 trở lên. CLI sẽ hỏi bạn cài cho agent nào, rồi đặt skill vào thư mục của từng agent.

**macOS / Linux** (Terminal):

```bash
npx skills add vietIT2002/enterprise-admin-ui
```

**Windows** (PowerShell):

```powershell
npx.cmd skills add vietIT2002/enterprise-admin-ui --copy
```

- Dùng `npx.cmd` thay cho `npx`. Chính sách mặc định của PowerShell chặn `npx.ps1` với lỗi "running scripts is disabled on this system". Trong Command Prompt (cmd), `npx` chạy bình thường.
- `--copy` chép file thật. Nếu thiếu tùy chọn này, khi cài cho nhiều agent CLI sẽ tạo junction trỏ tới đường dẫn tuyệt đối, và liên kết đó hỏng khi dự án bị chuyển chỗ hoặc được clone.

<details>
<summary><b>Tùy chọn, cài cho mọi dự án, cập nhật</b></summary>

Các tùy chọn hay dùng, giống nhau trên mọi hệ điều hành:
- `-a claude-code` chọn agent mà không cần trả lời câu hỏi (có cả `codex`, `cursor`, `github-copilot`, `antigravity` …), còn `-y` bỏ qua các bước xác nhận.
- `-g` cài vào thư mục người dùng để mọi dự án đều dùng được, thay vì chỉ dự án hiện tại.

Ví dụ, cài cho Claude Code ở mọi dự án:

```bash
# macOS / Linux
npx skills add vietIT2002/enterprise-admin-ui -g -a claude-code -y
```

```powershell
# Windows
npx.cmd skills add vietIT2002/enterprise-admin-ui -g -a claude-code -y --copy
```

Để cập nhật về sau, chạy `npx skills update` (trên Windows: `npx.cmd skills update`).

</details>

<details>
<summary><b>Cài thủ công (mọi agent)</b></summary>

Chép thư mục `skills/enterprise-admin-ui` vào thư mục skill của agent (xem bảng). Các lệnh dưới đây cài cho Claude Code trong dự án hiện tại; với agent khác, đổi `.claude/skills` thành thư mục tương ứng.

macOS / Linux:

```bash
T=$(mktemp -d)
git clone --depth 1 https://github.com/vietIT2002/enterprise-admin-ui.git "$T"
mkdir -p .claude/skills && cp -R "$T/skills/enterprise-admin-ui" .claude/skills/
```

Windows (PowerShell):

```powershell
$t = Join-Path $env:TEMP ([guid]::NewGuid())
git clone --depth 1 https://github.com/vietIT2002/enterprise-admin-ui.git $t
New-Item -ItemType Directory -Force .claude\skills | Out-Null
Copy-Item -Recurse -Force "$t\skills\enterprise-admin-ui" .claude\skills\
```

Hãy chép thay vì tạo symlink, vì symlink không ổn định trên Windows.

| Agent | Thư mục trong dự án | Thư mục người dùng |
|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `.agents/skills/` hoặc `.cursor/skills/` | `~/.agents/skills/` hoặc `~/.cursor/skills/` |
| GitHub Copilot | `.github/skills/` hoặc `.agents/skills/` | `~/.copilot/skills/` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` |
| Kiro | `.kiro/skills/` | `~/.kiro/skills/` |

</details>

<details>
<summary><b>Plugin và các trình cài đặt khác</b></summary>

Plugin marketplace của Claude Code:

```text
/plugin marketplace add vietIT2002/enterprise-admin-ui
/plugin install enterprise-admin-ui@enterprise-admin-ui
```

GitHub CLI 2.90 trở lên (`gh skill` đang ở bản public preview). Mặc định lệnh này cài cho GitHub Copilot; với các agent khác, thêm `--agent claude-code`, `--agent cursor`, v.v.:

```bash
gh skill install vietIT2002/enterprise-admin-ui enterprise-admin-ui
```

Kiro: import từ GitHub bằng URL của thư mục skill `https://github.com/vietIT2002/enterprise-admin-ui/tree/main/skills/enterprise-admin-ui`.

Chưa được kiểm thử trọn vẹn từ đầu đến cuối (các manifest được viết theo định dạng đã công bố):

```bash
agy plugin install https://github.com/vietIT2002/enterprise-admin-ui
codex plugin marketplace add vietIT2002/enterprise-admin-ui
```

</details>

<details>
<summary><b>Quy tắc luôn bật (AGENTS.md, Cursor, Copilot)</b></summary>

Skill chỉ được nạp khi agent thấy cần dùng. Để các quy tắc cốt lõi có mặt trong mọi phiên làm việc, dán một snippet đã tạo sẵn vào dự án:

| File | Dán vào |
|---|---|
| [`adapters/AGENTS.snippet.md`](adapters/AGENTS.snippet.md) | `AGENTS.md` hoặc `CLAUDE.md` |
| [`adapters/cursor/enterprise-admin-ui.mdc`](adapters/cursor/enterprise-admin-ui.mdc) | `.cursor/rules/` (file này dùng `alwaysApply: true`) |
| [`adapters/copilot-instructions.snippet.md`](adapters/copilot-instructions.snippet.md) | `.github/copilot-instructions.md` |

</details>

## Cách dùng

Sau khi cài, mở dự án bằng agent và bắt đầu một phiên mới để agent nhận ra skill. Sau đó gõ:

| Agent | Gõ vào khung chat |
|---|---|
| Claude Code | `/enterprise-admin-ui` kèm yêu cầu (nếu cài dạng plugin: `/enterprise-admin-ui:enterprise-admin-ui`) |
| Codex | `$enterprise-admin-ui` kèm yêu cầu, hoặc chọn skill trong `/skills` |
| Cursor | `/enterprise-admin-ui` trong Agent chat |
| GitHub Copilot trong VS Code | `/enterprise-admin-ui` trong chat |
| Antigravity, Kiro và các agent khác | Yêu cầu của bạn, thêm câu "dùng skill enterprise-admin-ui" |

Ví dụ:

```text
/enterprise-admin-ui Làm trang danh sách đơn hàng cho ERP: bộ lọc, thao tác hàng loạt, phân trang
/enterprise-admin-ui Làm form tạo/sửa khách hàng có kiểm tra dữ liệu và nút Lưu nháp
/enterprise-admin-ui Review app/orders/page.tsx
```

- **Dựng màn hình:** nêu tên màn hình và dữ liệu của nó. Với dự án có nhiều màn hình, skill tạo `DESIGN.md` trước, từ câu trả lời của bạn hoặc từ code, và các màn hình sau đều theo file này.
- **Review:** yêu cầu "review" hoặc "audit". Skill liệt kê các vấn đề theo dạng `path:line — rule — fix`, nhóm theo cấp (`data`, `states`, `a11y`, `layout`, `tells`), và chỉ sửa code khi bạn yêu cầu sửa.
- **Không bắt buộc gõ lệnh:** trong Claude Code, skill tự nạp ở 20/20 prompt về màn hình quản lý. Với cả 10 prompt về landing page, skill không nạp, đúng như mong muốn ([cách kiểm tra](docs/results.md#triggering-on-its-own)). Các agent khác chưa được đo. Hãy gọi tên skill để chắc chắn.

## Cách skill hoạt động

**Một bộ quyết định chung cho cả app.** Với dự án có nhiều màn hình, skill bắt đầu từ `DESIGN.md`: sản phẩm, vai trò, locale, tên trạng thái và màu nhấn. Khi một tác vụ liên quan đến hai màn hình trở lên, skill chọn một kiểu duy nhất cho từng thứ sau: bộ phân trang, thanh bộ lọc, header trang, badge trạng thái, định dạng ngày và hàng bảng. Skill dựng mỗi thứ một lần, rồi chuyển mọi màn hình sang dùng chung. Màn hình nào cần một mẫu khác sẽ có lý do được ghi lại trong `DESIGN.md`.

**Một công thức cho mỗi loại trang.** Danh sách, chi tiết bản ghi, form tạo/sửa, dashboard, cài đặt, wizard và nhập CSV, báo cáo và chứng từ in, lịch, bảng Kanban và cây, cùng với vai trò, phân quyền và phê duyệt. Mỗi công thức nêu màn hình gồm những gì, và theo thứ tự nào.

**Trạng thái và lưu dữ liệu.** Mọi danh sách và mọi khu vực hiển thị dữ liệu đều có trạng thái trống kèm việc cần làm tiếp, khung chờ khi đang tải, và thông báo lỗi có nút Thử lại. Form kiểm tra từng ô khi người dùng rời khỏi ô đó, giữ dữ liệu đã nhập khi lưu bị lỗi, và cảnh báo trước khi thay đổi chưa lưu bị mất.

**Audit để kiểm tra kết quả.** Skill đi kèm một audit chạy trên trình duyệt, không cần thư viện ngoài. `audit.js` có 23 quy tắc cho những gì trình duyệt kiểm tra được, như cỡ chữ, độ tương phản, căn lề, chiều cao hàng và các dấu hiệu template, rồi chấm mỗi trang từ 0 đến 100. Skill yêu cầu agent chạy audit trước khi trả trang về cho bạn, và bạn có thể chạy audit trong CI. Xem [trang về audit](docs/audit.md).

<details>
<summary><b>Bên trong có gì</b></summary>

```
skills/enterprise-admin-ui/
├─ SKILL.md            257 dòng: quy trình, công thức trang, trạng thái, lưu, bảng, nền tảng, Review mode
├─ references/         17 file, chỉ nạp khi tác vụ cần
├─ scripts/audit.js    audit chạy trên trình duyệt, không cần thư viện ngoài, 23 quy tắc, điểm 0–100
├─ scripts/audit-cli.mjs  chạy audit từ terminal bằng Chrome hoặc Edge chạy ngầm, không cần thư viện ngoài; --states và --checks kiểm tra trạng thái và hành vi
└─ assets/
   ├─ templates/           tùy chọn: trang danh sách, chi tiết và form dạng một file HTML
   ├─ tokens.css           token tương thích shadcn, sáng và tối, Tailwind v4 @theme
   └─ DESIGN.template.md   file ghi quyết định riêng của từng dự án (định dạng design.md của Google)
```

| File | Nội dung |
|---|---|
| `tables.md` | mật độ, căn lề, sắp xếp, chọn hàng, phân trang, sửa trực tiếp trên bảng |
| `filters-search.md` | thanh bộ lọc, chip, view đã lưu, tìm kiếm, trạng thái trên URL |
| `forms.md` | bố cục, kiểm tra dữ liệu, cách lưu, dòng hàng, thay đổi chưa lưu |
| `feedback-states.md` | trạng thái trống, đang tải và lỗi, khi nào dùng toast hay banner, xác nhận, tác vụ chạy lâu |
| `permissions-audit.md` | vai trò, phê duyệt, lịch sử thay đổi, bộ từ vựng trạng thái |
| `navigation-layout.md` | khung ứng dụng, sidebar, header trang, breadcrumb, điều hướng trang cài đặt |
| `dashboards-charts.md` | dashboard vận hành, ô KPI, chọn loại biểu đồ |
| `tokens.md` | áp dụng token trong shadcn, Tailwind v3/v4 hoặc CSS thuần |
| `data-formatting.md` | số, tiền, ngày, múi giờ, giá trị trống, bộ quy ước vi-VN |
| `bulk-import-export.md` | chọn tất cả bản ghi khớp bộ lọc, lỗi một phần, nhập CSV, xuất dữ liệu |
| `accessibility.md` | checklist WCAG 2.2 AA cho màn hình quản trị |
| `anti-patterns.md` | 23 dấu hiệu "template AI", mỗi dấu hiệu kèm cách sửa và cách phát hiện |
| `react-shadcn.md` | TanStack Table, react-hook-form + zod, trạng thái trên URL, shadcn Sidebar |
| `reports-print.md` | báo cáo (kỳ, so sánh, tổng, xuất file) và chứng từ in (hóa đơn, phiếu lương) |
| `calendars.md` | lịch nghỉ phép, lịch ca, đặt lịch: ngày đầu tuần, thanh nhiều ngày, số người nghỉ, bàn phím |
| `boards.md` | bảng Kanban: cột và giới hạn, chuyển thẻ không cần kéo thả, chi tiết ở bảng bên |
| `trees.md` | cây và màn hình chia đôi: hệ thống tài khoản, sơ đồ tổ chức, danh mục |

</details>

## Phạm vi và design system của bạn

Skill dành cho các màn hình nằm sau trang đăng nhập: trang quản trị và công cụ back-office; back-office ERP, CRM, HRM, kế toán, kho và POS; công cụ nội bộ và màn hình ứng dụng B2B SaaS. Skill không dành cho landing page hay website marketing. Với những trang đó, hãy dùng một skill về thẩm mỹ như `frontend-design`.

Nếu dự án đã có design system, skill giữ nguyên component và token của bạn và áp dụng các quy tắc về bố cục, trạng thái và hành vi. Khi bạn áp dụng skill cho toàn bộ app hoặc yêu cầu thiết kế lại toàn bộ app, skill thay các giá trị mang dấu hiệu template trong theme do chính dự án định nghĩa (sidebar tối, gradient, đổ bóng card, bo góc quá lớn), giữ màu nhấn và màu thương hiệu của bạn, và liệt kê những gì đã thay.

## So sánh với các skill khác

Dựa trên repository của từng skill, tính đến ngày 2026-11-04.

| Skill | Trọng tâm | Quy trình cho màn hình quản lý |
|---|---|---|
| `anthropics/skills` · `frontend-design` | Thẩm mỹ khác biệt, "chấp nhận rủi ro thẩm mỹ" | Không phải mục tiêu của nó |
| `nextlevelbuilder/ui-ux-pro-max` | Danh mục phong cách và loại sản phẩm | Ít (một dòng về thao tác hàng loạt) |
| `Leonxlnx/taste-skill` | Định hướng nghệ thuật, màn hình ứng dụng, một bảng "dấu hiệu" (tells) | Một phần |
| `pbakaus/impeccable` | Bộ dò lỗi thiết kế (62 quy tắc), chế độ "Operate" cho màn hình ứng dụng | Một phần (thiếu audit log và phân trang) |
| **enterprise-admin-ui** | Màn hình nghiệp vụ, cố ý không hào nhoáng | Danh sách, bộ lọc, thao tác hàng loạt, form có dòng hàng, phân quyền, lịch sử thay đổi, phê duyệt, nhập dữ liệu, định dạng theo locale, đủ mọi trạng thái |

**Trên màn hình quản lý** (chấm mù, cùng 12 đề viết độc lập, mỗi đề một trang, Claude Sonnet 5.5), enterprise-admin-ui đạt 44% checklist nghiệm thu, ui-ux-pro-max 30%, impeccable 19%, frontend-design 18% và không dùng skill 19%. Đây là lĩnh vực sở trường của skill này, và các skill khác chạy mà không có script của chúng. [Phương pháp và dữ liệu](docs/results.md#how-it-compares)

Các skill này dùng kết hợp được với nhau. Dùng một skill thẩm mỹ cho website marketing và skill này cho ứng dụng sau trang đăng nhập.

## Câu hỏi thường gặp

**Skill có xung đột với design system của bạn không?** Không. Design system từ thư viện hoặc bộ kit nội bộ luôn được ưu tiên. Theme do chính dự án định nghĩa cũng được giữ, trừ các giá trị mang dấu hiệu template, như phần [Phạm vi](#phạm-vi-và-design-system-của-bạn) đã mô tả. File `DESIGN.md` trong dự án ghi lại màu nhấn, mật độ và bộ từ vựng trạng thái của bạn, và skill đọc file này trước tiên.

**Skill tốn bao nhiêu token?** `SKILL.md` dài 257 dòng (khoảng 24 KB, tầm 6k token). Các file tham khảo chỉ được nạp khi tác vụ cần, ví dụ `tables.md` khi làm bảng.

**Skill có hỗ trợ tiếng Việt và các locale khác không?** Có. Việc định dạng đi qua `Intl` với locale của dự án. `data-formatting.md` có sẵn bộ quy ước vi-VN: `1.250.000 ₫`, `dd/MM/yyyy HH:mm`, `Asia/Ho_Chi_Minh` và tìm kiếm không phân biệt dấu.

**Cập nhật thế nào?** Tùy vào cách bạn đã cài:
- `npx skills add`: chạy `npx skills update` (trên Windows: `npx.cmd skills update`).
- `gh skill`: chạy `gh skill update`.
- Plugin: skill được cập nhật khi phiên bản plugin thay đổi.
- Chép thủ công: chép lại thư mục.

Xem [CHANGELOG.md](CHANGELOG.md) để biết mỗi phiên bản thay đổi những gì.

**Không dùng React thì có được không?** Được. Các quy tắc không phụ thuộc stack, còn ví dụ dùng React, Tailwind và shadcn/ui. HTML một file dùng Tailwind CDN cũng được hỗ trợ.

## Đóng góp

Mọi báo lỗi, trường hợp audit báo nhầm (false positive), đề xuất quy tắc và báo cáo về khả năng tương thích với các công cụ đều được hoan nghênh: [mở một issue](https://github.com/vietIT2002/enterprise-admin-ui/issues/new/choose).

Để sửa skill, audit hoặc tài liệu, hãy bắt đầu từ [CONTRIBUTING.md](CONTRIBUTING.md). File này trình bày cách thiết lập môi trường, các bài test và những gì mỗi loại thay đổi cần có.

## Giấy phép

[MIT](LICENSE)
