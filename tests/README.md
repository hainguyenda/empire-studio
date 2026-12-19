# Empire Studio V11 Preview

Mở **Lịch sản xuất** dưới hai nút Video dài và Short. Nạp tệp lịch riêng qua **Mở lịch JSON**. Chọn tuần và video, bấm **Mở dự án**. Có thể mở lại lịch ở phiên sau. Ứng dụng ưu tiên dự án đã lưu cùng mã. Lưu JSON riêng trước khi dọn dữ liệu trình duyệt. MP4 cục bộ không nằm trong tệp JSON.

Tệp có version bằng 1 và items là mảng. Mỗi mục có id dạng G01-Long hoặc G01-S1, game, date, time, week, duration, title, condition, notes, script, sourceTitle, lines và project tùy chọn. Mỗi phần tử lines có title, visual và text. Project có sẵn được ưu tiên. Nếu thiếu, ứng dụng tạo bản nháp. Gắn MP4 có quyền sử dụng hoặc thay cảnh giữ chỗ, soạn lời EN còn thiếu và kiểm tra thời lượng sau khi có giọng. Mục kiểm tra không tự đăng hay xác nhận quyền sử dụng.

Thử **Chìa khóa · Tủ 17** trong nhóm tập mẫu. Mở lại sau khi tua để kiểm tra chìa khóa đổi chủ và cánh tủ. Đổi params.shot thành wide để xem toàn cảnh hoặc params.perspective thành false để dùng phép chiếu song song. keySound=false tắt âm chạm. Âm chạm sử dụng đường mix có track âm thanh của app.

Chạy từ thư mục gốc với Node 22 trở lên

    node scripts/check-native-actions.mjs
    node scripts/check-native-road.mjs
    node tests/key17.mjs
    node tests/production.mjs
    node tests/production.mjs /path/to/private-plan.json

Không commit lịch hoặc lời thoại riêng tư. Kiểm tra thủ công chuyển dự án, xuất với audio thật, xem lại từng MP4 và so với phụ đề trước khi phát hành.
