# Kiểm tra bản hoàn thiện — 01/01/2027

Đã kiểm tra bản build production tại máy, bằng Chrome headless với WebGL 2 phần mềm và một phiên buộc tắt WebGL.

## Kết quả

- 208/208 kiểm thử Node đạt; `npm run build` thành công, xuất cả landing page và nhà mẫu riêng.
- Trang `/` là landing page dành cho khách; `/demo.html` là nhà mẫu tương tác. Đã thử liên kết đi/về và các đường dẫn mở trực tiếp đúng tab.
- Landing không khởi tạo 3D. Các kịch bản xem trước, tăng/giảm nhiệt độ, ánh sáng, đổi mặt bằng và dialog phóng to đều hoạt động.
- Luồng cấu hình: chọn gói → giữ thông tin diện tích/loại nhà → chọn ưu tiên → tạo đề xuất → tải TXT/JSON → chỉnh lại làm vô hiệu bản cũ → khôi phục lựa chọn sau tải lại. Tên/số điện thoại không được lưu cục bộ hoặc gửi đi.
- Landing không tràn ngang ở 320, 360, 390, 430, 660, 760, 768, 820, 1024, 1280, 1440 và 1920 px. Đã kiểm tra menu di động bằng chuột và bàn phím; Escape đóng và trả focus.
- Bốn mặt bằng mới có lõi thang liên tục, sảnh, cửa mở, kính, nội thất, diện tích và khu ướt xếp chồng. Kiểm thử xác nhận kích thước khép kín, phòng không chồng lấn và đều có đường tới thang.
- 3D: toàn cảnh, xoay, thu/phóng, cutaway, T1–T4 và tâm bấm của đủ 48 điểm điều khiển.
- Luồng chức năng: chat nhiều vùng nhiệt độ, điều khiển máy lạnh, tạo quy tắc, lưu/tải lại, đặt lại, ba kịch bản và xác nhận cảnh báo.
- 2D dự phòng: bốn mặt bằng, đủ điểm bấm, chat, nhiệt độ, automation và lưu trữ khi Chrome bị tắt WebGL.
- Bảy tab không gây tràn trang tại 320, 360, 390, 660, 768, 921, 1024, 1280 và 1440 px.
- Không phát sinh lỗi JavaScript chưa xử lý trong các lượt kiểm tra trình duyệt. Lượt buộc tắt WebGL ghi thông báo chuyển 2D như dự kiến.
- Đổi sang tab khác dừng khung vẽ 3D; trở lại tiếp tục hoạt động. Mất/khôi phục ngữ cảnh WebGL chuyển qua 2D rồi về 3D thành công.
- Tùy chọn giảm chuyển động và ẩn điểm điều khiển được giữ sau khi tải lại. Tìm thiết bị không dấu kết hợp tầng/loại, trạng thái rỗng và liên kết từ bản vẽ hoạt động.
- Sáu SVG được trình duyệt đọc như XML hợp lệ; tải SVG, bộ HTML, chọn tờ và lớp bản vẽ hoạt động. Cả 48 ký hiệu có thể bấm; Enter/Space gọi đúng thiết bị.
- PDF mới có sáu trang A3 ngang; máy chủ trả về HTTP 200 với kiểu `application/pdf`. Bộ HTML độc lập có sáu trang SVG vector. Lệnh `npm run drawings:pdf` sinh lại SVG, HTML, CSV và PDF bằng trình duyệt cài tại máy.

## Các lỗi đã sửa

- Camera xoay, nhìn từ trên, thu phóng và đặt lại dùng chuyển động nội suy; có thể đổi đích khi đang chuyển động. Giảm chuyển động hoàn tất ngay và tắt quán tính.
- Vật liệu giữ các nhóm tường, gỗ, kim loại và kính; ánh sáng môi trường được sinh tại máy, không tải HDR từ bên ngoài. Khung xem, nhãn và nút điều khiển có giao diện ngày/đêm.
- Mô hình giảm từ 340.610 xuống 206.498 tam giác. Kiểm tra WebGL trực tiếp ghi nhận toàn cảnh giảm từ 255 xuống 163 lệnh vẽ/khung; tầng 1 từ 90 xuống 51. Đây là số lệnh vẽ trên Chrome SwiftShader, không phải phép đo FPS trên GPU thật.
- Toàn cảnh đứng yên, chế độ đêm đã ổn định và tab mô hình bị ẩn đều không phát sinh khung vẽ mới trong mẫu kiểm tra 1,3 giây. Camera khôi phục độ phân giải khi dừng.
- Đã thử thao tác đổi tầng/camera liên tiếp, giảm chuyển động và mất/khôi phục WebGL; giữ đủ 48 hotspot và tái tạo ánh sáng môi trường sau khôi phục.
- Khi kéo chuột để ngắt chuyển động camera, bóng ở chế độ từng tầng được khôi phục. Khi đổi kích thước, kích thước hotspot được đo lại kể cả lớp thiết bị đang ẩn.

- Thay đổi thông số thủ công hủy các bước kịch bản còn chờ.
- Hủy micro không báo thiếu lệnh; callback đến muộn hoặc kết thúc đồng bộ không làm kẹt trạng thái nghe.
- Quy tắc có giá trị sai, trường con null, ID trùng hoặc duy trì trigger không phù hợp bị từ chối trước khi khởi động engine.
- Cảnh báo chặn hành động tiếp theo bật điện, chạy kịch bản hoặc tạo khoảng chờ, kể cả cảnh báo phát sinh lồng trong một hành động.
- Renderer dừng khi bị ẩn, giảm tính lại vị trí nhãn và giải phóng tài nguyên khi tháo hoặc gặp lỗi vĩnh viễn.

## Chạy lại

```powershell
npm test
npm run drawings
npm run build
npm run preview -- --port 4175 --strictPort
```

Mở `/` để xem landing page, `/demo.html` để thử nhà mẫu và tab **Bản vẽ**; bộ tĩnh nằm ở `/drawings/index.html`, PDF mới ở `/drawings/nha-minh-bo-ban-ve.pdf`. Đường dẫn PDF cũ giữ tương thích và trả cùng bản mới. Khi thay phương án, chạy `npm run drawings:pdf` để xuất lại toàn bộ.

Nhận dạng giọng nói được kiểm tra bằng Web Speech giả lập; không xác nhận chất lượng micro hoặc dịch vụ nhận dạng ngoài trình duyệt. Bản vẽ là phương án bố trí mới trong kích thước sàn demo, chưa dựng lại vào mô hình 3D. Bảng kê phân biệt vị trí đề xuất và hotspot gốc; kích thước chưa khảo sát, chưa phải hồ sơ thi công. Biểu mẫu tư vấn chuẩn bị tệp tại máy, chưa có máy chủ thu lead. Ảnh không gian sống là hình minh họa.

Ảnh đã kiểm tra: [landing desktop](landing-page.png), [mặt bằng đề xuất](mat-bang-de-xuat.png).
