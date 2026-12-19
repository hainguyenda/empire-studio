---
name: empire-camera
description: Thiết kế góc máy có chủ thể và tính liên tục cho Empire.
---

# Thiết kế góc máy có chủ thể và tính liên tục cho Empire.

Đọc engine/worlds/film.mjs và chỗ player gọi shotCamera. Lập bảng shot có frame vào/ra, chủ thể, điểm nhìn, cỡ cảnh và lý do cắt. Với cảnh giao chìa khóa dùng toàn cảnh định vị, cận hai tay, phản ứng. Giữ hướng nhìn và trục hành động. Nội suy có easing theo frame. Giữ nguyên preset cũ nếu thiếu dữ liệu mới. Không cần checkpoint Wan hoặc GPU server.

## Kiểm chứng

So ảnh hai phía điểm cắt. Hai tay và vật phải nằm trong vùng nhìn lúc chạm, không bị phụ đề che. Thử cả dọc và ngang nếu app hỗ trợ.

## Nguồn tham khảo

- https://github.com/UknowSth/ShotDirector
- generate.py, wan/text2video.py
- Chưa xác minh giấy phép. Chỉ dùng ý tưởng và tự triển khai.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
