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

## Phim thử liền mạch: Chìa khóa số 17

**Làm phim → Xem phim thử · Chìa khóa số 17** mở 17 cảnh liên tục, ba chương, từ một file JSON. Không cần tải video đầu vào. Phần dựng hình gồm một chuyến taxi hoàn chỉnh và chuỗi hoạt động tại cửa tiệm.

- Cảnh mở có thể khai báo `shop: {number, note, sign}` và cho khách bắt đầu ở `asleep`.
- Vai chính giữ chìa khóa qua các cảnh. `wake_up`, `inspect_key`, `try_lock`, `unlock_shop`, `raise_shutter`, `enter_shop`, `switch_light`, `read_note`, `turn_sign` dùng `target: "shop"`.
- App không cho mở cửa khi còn khóa, đọc ghi chú khi chưa bật đèn, hoặc dùng góc trong tiệm trước lúc nhân vật bước vào. Đèn và biển hiệu giữ nguyên trạng thái ở góc quay tiếp theo.
- Bản xem trực tiếp dựng hình từ `samples/key-17-native.json`. Phim bàn giao có giọng tiếng Anh và phụ đề được xuất cùng cảnh bằng file âm thanh và SRT khớp lời. Bản dựng vẫn là mẫu kỹ thuật, không phải tập GTA đã duyệt đăng.

## G01: Ba Short có cảnh dựng sẵn trong app

Trên Preview, dùng hộp **Thử cảnh GTA** để mở **S1 · Xe gặp rào chắn**, **S2 · Taxi, giá cước** hoặc **S3 · Quay lại giúp bác tài**. JSON tương ứng: `samples/g01-s1-native.json`, `samples/g01-s2-native.json`, `samples/g01-s3-native.json`.

Cả ba dùng cảnh `world_road_story`, vẽ trực tiếp trong khung dọc. Mỗi chuỗi khai báo một lần địa điểm, xe và vai. Cảnh tiếp theo chỉ cần mã chuỗi, tên hành động và `continue: true`. Sai thứ tự hoặc thay người/xe giữa chuỗi sẽ báo lỗi thay vì tự đổi cảnh. Tư liệu là hình hoạt họa nguyên bản, không lấy footage hoặc tài nguyên từ GTA.

Các cảnh trong app đã có chuyển động từ JSON. Các mẫu không đính kèm giọng, MP4 hay trạng thái duyệt đăng. Không phải video dài G01.

### Hình bản mẫu cho G01

Ba mẫu G01 mặc định dùng `setup.look: "cinematic"`. Canvas vẽ lại bố cục, nhân vật, nét màu và góc của các bản mẫu bằng mã hình học, không phát MP4, không cần gắn tư liệu. Ở chế độ này, app kiểm đúng người, xe và bối cảnh của bản mẫu. Chọn `look: "graphic"` nếu muốn dùng bộ nhân vật và xe khác. Sửa trực tiếp kịch bản không xóa bản nháp cũ: các mẫu hình gốc có mã dự án riêng.
