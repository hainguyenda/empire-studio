# Empire Studio V10 Preview — thử quy trình trên bản thử

- Mở **Làm phim**. Bấm **Thử mẫu MP4** để tạo bản thử riêng bằng hình vector gốc của dự án. Không dùng mẫu này để đăng và không ghi đè phim cũ.
- Với phim của anh: ở câu muốn thay hình, mở **Dùng clip MP4 cho cảnh này**, chọn tệp, chỉnh từ giây/đến giây và khung hình rồi bấm **Áp dụng điểm cắt**. Tệp tối đa 250 MB, tối đa 4K. MP4 gốc được tắt tiếng; giọng đọc/phụ đề vẫn thuộc dự án.
- **Lưu JSON** chỉ lưu điểm cắt và mã nhận diện. Khi mở trên trình duyệt khác, bấm **Gắn lại tệp gốc** và chọn đúng tệp. Hai tệp trùng tên không thay nhau được. Tệp mẫu tải về và tệp người dùng đều được lưu tại trình duyệt, không có dịch vụ tải lên để dựng.
- Mục **Giọng đọc → File của bạn** có lựa chọn SRT tiếng Anh của đúng bản thu. Lời và thời gian phải khớp; nếu sai, app không xuất thầm một video không tiếng. Nếu chỉ có WAV/MP3, app vẫn có chức năng tự căn cũ; nghe kiểm lại trước khi dùng.
- Khi xuất, nếu cảnh MP4 thiếu tệp hoặc đoạn cắt ngắn hơn cảnh, app báo chỗ cần sửa thay vì âm thầm đổi sang hoạt hình hoặc xuất khung đen. Xuất cảnh MP4 cần trình duyệt hỗ trợ WebCodecs/H.264. Windows là bước kiểm riêng.
- Mốc nghiệm thu ứng dụng không phải ngày đăng. V9.1 vẫn là bản chính; không đăng video thật từ bản thử.
