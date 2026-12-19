# Prompt triển khai Empire Studio

Dán toàn bộ phần dưới vào Codex trong repo hainguyenda/empire-studio trên nhánh có bộ skill này.

---

Hãy trực tiếp nâng cấp Empire Studio để JSON tạo được phim kể chuyện có hành động khớp lời thoại. Đọc AGENTS.md nếu có, kiểm tra git status, phiên bản mới nhất và toàn bộ bảy file .agents/skills/empire-*/SKILL.md. Nếu thiếu, báo chính xác đường dẫn. Tạo nhánh triển khai từ bản mới nhất có bộ skill, giữ các thay đổi đang có. Bản khảo sát ban đầu là 80e6f7e, luôn đối chiếu lại code hiện tại. Tự triển khai, chạy thử, sửa lỗi và kiểm tra lại. Không dừng ở kế hoạch.

## Mốc 1 — Cảnh nhận chìa khóa số 17

1. Dùng empire-webqa ghi baseline một JSON cũ, cảnh giao thư, giọng, SRT và luồng export. Tìm lệnh test thực tế trong repo. Tạo fixture JSON hợp lệ theo schema hiện hành cho cảnh khách đưa chìa khóa số 17 cho nhân vật chính, sau đó nhân vật chính dùng nó mở tủ 17. Dùng nhân vật nguyên bản và đạo cụ hợp lệ. Câu thử “Tôi đưa tay nhận chìa khóa. Tôi mở tủ số mười bảy.” Đặt tiếp xúc ở từ “nhận”, tủ bắt đầu mở ở “mở”.
2. Dùng empire-timing và empire-acting. Viết test trước, sửa xử lý Unicode và đồng bộ cue, tổng quát hóa trạng thái đạo cụ. Hiển thị tay chạm, đổi chủ, tra khóa, xoay và mở cánh tủ. Nếu chưa có cảnh hoặc asset thì bổ sung tối thiểu trong engine hiện tại. Giữ tương thích các dự án cũ, giọng cũ, footage, Long, Shorts, import/export và SRT. Không thay giọng mặc định hay tự thêm dịch vụ trả phí.
3. Dùng empire-camera và empire-edit cho góc cận hai tay, cảnh phản ứng và âm khóa. Không để zoom thay cho chuyển động cơ thể. Một nguồn thời gian cho hình, tiếng, phụ đề. Với fixture có mốc từ chính xác, kiểm tra tiếp xúc lệch tối đa một frame so với cue đã định. Báo riêng phần có thời gian ước lượng.
4. Dùng empire-webqa và empire-review kiểm tra cả Preview lẫn file xuất. Lưu ảnh trước, đúng và sau tiếp xúc, cảnh tủ mở và clip xem thử. Kiểm tra tua ngược và phát lại. Sửa lỗi rồi chạy lại. Nếu môi trường thiếu codec, trình duyệt hoặc giọng, ghi rõ phần chưa xác minh và tiếp tục các test độc lập.

## Mốc 2 — Mở rộng có kiểm soát

Sau khi mốc 1 đạt, dùng empire-three thử lại cùng cảnh qua renderer 3D tùy chọn, giữ đường 2D cũ. So thời gian tải, tốc độ xuất, độ rõ tiếp xúc và tính ổn định trước khi mở rộng. Tách các preset máy quay, âm thanh và QA thành module tái dùng. Tránh làm phình giao diện. Không sao chép tài sản tham chiếu hay tự chạy script cài đặt từ nguồn ngoài.

## Bàn giao

Commit theo từng mốc đã kiểm tra. Nếu có quyền push, mở PR triển khai vào main. Không tự merge, deploy production hay đăng YouTube. Báo bằng tiếng Việt gồm thay đổi, lệnh và kết quả test thật, JSON mẫu, link Preview nếu có, bằng chứng trước/sau, đường dẫn MP4 và lỗi còn tồn tại. Chỉ ghi đạt khi có bằng chứng. Tách rõ mốc đã hoàn thành và phần còn lại.
