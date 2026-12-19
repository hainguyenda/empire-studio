---
name: empire-edit
description: Tạo kho preset dựng phim và hậu kỳ theo frame trong Empire.
---

# Tạo kho preset dựng phim và hậu kỳ theo frame trong Empire.

Thiết kế preset có id, mục đích, thời lượng, tham số, điều kiện dùng và ảnh mẫu. Bắt đầu với cận đạo cụ, nhấn âm khi chạm, cắt sang phản ứng. Dùng một timeline đã bake cho Preview, subtitle, core/mix.mjs và core/exporter.mjs. Quy đổi thời gian theo FPS dự án, tránh hardcode 1920×1080 hoặc 30 fps. Tái sử dụng trình phát để trích nhiều ảnh. Không đưa toàn bộ Workbench hay Remotion vào app chỉ để dùng preset.

## Kiểm chứng

Tắt preset phải ra kết quả cũ. Đảm bảo âm chạm chỉ phát một lần, lời rõ, khung hình dọc không cắt mất vật. So thời điểm Preview và MP4.

## Nguồn tham khảo

- https://github.com/Vincentwei1021/video-shotcraft
- gallery/api/library.json, references/workbench.md, assets/scripts/render-stills-fast.mjs
- Apache-2.0

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
