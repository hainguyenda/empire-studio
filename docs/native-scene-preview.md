# Mốc 1: Dựng cảnh tương tác từ JSON

Trong **Làm phim**, bấm **Thử JSON · Taxi** rồi **Phát**. Sau đó bấm **Thử JSON · Xe van**: đổi người, xe và bối cảnh nhưng giữ nguyên danh sách hành động. Hai mẫu nằm trong `samples/native-taxi.json` và `samples/native-van.json`. Cũng có thể tải file JSON và mở bằng **Mở JSON**. Không cần tải clip, giọng đọc hay dùng API. Hãy xem không tiếng, không phụ đề trước.

## Sửa JSON mẫu

- `params.location`: `city_block` hoặc `market_square`.
- `params.vehicle.model`: `taxi` hoặc `van`. Giữ nguyên mã xe, hoặc cập nhật mọi `target` khi đổi mã.
- `params.actors`: chọn mẫu người `mina`, `noah`, `linh`. Một vai bắt đầu ở `curb`, vai còn lại ở `driver`.
- Danh sách `params.actions` chạy tuần tự trong một cảnh. `run_to` chạy tới cửa xe; `enter_vehicle` tự mở cửa, cúi vào ghế khách rồi đóng; `drive_off` chỉ chạy khi tài xế và khách đã vào đúng chỗ. `weight` từ 0,5 đến 5 định phần thời gian của từng bước so với các bước còn lại, không phải số giây.
- Nếu chọn sai người, mã xe, ghế hoặc thứ tự, mục kiểm tra sẽ chỉ ra bước lỗi và không xuất cảnh đó.

Bản mốc 1 chỉ chứng minh tương tác hai vai với một phương tiện trong một cảnh. Chưa hỗ trợ thêm ghế, ra xe, nhiều phương tiện chung khung hoặc tự phân cảnh cả kịch bản. Mẫu là khung ngang; bố cục dọc và đồng bộ giọng không thuộc mốc kiểm này. Cảnh và dự án cũ vẫn dùng luồng V10.

## Mốc 2: Nối cảnh không mất vai

Mở **Thử JSON · Cắt cảnh**, bấm **Phát**. Mẫu `samples/native-continuity.json` có ba đoạn: chạy tới cửa (toàn cảnh), mở cửa và ngồi (góc gần), giữ nguyên vị trí người và xe rồi lái đi (toàn cảnh).

- Cảnh đầu khai báo người, xe, bối cảnh và mã `params.sequence`.
- Cảnh kế tiếp giữ cùng `sequence` và đặt `continue: true`. Không khai báo lại người, xe hoặc bối cảnh. Cảnh nối tiếp phải đứng ngay sau cảnh hợp lệ cùng chuỗi.
- `camera: "wide"` hoặc `"door_detail"` chọn góc mà không thay vị trí trong cảnh. `hold` giữ nguyên tư thế/vị trí trước hành động tiếp theo.
- Kéo qua lại hoặc chỉ xuất chương sau vẫn lấy trạng thái từ đầu chuỗi đầy đủ. Mốc này nối **giữa các hành động đã hoàn tất**, chưa hỗ trợ cắt giữa lúc đang mở cửa hoặc đang lên xe.

## Mốc 3: Đến địa điểm mới, xuống xe và đi tiếp

Trong **Làm phim**, mở **Thử JSON · Xuống xe**. Mẫu `samples/native-arrival.json` đưa cùng một chiếc taxi từ đường phố đến chợ. Không cần video nguồn.

- Sau `drive_off`, cảnh liền sau cùng chuỗi bắt đầu bằng `arrive_at` với vai tài xế, cùng mã xe và `location` là điểm đến khác. Xe ra khỏi khung cũ rồi đi vào khung mới; đây là cắt cảnh, không mô phỏng toàn bộ tuyến đường.
- `exit_vehicle` dành cho đúng hành khách đang ngồi. Xe phải dừng hẳn; app mở cửa, đưa khách xuống rồi đóng cửa. Ghế sau trống và tài xế vẫn ở nguyên vị trí.
- `walk_away` đưa người vừa xuống rời cửa xe. Hai hành động cần góc toàn cảnh (`arrive_at` và `walk_away`) được kiểm ngay trong JSON.
- Tìm nhanh: xuất riêng chương **Đến chợ** vẫn giữ đúng người, ghế, xe và điểm đến từ chương đầu. Chỉ hỗ trợ hai người và một xe trong mẫu này.
