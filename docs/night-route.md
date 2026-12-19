# Night Shift – kiểm tra bản thử

Mở JSON trong Làm phim. Dùng dự án chưa có bản thu và tắt hiệu ứng nếu cần im lặng hoàn toàn. Các JSON dưới đây dùng hình vẽ có sẵn trong repo. Các cảnh thuộc gói world_interaction vẫn nạp theo cảnh. File JSON không chứa bản thu.

- M3-Two-Shots.json có đúng hai beat. Khách vào xe một lần. Beat sau chỉ có cruise, arrive_at, hold. Ở 30 FPS với ước lượng mặc định, kiểm khung 562 → 563 → 810 → 562 → 563. Cần thấy khách khăn đỏ trong cửa sổ sau và tài xế ở cửa trước. Kiểm cả góc cắt và vị trí xe khi dừng. Nếu dùng bản thu, mốc khung hình thay đổi theo bản thu.
- M3-Rain.json giữ mẫu bốn beat để kiểm góc nhìn riêng.
- M4-Market.json kiểm xuống xe, cửa đóng, bước đi và nhóm người tại chợ.
- M5-Exit.json thêm chìa khóa 17, mất điện, đèn dẫn đường và sơ tán. M6-Harbor.json thêm đài điều phối và cầu nâng. M7-Channel17.json là bản dài có sáu chương.
- M8-S1.json, M8-S2.json và M8-S3.json là ba đoạn dọc của M7. Khi cắt giữa tuyến, routeHistory chỉ chứa lệnh dựng trạng thái, trình biên dịch kiểm lại lệnh mà không thêm thời lượng.

Dùng rig night, sequence và follow true từ đầu tuyến. Mỗi beat kế tiếp dùng cùng sequence và continue true, kế thừa phương tiện, khách, tài xế và nhóm người. Giữ xe đứng yên bằng hold. Đặt routeAudio trong meta để bật âm thanh tổng hợp khi hiệu ứng được bật. Không thay đổi tốc độ đọc để rút ngắn hành động.

## Nghiệm thu

Chạy toàn bộ tệp tests/*.mjs và scripts/check-*.mjs bằng Node. Chạy riêng tests/production.mjs với đường dẫn lịch cá nhân, không đưa lịch vào repo.

Dùng bản checkout riêng không chứa dữ liệu cá nhân. Phục vụ tại 127.0.0.1 rồi chạy lệnh dưới đây trong môi trường có Playwright, Chromium hỗ trợ H.264 và ffprobe.

    node scripts/browser-export.cjs http://127.0.0.1:8000

Có thể đặt CHROMIUM_PATH tới Chromium đã cài. Bài này cần trình duyệt thật. Không dùng MP4 dựng ngoài để đánh dấu bài giao diện đã qua. Xác nhận riêng Preview sau khi đăng nhập hợp lệ. Chưa kiểm thử đăng tải và không có thao tác xuất bản.
