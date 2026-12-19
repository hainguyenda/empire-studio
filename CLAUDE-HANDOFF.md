# Empire Studio · 7 nguồn và hướng dẫn cho Claude Code

[Bản V11 để đối chiếu](https://github.com/hainguyenda/empire-studio/tree/d380521ac7f9786614a10e111e84dd752dd3256f) · [Tải mã nguồn ZIP](https://github.com/hainguyenda/empire-studio/archive/d380521ac7f9786614a10e111e84dd752dd3256f.zip) · [JSON thử tủ 17](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/samples/key17.json) · [PR #2](https://github.com/hainguyenda/empire-studio/pull/2)

## Yêu cầu cho Claude Code

Hãy trực tiếp cải thiện chất lượng phim do Empire Studio tạo ra. Tạo nhánh riêng từ commit `d380521ac7f9786614a10e111e84dd752dd3256f` của `hainguyenda/empire-studio` để so sánh công bằng. Không ghi đè nhánh `codex/empire-v11-production`, không merge, không đưa lên production. Đọc mã hiện có, giữ chức năng cũ và JSON tương thích. Mục tiêu là người xem nhận ra tiến bộ khi xem video. Ưu tiên diễn xuất toàn thân, tiếp xúc tay với đạo cụ, chuyển động có trọng lượng, ánh sáng, camera và âm thanh.

Dùng cùng samples/key17.json, FPS và kích thước cho cả hai phiên bản. Bản V11 đã có nhận chìa và mở tủ, lịch sản xuất và hỗ trợ cue tiếng Việt. Kiểm tra tay nhận chìa ở từ “nhận”, cửa bắt đầu mở ở từ “mở” và phản ứng khi thấy thư. Xuất MP4 trước và sau, ghép so sánh đồng bộ, lưu ảnh ở các mốc chạm. Chạy các lệnh bên dưới và kiểm tra phát, tua, lưu, mở lại, xuất MP4 trên trình duyệt. Báo kết quả thật, ghi rõ các bước chưa thực hiện được. Không đưa dữ liệu lịch riêng vào GitHub.

```bash
git clone https://github.com/hainguyenda/empire-studio.git
cd empire-studio
git switch -c claude/film-upgrade d380521ac7f9786614a10e111e84dd752dd3256f
node scripts/check-native-actions.mjs
node scripts/check-native-road.mjs
node tests/key17.mjs
node tests/production.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

## Bảy nguồn tham khảo

Đây là sáu kho mã và một trang chủ đề kiểm thử. Các hướng dẫn bên dưới được viết riêng cho Empire. Mã nguồn, trọng số, tài sản và giấy phép gốc nằm tại từng nguồn. Kiểm tra quyền sử dụng trước khi tích hợp.

1. [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) · [empire-acting](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-acting/SKILL.md)
2. [three.js](https://github.com/mrdoob/three.js) · [empire-three](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-three/SKILL.md)
3. [ShotDirector](https://github.com/UknowSth/ShotDirector) · [empire-camera](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-camera/SKILL.md)
4. [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) · [empire-edit](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-edit/SKILL.md)
5. [rea-video](https://github.com/JuneYaooo/rea-video) · [empire-review](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-review/SKILL.md)
6. [claude-video](https://github.com/bradautomates/claude-video) · [empire-timing](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-timing/SKILL.md)
7. [web-app-testing](https://github.com/topics/web-app-testing) · [empire-webqa](https://github.com/hainguyenda/empire-studio/blob/d380521ac7f9786614a10e111e84dd752dd3256f/.agents/skills/empire-webqa/SKILL.md)

## Nội dung đầy đủ của 7 skill

### Dàn hành động, chuyển đạo cụ và giữ liên tục giữa các cảnh Empire.

Theo luồng core/world-blocking.mjs → blocking-timeline.mjs → staging-contract.mjs → renderer. Mở rộng registry hiện tại với chìa khóa và hành động nhận. Kiểm tra cả schema, editor, prompt và lazy pack. Chia động tác thành nhìn, đưa tay, chạm, nắm, rút tay. Đặt điểm neo trên tay, chỉ đổi chủ một lần khi tiếp xúc. Dùng trạng thái theo frame để tua ngược được. Kiểm tra đường nhìn để tránh đạo cụ bị khuất.

#### Kiểm chứng

Dựng hai cảnh liên tiếp. Trước chạm chìa ở tay khách, sau chạm ở tay chính, cảnh tiếp theo vẫn đúng. Không nhân đôi, biến mất hoặc dịch chuyển tức thời. Test lại accept_letter và return_letter.

#### Nguồn tham khảo

- https://github.com/mromidev/claude-animated-shorts
- templates/bridge/story.ts, cast.ts, world.ts, build.ts
- MIT cho code và tài liệu. Loại trừ hình tham chiếu.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Thêm cảnh 3D tùy chọn và chuyển động xương cho Empire.

Kiểm tra cơ chế nạp module hiện tại. Chỉ tải Three.js khi cảnh yêu cầu. Dùng canvas WebGL riêng rồi ghép vào Canvas 2D của engine/player.mjs. Đồng bộ AnimationMixer.setTime với thời gian cục bộ từ frame. Reset pose trước IK, giới hạn khớp và kiểm tra vị trí tay với đạo cụ. Dùng tài sản nguyên bản hoặc có quyền sử dụng. Giải phóng geometry, texture và renderer khi chuyển project.

#### Kiểm chứng

Đo thời gian tải, bộ nhớ nếu đo được và thời gian xuất cùng clip trước/sau. Tua 0→60→20→60 phải cho cùng pose. Thử mất WebGL, giữ đường dựng 2D cho project cũ và cảnh báo rõ khi cảnh mới thiếu fallback.

#### Nguồn tham khảo

- https://github.com/mrdoob/three.js
- src/animation/AnimationMixer.js, examples/jsm/animation/CCDIKSolver.js
- MIT

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Thiết kế góc máy có chủ thể và tính liên tục cho Empire.

Đọc engine/worlds/film.mjs và chỗ player gọi shotCamera. Lập bảng shot có frame vào/ra, chủ thể, điểm nhìn, cỡ cảnh và lý do cắt. Với cảnh giao chìa khóa dùng toàn cảnh định vị, cận hai tay, phản ứng. Giữ hướng nhìn và trục hành động. Nội suy có easing theo frame. Giữ nguyên preset cũ nếu thiếu dữ liệu mới. Không cần checkpoint Wan hoặc GPU server.

#### Kiểm chứng

So ảnh hai phía điểm cắt. Hai tay và vật phải nằm trong vùng nhìn lúc chạm, không bị phụ đề che. Thử cả dọc và ngang nếu app hỗ trợ.

#### Nguồn tham khảo

- https://github.com/UknowSth/ShotDirector
- generate.py, wan/text2video.py
- Chưa xác minh giấy phép. Chỉ dùng ý tưởng và tự triển khai.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Tạo kho preset dựng phim và hậu kỳ theo frame trong Empire.

Thiết kế preset có id, mục đích, thời lượng, tham số, điều kiện dùng và ảnh mẫu. Bắt đầu với cận đạo cụ, nhấn âm khi chạm, cắt sang phản ứng. Dùng một timeline đã bake cho Preview, subtitle, core/mix.mjs và core/exporter.mjs. Quy đổi thời gian theo FPS dự án, tránh hardcode 1920×1080 hoặc 30 fps. Tái sử dụng trình phát để trích nhiều ảnh. Không đưa toàn bộ Workbench hay Remotion vào app chỉ để dùng preset.

#### Kiểm chứng

Tắt preset phải ra kết quả cũ. Đảm bảo âm chạm chỉ phát một lần, lời rõ, khung hình dọc không cắt mất vật. So thời điểm Preview và MP4.

#### Nguồn tham khảo

- https://github.com/Vincentwei1021/video-shotcraft
- gallery/api/library.json, references/workbench.md, assets/scripts/render-stills-fast.mjs
- Apache-2.0

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Phân tích video tham khảo và kiểm tra video Empire đã xuất.

Với file cục bộ được phép dùng, lập danh sách điểm cắt dự kiến từ timeline. Phân tích thumbnail theo thời gian, phối hợp thay đổi histogram và pixel, đối chiếu chuyển động nhanh và flash trước khi kết luận có cắt. Dùng cách trích ảnh theo timestamp của claude-video. Đọc PTS thực, không giả định FPS cố định. Không gửi video ra ngoài.

#### Kiểm chứng

Báo cáo từng cảnh gồm thời gian, kỳ vọng, quan sát, ảnh chứng minh, độ chắc chắn và cách sửa. Tách lỗi đã thấy khỏi nghi vấn. Phát hiện điểm cắt không chứng minh được diễn xuất. Xem đoạn chuyển động ở tốc độ thường.

#### Nguồn tham khảo

- https://github.com/JuneYaooo/rea-video
- rea_video/shots.py, rea_video/pipeline.py
- Apache-2.0 cho repo. Kiểm tra riêng model và tài sản.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Đồng bộ lời thoại và quyền sở hữu đạo cụ trong JSON Empire.

Đọc core/bake.mjs, align.mjs và blocking-timeline.mjs. Viết test thất bại trước khi sửa. Dùng chung chuẩn hóa NFC, chữ thường và lớp Unicode chữ, dấu kết hợp, số. Giữ dấu tiếng Việt và quy tắc tiếng Anh cũ cho dấu nháy, %. So sánh cả dạng decomposed. Kiểm tra “mở”, “mũ”, “đổ”, từ lặp lần hai và cue thiếu. Tôn trọng timestamp đã xác minh, đánh dấu timing ước lượng. Phân biệt LEAD của cảnh với frame tiếp xúc. Đo sai số do clamp .29–.73 và fallback .57 trước khi đổi hành vi.

#### Kiểm chứng

Trích frame MP4 tại mốc trước, đúng và sau tiếp xúc theo PTS. Báo sai lệch theo frame, tách lỗi tìm từ khỏi lỗi dựng hình. Giữ test tiếng Anh và SRT cũ.

#### Nguồn tham khảo

- https://github.com/bradautomates/claude-video
- skills/watch/scripts/frames.py
- MIT

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

### Kiểm thử hồi quy giao diện, JSON, Preview và xuất video Empire.

Dùng bộ test sẵn có trước. Mở app trên local hoặc Preview, nạp fixture cũ và mới, kiểm tra lỗi console, chọn giọng, tua, phát, lưu và mở lại JSON, xuất video. Ưu tiên locator theo role và trạng thái sẵn sàng thay vì sleep. Dùng window.renderFrame nếu được khởi tạo. Thử JSON lỗi và thiếu asset. Không gọi dịch vụ tốn phí khi chưa có cấu hình.

#### Kiểm chứng

Lưu bước tái hiện, browser, kích thước, ảnh và log khi lỗi. Kiểm tra MP4 có frame giải mã được, âm thanh và thời lượng đúng. Báo riêng fallback MediaRecorder. Không coi nút Export hoạt động là bằng chứng video đạt.

#### Nguồn tham khảo

- https://github.com/topics/web-app-testing
- https://github.com/segentic-lab/periscope-mcp
- https://github.com/20vision/web-app-browser-test-report-skill
- handlers/interactive.py, handlers/agent_speed.py và hướng dẫn báo cáo của 20vision
- Trang chủ đề gồm nhiều giấy phép. Periscope dùng AGPL, tự viết test Playwright độc lập.

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.

---

## Prompt triển khai ban đầu để đối chiếu

Các hạng mục đã làm trong V11 cần kiểm thử hồi quy trước khi bổ sung. Giữ nhánh Claude độc lập như yêu cầu đầu trang.

## Prompt triển khai Empire Studio

Dán toàn bộ phần dưới vào Codex trong repo hainguyenda/empire-studio trên nhánh có bộ skill này.

---

Hãy trực tiếp nâng cấp Empire Studio để JSON tạo được phim kể chuyện có hành động khớp lời thoại. Đọc AGENTS.md nếu có, kiểm tra git status, phiên bản mới nhất và toàn bộ bảy file .agents/skills/empire-*/SKILL.md. Nếu thiếu, báo chính xác đường dẫn. Tạo nhánh triển khai từ bản mới nhất có bộ skill, giữ các thay đổi đang có. Bản khảo sát ban đầu là 80e6f7e, luôn đối chiếu lại code hiện tại. Tự triển khai, chạy thử, sửa lỗi và kiểm tra lại. Không dừng ở kế hoạch.

### Mốc 1 — Cảnh nhận chìa khóa số 17

1. Dùng empire-webqa ghi baseline một JSON cũ, cảnh giao thư, giọng, SRT và luồng export. Tìm lệnh test thực tế trong repo. Tạo fixture JSON hợp lệ theo schema hiện hành cho cảnh khách đưa chìa khóa số 17 cho nhân vật chính, sau đó nhân vật chính dùng nó mở tủ 17. Dùng nhân vật nguyên bản và đạo cụ hợp lệ. Câu thử “Tôi đưa tay nhận chìa khóa. Tôi mở tủ số mười bảy.” Đặt tiếp xúc ở từ “nhận”, tủ bắt đầu mở ở “mở”.
2. Dùng empire-timing và empire-acting. Viết test trước, sửa xử lý Unicode và đồng bộ cue, tổng quát hóa trạng thái đạo cụ. Hiển thị tay chạm, đổi chủ, tra khóa, xoay và mở cánh tủ. Nếu chưa có cảnh hoặc asset thì bổ sung tối thiểu trong engine hiện tại. Giữ tương thích các dự án cũ, giọng cũ, footage, Long, Shorts, import/export và SRT. Không thay giọng mặc định hay tự thêm dịch vụ trả phí.
3. Dùng empire-camera và empire-edit cho góc cận hai tay, cảnh phản ứng và âm khóa. Không để zoom thay cho chuyển động cơ thể. Một nguồn thời gian cho hình, tiếng, phụ đề. Với fixture có mốc từ chính xác, kiểm tra tiếp xúc lệch tối đa một frame so với cue đã định. Báo riêng phần có thời gian ước lượng.
4. Dùng empire-webqa và empire-review kiểm tra cả Preview lẫn file xuất. Lưu ảnh trước, đúng và sau tiếp xúc, cảnh tủ mở và clip xem thử. Kiểm tra tua ngược và phát lại. Sửa lỗi rồi chạy lại. Nếu môi trường thiếu codec, trình duyệt hoặc giọng, ghi rõ phần chưa xác minh và tiếp tục các test độc lập.

### Mốc 2 — Mở rộng có kiểm soát

Sau khi mốc 1 đạt, dùng empire-three thử lại cùng cảnh qua renderer 3D tùy chọn, giữ đường 2D cũ. So thời gian tải, tốc độ xuất, độ rõ tiếp xúc và tính ổn định trước khi mở rộng. Tách các preset máy quay, âm thanh và QA thành module tái dùng. Tránh làm phình giao diện. Không sao chép tài sản tham chiếu hay tự chạy script cài đặt từ nguồn ngoài.

### Bàn giao

Commit theo từng mốc đã kiểm tra. Nếu có quyền push, mở PR triển khai vào main. Không tự merge, deploy production hay đăng YouTube. Báo bằng tiếng Việt gồm thay đổi, lệnh và kết quả test thật, JSON mẫu, link Preview nếu có, bằng chứng trước/sau, đường dẫn MP4 và lỗi còn tồn tại. Chỉ ghi đạt khi có bằng chứng. Tách rõ mốc đã hoàn thành và phần còn lại.

