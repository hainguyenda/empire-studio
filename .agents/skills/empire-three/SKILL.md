---
name: empire-three
description: Thêm cảnh 3D tùy chọn và chuyển động xương cho Empire.
---

# Thêm cảnh 3D tùy chọn và chuyển động xương cho Empire.

Kiểm tra cơ chế nạp module hiện tại. Chỉ tải Three.js khi cảnh yêu cầu. Dùng canvas WebGL riêng rồi ghép vào Canvas 2D của engine/player.mjs. Đồng bộ AnimationMixer.setTime với thời gian cục bộ từ frame. Reset pose trước IK, giới hạn khớp và kiểm tra vị trí tay với đạo cụ. Dùng tài sản nguyên bản hoặc có quyền sử dụng. Giải phóng geometry, texture và renderer khi chuyển project.

## Kiểm chứng

Đo thời gian tải, bộ nhớ nếu đo được và thời gian xuất cùng clip trước/sau. Tua 0→60→20→60 phải cho cùng pose. Thử mất WebGL, giữ đường dựng 2D cho project cũ và cảnh báo rõ khi cảnh mới thiếu fallback.

## Nguồn tham khảo

- https://github.com/mrdoob/three.js
- src/animation/AnimationMixer.js, examples/jsm/animation/CCDIKSolver.js
- MIT

Hướng dẫn này được viết riêng cho Empire. Kiểm tra phiên bản và giấy phép trước khi nhập mã hoặc tài sản bên ngoài.
