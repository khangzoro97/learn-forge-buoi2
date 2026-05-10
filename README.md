# Learn Forge — Confluence: Create Jira Issue (context menu)

Forge app thêm mục **Create Jira Issue** vào context menu khi bôi đen chữ trên trang/blog Confluence. Người dùng mở modal, **Summary** được điền sẵn từ `context.extension.selectedText` (hook `useProductContext`), chọn **Issue Type**, gửi form → resolver gọi **Jira REST** `POST /rest/api/3/issue`. Khi thành công, hiển thị **link** tới issue (`{siteUrl}/browse/{key}`).

## Yêu cầu

- [Forge CLI](https://developer.atlassian.com/platform/forge/set-up-forge/) (`npm i -g @forge/cli`)
- Site Atlassian có **Confluence** và **Jira** (cùng cloud)
- Node phù hợp với Forge (khuyến nghị 18+ / theo CLI)

## Cài đặt

```bash
npm install
```

Đăng ký app (lần đầu) và ghi **app id** vào `manifest.yml` → trường `app.id`.

```bash
forge register
```

Cấu hình **project Jira** nơi tạo issue (bắt buộc):

```bash
forge variables set --environment development JIRA_PROJECT_KEY YOUR_PROJECT_KEY
forge variables set --environment staging JIRA_PROJECT_KEY YOUR_PROJECT_KEY
forge variables set --environment production JIRA_PROJECT_KEY YOUR_PROJECT_KEY
```

Triển khai và cài lên site:

```bash
forge deploy
```

**Bước 1 — cài lên Confluence** (bắt buộc):

```bash
forge install
```

Chọn **Confluence** và URL site (ví dụ `https://your-site.atlassian.net`).

**Bước 2 — cài lên Jira** (bắt buộc để `requestJira` / tạo issue hoạt động từ Confluence):

```bash
forge install -p jira
```

Chọn **cùng site** với bước 1. Nếu đã cài trước đó, sau khi đổi `manifest.yml` chạy:

```bash
forge install --upgrade
```

(lặp cho Confluence và Jira nếu CLI hỏi từng product).

Nếu thiếu bước Jira, API thường trả **403** `"The app is not installed on this instance"`. Xem thêm: [Jira optional + cài trên Jira](https://developer.atlassian.com/platform/forge/add-support-for-jira-as-an-optional-atlassian-app/).

## Cách dùng

1. Mở một **trang Confluence đã publish**.
2. **Bôi đen** đoạn text.
3. Mở menu ngữ cảnh → chọn **Create Jira Issue**.
4. Kiểm tra Summary (đã lấy từ text chọn), chọn **Issue Type**, bấm **Tạo issue**.
5. Sau khi thành công, bấm vào **mã issue** để mở Jira.

## Cấu trúc code

| File | Vai trò |
|------|--------|
| `manifest.yml` | `confluence:contextMenu`, `jira:issuePanel` (để app được cài trên Jira), `function` resolver, scopes |
| `src/frontend/index.jsx` | UI Kit (`@forge/react`): form, `invoke` / `router.open` → resolver |
| `src/index.js` | Resolver: `getIssueTypes` (createmeta), `createJiraIssue` (`requestJira` + `POST /rest/api/3/issue`) |

## Quyền (scopes)

- `read:confluence-content.all` — ngữ cảnh Confluence
- `read:jira-work`, `write:jira-work` — đọc meta tạo issue và tạo issue

## Ghi chú

- Issue types được lấy động từ project (`JIRA_PROJECT_KEY`), không bao gồm sub-task.
- Summary Jira tối đa 255 ký tự; backend tự cắt nếu dài hơn.
- Nếu `getIssueTypes` lỗi, kiểm tra biến `JIRA_PROJECT_KEY`, quyền app và việc Jira/Confluence cùng site.
- `JIRA_PROJECT_KEY` phải là **project key** trên Jira (thường viết hoa, ví dụ `ACME`), không phải tên hiển thị. Dropdown Issue Type trống + nút xám thường do key sai hoặc createmeta trả rỗng — backend đã fallback sang API `issuetype/project`; nếu vẫn lỗi, đọc thông báo đỏ trong UI.

## Tunnel (dev)

```bash
forge tunnel
```

Sửa `src/frontend/index.jsx` hoặc `src/index.js`, tải lại trang Confluence để kiểm tra.

## Gặp lỗi “Something went wrong” khi mở menu?

Module `confluence:contextMenu` đã chạy trong **inline dialog** của Confluence. Không nên dùng thêm **`Modal` / `ModalTransition`** trong UI — dễ gây crash toàn màn hình. Dùng layout phẳng (`Stack`, `Heading`, `Button`, …) như trong `src/frontend/index.jsx`.
