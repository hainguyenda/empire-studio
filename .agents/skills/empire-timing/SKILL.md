---
name: empire-timing
description: Đồng bộ lời thoại và quyền sở hữu đạo cụ trong JSON Empire.
---

# Đồng bộ lời thoại và quyền sở hữu đạo cụ trong JSON Empire.

Đọc core/bake.mjs, align.mjs và blocking-timeline.mjs. Viết test thất bại trước khi sửa. Dùng chung chuẩn hóa NFC, chữ thường và lớp Unicode chữ, dấu kết hợp, số. Giữ dấu tiếng Việt và quy tắc tiếng Anh cũ cho dấu nháy, %. So sánh cả dạng decomposed. Kiểm tra “mở”, “mũ”, “đổ”, từ lặp lần hai và cue thiếu. Tôn trọng timestamp đã xác minh, đánh dấu timing ước lượng. Phân biệt LEAD của cảnh với frame tiếp xúc. Đo sai số do clamp .29–.73 và fallback .57 trước khi đổi hành vi.

## Kiểm chứng

Trích frame MP4 tại mốc trước, đúng và sau tiếp xúc theo PTS. Báo sai lệch theo frame, tách lỗi tìm từ khỏi lỗi dựng hình. Giữ test tiếng Anh và SRT cũ.

## Nguồn tham khảo

- https://github.com/bradautomates/claude-video
- skills/watch/scripts/frames.py
- MIT

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
