# Chibi Dash

Game đua nhân vật chibi trên trình duyệt, dành cho 2–30 người. Nhập tên hoặc dán danh sách, chọn nhân vật rồi bắt đầu cuộc đua.

[Chơi trực tuyến](https://chibi-dash-duong-dua.huy-mai-quan-6296.chatgpt.site/)

## Tính năng

- 8 nhân vật với hoạt ảnh chạy và bộ chọn có hình.
- Dán danh sách tên, mỗi dòng một người.
- Mỗi người gặp 0–4 bẫy, có thể lặp loại, và 0–2 trợ lực.
- Mỗi bối cảnh có 5 bẫy thường riêng. Hình ảnh, hiệu ứng và bình luận thay đổi theo bẫy, ví dụ rễ gai trong rừng, sóng bạc đầu ở biển và mặt băng trơn trên núi tuyết.
- Đá trời rơi và cổng không gian sát đích, mỗi loại có xác suất 40% mỗi lượt.
- Trợ lực tăng tốc và bật nhảy. Vật phẩm xuất hiện khi nhân vật chạy đến gần.
- Bình luận theo diễn biến, ảnh về đích cho lượt thắng sát nút.
- Lưu kết quả lượt gần nhất trên trình duyệt.
- Hiển thị đủ 30 làn trong một khung đua.
- Chọn giữa Thung lũng mây, Rừng đom đóm, Bờ biển hoàng hôn và Đỉnh núi tuyết. Lưu bối cảnh trên trình duyệt.

Thứ hạng được bốc ngẫu nhiên trước mỗi lượt. Các lộ trình được gán theo thứ hạng đó. Tốc độ chạy thường ổn định, tăng tốc chạy gấp đôi, và khoảng cách bị mất khi gặp bẫy được giữ lại.

## Chạy trên máy

Từ thư mục dự án, chạy với Python 3.

```sh
python -m http.server 8000 --directory dist
```

Mở [localhost:8000](http://localhost:8000). Game dùng HTML, CSS và JavaScript thuần, chạy trực tiếp từ thư mục `dist`.

## Cài trên WordPress

1. Trong trang quản trị, vào **Plugin → Thêm mới → Tải plugin lên**.
2. Chọn file `chibi-dash-wordpress.zip`, cài đặt và kích hoạt.
3. Thêm khối **Shortcode** vào trang, nhập `[chibi_dash]`.
4. Đăng trang và mở trang để chơi.

Website WordPress cần có quyền tải plugin riêng. Gói ZIP hiện tại là phiên bản **1.13.0**.

## Cấu trúc

- `dist/` chứa website và tài nguyên để chạy hoặc đưa lên hosting tĩnh.
- `dist/game.js` quản lý người chơi, giao diện, cuộc đua và lịch sử.
- `dist/race-events.js` quản lý loại bẫy, trợ lực và hiệu ứng.
- `dist/sprint.js` tính chuyển động, thời điểm cán đích, bình luận và ảnh đích.
- `wordpress/` chứa phần tích hợp WordPress.
- `chibi-dash-wordpress.zip` là gói plugin sẵn để cài.
