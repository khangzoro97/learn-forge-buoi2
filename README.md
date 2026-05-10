# Buổi 2 — Jira **Project Hub** (Custom UI + routing)

Forge app: tab **Project Hub** trên trang project Jira, với **3 sub-page** (Overview, Recent Issues, Team). Frontend dùng **React**, **`react-router-dom`**, và **`view.createHistory()`** (`@forge/bridge`) để URL đồng bộ với Jira — **F5** hoặc mở link trực tiếp tới một sub-page (ví dụ **Recent Issues**) vẫn giữ đúng trang, không nhảy về Overview.

## Điều kiện

- [Forge CLI](https://developer.atlassian.com/platform/forge/cli-reference/) đã cài và đăng nhập (`forge login`).
- Site Jira Cloud để cài app (developer instance miễn phí được).

## Cài đặt app

1. **Clone / vào thư mục dự án**
   ```bash
   cd learn-forge-buoi2
   ```

2. **Cài dependency backend (thư mục gốc)**
   ```bash
   npm install
   ```

3. **Build Custom UI** (bắt buộc trước `forge deploy`)
   ```bash
   npm run build:ui
   ```
   Hoặc thủ công:
   ```bash
   cd static/project-hub && npm install && npm run build
   cd ../..
   ```

4. **Đăng ký app (chỉ lần đầu trong thư mục này)**
   ```bash
   forge register
   ```
   Lệnh sẽ cập nhật `app.id` trong `manifest.yml`. Không commit id production lên repo công khai nếu không muốn lộ.

5. **Triển khai**
   ```bash
   forge deploy
   ```

6. **Cài lên site Jira**
   ```bash
   forge install
   ```
   Chọn **Jira**, chọn site, xác nhận quyền (app cần `read:jira-work`).

7. **Kiểm tra**
   Mở một **project** → tab ngang **Project Hub** → thử **Overview**, **Recent Issues**, **Team**. Sidebar trong app dùng `NavLink` để **highlight** mục đang active. Thử **F5** khi đang ở **Recent Issues** — trang phải reload đúng **Recent Issues** (không về Overview).

## Tunnel khi dev

```bash
forge tunnel
```

Tunnel Custom UI chỉ hỗ trợ **Chrome** và **Firefox** (theo tài liệu Forge). Mỗi lần sửa frontend, chạy lại `npm run build:ui` (hoặc cấu hình dev server theo [Tunneling](https://developer.atlassian.com/platform/forge/tunneling/)).

## Cấu trúc chính

| Đường dẫn | Vai trò |
| --------- | ------- |
| `manifest.yml` | `jira:projectPage` **Project Hub**, `pages` với `route`: `overview`, `recent-issues`, `team` |
| `src/index.js` | Đăng ký resolver |
| `src/resolvers/projectHub.js` | JQL: đếm issue, 5 issue mới nhất, team (assignee trong 7 ngày) |
| `static/project-hub/` | React + Vite; `App.jsx`: `view.createHistory()` + `Router` từ **react-router-dom** |

## Hành vi từng trang

- **Overview**: `project.key`, `project.type` từ Forge context; số issue = tổng kết quả JQL `project = KEY` (API search, `maxResults=0`).
- **Recent Issues**: 5 issue mới nhất, `ORDER BY created DESC`.
- **Team**: danh sách user có `assignee` trên các issue thỏa `updated >= -7d` (tối đa 100 issue để gom danh sách unique).

## Ghi chú routing

- Đường dẫn React khớp `route` trong manifest: `/overview`, `/recent-issues`, `/team`.
- `view.createHistory()` + `history.listen` (theo [Add routing to a full page app](https://developer.atlassian.com/platform/forge/add-routing-to-a-full-page-app/)) giữ state khi host đổi URL (kể cả refresh).
