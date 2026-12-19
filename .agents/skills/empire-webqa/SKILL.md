---
name: empire-webqa
description: Kiểm thử hồi quy giao diện, JSON, Preview và xuất video Empire.
---

# Kiểm thử hồi quy giao diện, JSON, Preview và xuất video Empire.

Dùng bộ test sẵn có trước. Mở app trên local hoặc Preview, nạp fixture cũ và mới, kiểm tra lỗi console, chọn giọng, tua, phát, lưu và mở lại JSON, xuất video. Ưu tiên locator theo role và trạng thái sẵn sàng thay vì sleep. Dùng window.renderFrame nếu được khởi tạo. Thử JSON lỗi và thiếu asset. Không gọi dịch vụ tốn phí khi chưa có cấu hình.

## Kiểm chứng

Lưu bước tái hiện, browser, kích thước, ảnh và log khi lỗi. Kiểm tra MP4 có frame giải mã được, âm thanh và thời lượng đúng. Báo riêng fallback MediaRecorder. Không coi nút Export hoạt động là bằng chứng video đạt.

## Nguồn tham khảo

- https://github.com/topics/web-app-testing
- https://github.com/segentic-lab/periscope-mcp
- https://github.com/20vision/web-app-browser-test-report-skill
- handlers/interactive.py, handlers/agent_speed.py và hướng dẫn báo cáo của 20vision
- Trang chủ đề gồm nhiều giấy phép. Periscope dùng AGPL, tự viết test Playwright độc lập.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
