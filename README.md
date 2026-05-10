# Buổi 2 — `jira:issueContext` Risk Score

App Forge mẫu: panel **Issue context** với badge (lozenge) **Risk Score** cập nhật theo **priority** khi load (qua `dynamicProperties`), và nội dung khi mở panel hiển thị Priority, Issue type, Assignee, ngày tạo.

## Điều kiện

- [Forge CLI](https://developer.atlassian.com/platform/forge/cli-reference/) đã cài và đăng nhập (`forge login`).
- Một site Jira Cloud để cài app (developer instance miễn phí cũng được).

## Cài đặt app

1. **Đăng ký app (lần đầu trong thư mục này)**
  ```bash
   cd learn-forge-buoi2
   npm install
   forge register
  ```
   Lệnh `forge register` sẽ cập nhật `app.id` trong `manifest.yml` (thay placeholder). Giữ file đó, đừng commit id production nếu repo công khai mà bạn không muốn lộ.
2. **Triển khai**
  ```bash
   forge deploy
  ```
3. **Cài lên site Jira**
  ```bash
   forge install
  ```
   Chọn product **Jira**, chọn site và xác nhận quyền (app cần scope `read:jira-work`).
4. **Kiểm tra**
  Mở một issue trên Jira (issue view mới). Ở cột phải, tìm panel **Risk Score** — lozenge bên cạnh sẽ phản ánh priority (High / Medium / Low risk). Bấm mở panel để xem bảng chi tiết.

## Chạy tunnel khi dev (tùy chọn)

```bash
forge tunnel
```

Sửa code frontend/resolver, Jira sẽ tải bản dev khi tunnel đang chạy (theo hướng dẫn CLI).

## Cấu trúc chính


| File                     | Vai trò                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `manifest.yml`           | Khai báo `jira:issueContext`, `resolver`, `dynamicProperties`, `label` / `status` mặc định, `resources` UI Kit |
| `src/index.js`           | Resolver `getIssueSummary` + hàm `dynamicProperties` gọi Jira REST                                             |
| `src/frontend/index.jsx` | UI khi user mở panel                                                                                           |


## Mapping priority


| Priority (Jira)     | Lozenge `type`   | Nhãn        |
| ------------------- | ---------------- | ----------- |
| Highest, Critical   | `removed` (đỏ)   | High Risk   |
| High                | `moved` (tím)    | Medium Risk |
| Medium, Low, Lowest | `success` (xanh) | Low Risk    |


---

Nếu `forge register` báo manifest đã có id không hợp lệ, sửa `app.id` trong `manifest.yml` theo id mà CLI in ra sau khi đăng ký thành công.