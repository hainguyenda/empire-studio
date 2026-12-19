---
name: empire-review
description: Phân tích video tham khảo và kiểm tra video Empire đã xuất.
---

# Phân tích video tham khảo và kiểm tra video Empire đã xuất.

Với file cục bộ được phép dùng, lập danh sách điểm cắt dự kiến từ timeline. Phân tích thumbnail theo thời gian, phối hợp thay đổi histogram và pixel, đối chiếu chuyển động nhanh và flash trước khi kết luận có cắt. Dùng cách trích ảnh theo timestamp của claude-video. Đọc PTS thực, không giả định FPS cố định. Không gửi video ra ngoài.

## Kiểm chứng

Báo cáo từng cảnh gồm thời gian, kỳ vọng, quan sát, ảnh chứng minh, độ chắc chắn và cách sửa. Tách lỗi đã thấy khỏi nghi vấn. Phát hiện điểm cắt không chứng minh được diễn xuất. Xem đoạn chuyển động ở tốc độ thường.

## Nguồn tham khảo

- https://github.com/JuneYaooo/rea-video
- rea_video/shots.py, rea_video/pipeline.py
- Apache-2.0 cho repo. Kiểm tra riêng model và tài sản.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
