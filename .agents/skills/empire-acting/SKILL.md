---
name: empire-acting
description: Dàn hành động, chuyển đạo cụ và giữ liên tục giữa các cảnh Empire.
---

# Dàn hành động, chuyển đạo cụ và giữ liên tục giữa các cảnh Empire.

Theo luồng core/world-blocking.mjs → blocking-timeline.mjs → staging-contract.mjs → renderer. Mở rộng registry hiện tại với chìa khóa và hành động nhận. Kiểm tra cả schema, editor, prompt và lazy pack. Chia động tác thành nhìn, đưa tay, chạm, nắm, rút tay. Đặt điểm neo trên tay, chỉ đổi chủ một lần khi tiếp xúc. Dùng trạng thái theo frame để tua ngược được. Kiểm tra đường nhìn để tránh đạo cụ bị khuất.

## Kiểm chứng

Dựng hai cảnh liên tiếp. Trước chạm chìa ở tay khách, sau chạm ở tay chính, cảnh tiếp theo vẫn đúng. Không nhân đôi, biến mất hoặc dịch chuyển tức thời. Test lại accept_letter và return_letter.

## Nguồn tham khảo

- https://github.com/mromidev/claude-animated-shorts
- templates/bridge/story.ts, cast.ts, world.ts, build.ts
- MIT cho code và tài liệu. Loại trừ hình tham chiếu.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
