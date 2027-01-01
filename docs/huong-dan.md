# Hướng dẫn sử dụng và phát triển Nhà Mình

[← Giới thiệu dự án](../README.md)

[**Mở website Nhà Mình**](https://smart-home-3d-demo.vercel.app/) · [Mã nguồn GitHub](https://github.com/shirmtry/smart-home-3d-demo) · [Tạo kho từ mẫu](https://github.com/shirmtry/smart-home-3d-demo/generate)

Trang `/` giới thiệu giải pháp cho khách hàng: không gian sống, điều chỉnh xem trước, kịch bản theo sinh hoạt, bốn mặt bằng, hướng cấu hình và biểu mẫu chuẩn bị yêu cầu tư vấn. Khách chọn loại nhà, diện tích, phạm vi, ưu tiên rồi tải yêu cầu TXT/JSON. Biểu mẫu tạo đề xuất tại máy; chưa gửi yêu cầu đến máy chủ hay đơn vị tư vấn. Chỉ các lựa chọn về căn nhà được lưu cục bộ, không lưu tên/số điện thoại.

Chọn **Khám phá nhà mẫu 3D** để vào `/demo.html`. Nhập **phòng khách 25 độ, phòng ngủ 30 độ** trong khung **Trợ lý ảo**, rồi mở **Nhiệt độ**. Có thể thử bằng micro hoặc chat tiếng Việt. Các liên kết như `/demo.html#climate` và `/demo.html#technical` mở đúng tab; logo đưa khách về trang giới thiệu.

![Nhà 4 tầng và nhiệt độ hiện tại của 7 vùng](tong-quan.png)

## Nhà 4 tầng

| Tầng | Bên trái | Bên phải | Khu phụ | Thiết bị |
| --- | --- | --- | --- | ---: |
| T4 | Sân thượng | Phòng giặt | Kho | 7 |
| T3 | Phòng làm việc | Phòng ngủ 3 | Phòng tắm | 8 |
| T2 | Phòng ngủ 1 | Phòng ngủ 2 | Phòng tắm | 12 |
| T1 | Phòng khách | Bếp | Hành lang chính | 21 |

- **Toàn cảnh** hiển thị bốn tầng và bảy nhãn nhiệt độ. Kéo để xoay, cuộn để thu phóng, bấm nhãn để chỉnh điều hòa. Viền xanh ngọc cho biết máy đang bật.
- **Theo tầng** hoặc **T1 / T2 / T3 / T4** đưa camera đến tầng đã chọn. Bấm **Tất cả** để quay về toàn cảnh. Dùng **Điều khiển** và **Cảm biến** để lọc điểm bấm. Khi bật **Giảm chuyển động**, camera chuyển ngay.
- **Mặt bằng** có bốn sơ đồ SVG. Chọn tầng rồi bấm vào biểu tượng để mở bảng điều khiển. Sơ đồ vẫn dùng được khi WebGL 2 không khả dụng, khi mất ngữ cảnh hoặc tải mô-đun 3D thất bại.
- **[Tách tầng](cutaway.png)** tách các tầng theo chiều cao và bỏ mặt ngoài để thấy nội thất.
- **Bản vẽ** mở bộ sáu tờ A3: mặt bằng đề xuất T1–T4, mặt cắt lõi thang và sơ đồ hệ thống thông minh. Mặc định ưu tiên kiến trúc; bật lớp thiết bị để xem vị trí đề xuất và chọn ký hiệu đến đúng thiết bị. Có tải SVG, CSV, PDF sáu trang và bộ HTML để in.

Ba kịch bản nhanh có tiến độ, có thể dừng hoặc hủy bằng lệnh trực tiếp.

| Kịch bản | Kết quả |
| --- | --- |
| Về nhà | Mở cửa, bật đèn phòng khách, đóng cửa sổ, bật điều hòa PN1 và TV, đóng cửa, bật điều hòa phòng khách, mở rèm PN1 |
| Đi ngủ | Đóng cửa và các cửa sổ có cảm biến, tắt TV và đèn mọi tầng, khóa cửa, đặt PN1 và PN2 ở chế độ ngủ 27°C, gió thấp |
| Ra khỏi nhà | Tắt 7 điều hòa, đèn, TV, quạt, camera, ổ cắm và máy giặt, đóng cửa sổ, đóng và khóa cửa chính |

## Bộ bản vẽ bố trí đề xuất

Mở phần **Không gian mẫu** trên trang giới thiệu, tab **Bản vẽ** trong nhà mẫu, hoặc mở [bộ độc lập](../public/drawings/index.html) / [PDF sáu trang](../public/drawings/nha-minh-bo-ban-ve.pdf). Các tờ SVG và bảng kê CSV nằm trong [public/drawings](../public/drawings); bản in dùng A3 ngang, tỷ lệ 100%, không lề. Mặt bằng tỷ lệ 1:50; mặt cắt tỷ lệ 1:100. Chạy `npm run drawings` để sinh lại SVG/HTML/CSV, hoặc `npm run drawings:pdf` để sinh cả PDF bằng Chrome/Edge tại máy. Có thể đặt `DRAWINGS_BROWSER` nếu trình duyệt nằm ở đường dẫn khác.

Phương án dùng kích thước sàn 12,86 × 7,68 m và khoảng tầng 3,82 m từ demo, bố trí mới lõi thang liên tục, sảnh, khu ướt xếp chồng, cửa, kính và nội thất. Mô hình 3D hiện tại vẫn là bố trí demo trước đó. Bảng kê phân biệt vị trí đề xuất trên mặt bằng với hotspot gốc của đủ 48 thiết bị. Đây là phương án tham khảo, chưa khảo sát và chưa phải hồ sơ thi công/đấu dây thực tế.

## Hệ thống đa vùng nhiệt độ

Mỗi vùng là một phòng với một cảm biến và một điều hòa. Phòng tắm, hành lang, kho và phòng giặt không có vùng riêng. Dùng thanh trượt **16–32°C**, nút **−1°C**, **+1°C**, **Tắt**, **Auto** hoặc chọn chế độ và tốc độ gió. Nhiệt độ trên nhãn là giá trị đo hiện tại. Số ở đầu trang 3D là trung bình bảy vùng. Độ ẩm lấy từ PN1.

![Đặt riêng nhiệt độ phòng khách và phòng ngủ 1 trong một câu](nhiet-do.png)

| ID vùng | Tên | Tầng | Cảm biến | Điều hòa |
| --- | --- | --- | --- | --- |
| `phong-khach` | Phòng khách | 1 | `temp-phong-khach` | `ac-phong-khach` |
| `bep` | Bếp | 1 | `temp-bep` | `ac-bep` |
| `phong-ngu-1` | Phòng ngủ 1 | 2 | `temperature` | `ac` |
| `phong-ngu-2` | Phòng ngủ 2 | 2 | `temp-phong-ngu-2` | `ac-phong-ngu-2` |
| `phong-lam-viec` | Phòng làm việc | 3 | `temp-phong-lam-viec` | `ac-phong-lam-viec` |
| `phong-ngu-3` | Phòng ngủ 3 | 3 | `temp-phong-ngu-3` | `ac-phong-ngu-3` |
| `san-thuong` | Sân thượng | 4 | `temp-san-thuong` | `ac-san-thuong` |

- Mặc định mục tiêu là 26°C. Khi đặt nhiệt độ, máy tự bật và chọn làm mát hoặc sưởi theo nhiệt độ hiện tại. Mỗi giây mô phỏng, nhiệt độ thay đổi khoảng 0,1°C đến khi đạt mục tiêu nếu cửa đóng. Ở 60×, một giây thực tương ứng 60 giây mô phỏng.
- Khi tắt máy hoặc chỉ chạy quạt, nhiệt độ trôi về môi trường. Nắng 32°C, mưa 26°C, nhiều mây 28°C và đêm 24°C. Mỗi tầng cao hơn cộng 0,5°C. Cửa sổ mở tăng trao đổi nhiệt. Thử **Giả lập cửa sổ mở** ở PN1 hoặc PN2 trong **Thiết bị**.
- Màu xanh biểu thị dưới 26°C, vàng từ 26 đến dưới 30°C, đỏ từ 30°C. Mở **Cài đặt → Môi trường** để đổi thời tiết và đồng thời cập nhật cảm biến mưa, nắng, độ sáng.
- Mỗi vùng có `currentTemp`, `targetTemp`, `acState`, `mode`, `program`, `fanSpeed`, `windowOpen` và `lastUpdated`. Chương trình gồm làm mát, sưởi, tự động, hút ẩm, quạt gió và ngủ. Hút ẩm mô phỏng làm mát, ngủ dùng tự động. Gió có bốn mức thấp, vừa, cao và tự động.

## Câu lệnh nhiệt độ mẫu

Nói hoặc gõ có dấu hay không dấu. **Phòng ngủ** khi không có số là **phòng ngủ 1**. Lệnh nhiệt độ cũ không nêu phòng cũng dùng vùng này. **Tắt phòng khách** điều khiển máy lạnh. Dùng **tắt đèn phòng khách** nếu cần tắt đèn. Giá trị ngoài 16–32°C hoặc một vế không hợp lệ sẽ làm cả câu bị từ chối.

| Mục đích | Câu mẫu |
| --- | --- |
| Đặt một phòng | Cho nhiệt độ phòng khách về 25 độ · Đặt phòng khách 25 độ · Phòng khách 25 độ · Set phòng khách 25 · Cho phòng khách xuống 25 độ |
| Số bằng chữ | Phòng khách hai mươi lăm độ · Bếp hai lăm độ · PN1 ba chục độ · Phòng ngủ 2 mười tám độ |
| Làm ấm hoặc mát | Làm ấm phòng ngủ lên 30 độ · Làm lạnh phòng khách xuống 22 độ · Phòng ngủ nóng quá, giảm xuống 24 · Phòng khách lạnh quá, tăng lên 28 |
| Chỉnh mục tiêu 2°C | Phòng khách nóng quá · Phòng ngủ lạnh quá · Làm cho phòng làm việc mát hơn |
| Nhiều vùng | Phòng khách 25 độ, phòng ngủ 30 độ · Phòng khách 25 còn phòng ngủ 30 · Đặt phòng khách 25 và phòng ngủ 30 · Phòng ngủ 1 24 độ, phòng ngủ 2 26 độ, phòng làm việc 25 độ |
| Theo tầng | Tầng 1 25 độ, tầng 2 27 độ · Cả tầng 1 về 26 độ · Đặt tầng 3 mát 24 độ · Lầu 2 25 độ |
| Cả nhà | Đặt tất cả về 26 độ · Cho cả nhà 25 độ · Tất cả phòng 26 · Mọi phòng 25 độ |
| Hỏi nhiệt độ | Nhiệt độ phòng khách bao nhiêu · Phòng ngủ đang bao nhiêu độ · Nhiệt độ tầng 3 · Cả nhà đang bao nhiêu độ · Kiểm tra nhiệt độ tất cả phòng |
| So sánh | Phòng nào nóng nhất · Phòng nào lạnh nhất |
| Máy lạnh | Tắt điều hòa phòng khách · Bật điều hòa phòng ngủ 1 · Điều hòa phòng làm việc chế độ sưởi · Phòng khách chế độ hút ẩm · Quạt gió phòng ngủ cao |
| Lệnh ghép | Phòng khách 25 độ và mở cửa sổ · Đặt phòng ngủ 26 rồi tắt đèn hành lang |
| Tạo quy tắc | Nếu phòng khách nóng hơn 30 thì bật điều hòa · Phòng nào trên 28 độ thì bật điều hòa · Nếu trời tối thì bật đèn phòng khách |

Các câu điều kiện tạo quy tắc trong **Automation**. Máy chỉ chạy khi điều kiện kích hoạt chuyển từ sai sang đúng. “Phòng nào trên 28 độ” tạo một quy tắc cho từng vùng. “Trời tối” dùng ngưỡng dưới 100 lx.

## Điều khiển và an ninh

- **Thiết bị** nhóm 48 thiết bị theo tầng và phòng, gồm 27 thiết bị điều khiển và 21 cảm biến. Tìm kiếm có hoặc không dấu, kết hợp lọc tầng và loại thiết bị. Cảm biến chỉ đọc. Dùng **Giả lập** để thay đổi dữ liệu đầu vào trong demo.
- **Automation** chạy trên máy khách, có 8 quy tắc mẫu, biểu mẫu tạo quy tắc, điều kiện AND/OR, chuỗi hành động, khoảng chờ, công tắc từng quy tắc và công tắc chung. Ba kịch bản **Về nhà**, **Đi ngủ**, **Ra khỏi nhà** dùng trigger `manual`, có tiến độ và nút dừng.
- **Lịch sử** giữ 200 sự kiện gần nhất theo thứ tự mới trước, có giờ mô phỏng, biểu tượng và nguồn. Thông báo ở góc màn hình tự đóng sau 4 giây. Nút **Xóa lịch sử** chỉ xóa nhật ký.
- **Cài đặt** có đồng hồ 1×, 10×, 60×, lịch theo ngày, geofence, thời tiết, giảm chuyển động và ẩn điểm điều khiển. Hai tùy chọn hiển thị được giữ sau khi tải lại; giảm chuyển động áp dụng cả camera và hiệu ứng giao diện. Trên điện thoại, thanh điều hướng nằm dưới màn hình.
- **Cảnh báo an ninh** hiện toàn màn hình đỏ và phát tiếng bíp lặp qua Web Audio khi có khói hoặc rò nước. Demo dừng kịch bản, hủy hành động đang đợi, tắt các tải điện và mở cửa sổ. **Xác nhận đã xử lý** dừng âm báo và đưa cảm biến nguy hiểm về bình thường. Tính năng này vẫn chạy khi tắt tất cả automation hoặc xóa quy tắc khói.

> Đây là mô phỏng để thử logic. Các hành động khi báo cháy hoặc rò nước chỉ minh họa yêu cầu của demo. Không dùng ứng dụng làm hệ thống bảo vệ hay hướng dẫn xử lý sự cố thực tế.

## Chạy tại máy

Dùng Node.js 24 hoặc Node.js 22 từ 22.12.0 trở lên trong nhánh 22. Mở terminal tại thư mục dự án:

```powershell
npm ci
npm run dev
```

Mở URL mà Vite in ra, thường là `http://localhost:5173/`. Dùng Ctrl+C để dừng. Gói font Be Vietnam Pro, Lucide và Three.js được đóng kèm với ứng dụng. Mô hình và các bề mặt được tạo bằng mã, không cần tải tệp GLB hay texture từ máy chủ ngoài.

## Danh sách thiết bị

| Khu vực | Thiết bị | ID | Kiểu | Mặc định |
| --- | --- | --- | --- | --- |
| T1 · Bếp | Cảm biến khói | `smoke` | `smoke` | Bình thường |
| T1 · Bếp | Cảm biến rò nước | `leak` | `leak` | Khô ráo |
| T1 · Bếp | Điều hòa bếp | `ac-bep` | `ac` | Tắt |
| T1 · Bếp | Cảm biến nhiệt độ bếp | `temp-bep` | `temperature` | 29°C |
| T1 · Hành lang chính | Đèn hành lang | `hallLight` | `light` | Tắt |
| T1 · Hành lang chính | Cửa chính | `door` | `door` | Đóng |
| T1 · Hành lang chính | Khóa cửa | `lock` | `lock` | Đã mở khóa |
| T1 · Hành lang chính | Camera an ninh | `camera` | `camera` | Đang nghỉ |
| T1 · Hành lang chính | Cảm biến cửa chính | `doorContact` | `contact` | Đóng |
| T1 · Hành lang chính | PIR hành lang | `pirHall` | `motion` | Không có người |
| T1 · Phòng khách | Đèn phòng khách | `light` | `light` | Tắt |
| T1 · Phòng khách | Cửa sổ | `window` | `window` | Đóng |
| T1 · Phòng khách | TV | `tv` | `tv` | Bật |
| T1 · Phòng khách | Quạt | `fan` | `fan` | Tắt |
| T1 · Phòng khách | Rèm cửa | `curtain` | `curtain` | Mở |
| T1 · Phòng khách | Ổ cắm thông minh | `plug` | `plug` | Tắt |
| T1 · Phòng khách | PIR phòng khách | `pirLiving` | `motion` | Không có người |
| T1 · Phòng khách | Cảm biến cửa sổ | `windowContact` | `contact` | Đóng |
| T1 · Phòng khách | Cảm biến ánh sáng | `lux` | `lux` | 320 lx |
| T1 · Phòng khách | Điều hòa phòng khách | `ac-phong-khach` | `ac` | Tắt |
| T1 · Phòng khách | Cảm biến nhiệt độ phòng khách | `temp-phong-khach` | `temperature` | 27°C |
| T2 · Phòng ngủ 1 | Đèn ngủ 1 | `lamp` | `light` | Bật |
| T2 · Phòng ngủ 1 | Cảm biến độ ẩm | `humidity` | `humidity` | 62% |
| T2 · Phòng ngủ 1 | Rèm phòng ngủ 1 | `curtainPN1` | `curtain` | Đóng |
| T2 · Phòng ngủ 1 | Cảm biến cửa sổ PN1 | `windowPN1` | `contact` | Đóng |
| T2 · Phòng ngủ 1 | PIR phòng ngủ 1 | `pirPN1` | `motion` | Không có người |
| T2 · Phòng ngủ 1 | Điều hòa phòng ngủ 1 | `ac` | `ac` | Bật |
| T2 · Phòng ngủ 1 | Cảm biến nhiệt độ phòng ngủ 1 | `temperature` | `temperature` | 26°C |
| T2 · Phòng ngủ 2 | Đèn ngủ 2 | `lamp2` | `light` | Tắt |
| T2 · Phòng ngủ 2 | Rèm phòng ngủ 2 | `curtainPN2` | `curtain` | Mở |
| T2 · Phòng ngủ 2 | Cảm biến cửa sổ PN2 | `windowPN2` | `contact` | Đóng |
| T2 · Phòng ngủ 2 | Điều hòa phòng ngủ 2 | `ac-phong-ngu-2` | `ac` | Tắt |
| T2 · Phòng ngủ 2 | Cảm biến nhiệt độ phòng ngủ 2 | `temp-phong-ngu-2` | `temperature` | 25°C |
| T3 · Phòng làm việc | Đèn làm việc | `deskLight` | `light` | Tắt |
| T3 · Phòng làm việc | Rèm làm việc | `curtainOffice` | `curtain` | Mở |
| T3 · Phòng làm việc | PIR làm việc | `pirOffice` | `motion` | Không có người |
| T3 · Phòng làm việc | Điều hòa phòng làm việc | `ac-phong-lam-viec` | `ac` | Tắt |
| T3 · Phòng làm việc | Cảm biến nhiệt độ phòng làm việc | `temp-phong-lam-viec` | `temperature` | 28°C |
| T3 · Phòng ngủ 3 | Đèn ngủ 3 | `lamp3` | `light` | Tắt |
| T3 · Phòng ngủ 3 | Điều hòa phòng ngủ 3 | `ac-phong-ngu-3` | `ac` | Tắt |
| T3 · Phòng ngủ 3 | Cảm biến nhiệt độ phòng ngủ 3 | `temp-phong-ngu-3` | `temperature` | 27°C |
| T4 · Kho | Đèn kho | `storeLight` | `light` | Tắt |
| T4 · Phòng giặt | Ổ cắm máy giặt | `washer` | `plug` | Tắt |
| T4 · Sân thượng | Đèn sân thượng | `roofLight` | `light` | Tắt |
| T4 · Sân thượng | Cảm biến mưa | `rain` | `rain` | Khô ráo |
| T4 · Sân thượng | Cảm biến nắng | `sunshine` | `sunshine` | Không nắng |
| T4 · Sân thượng | Điều hòa sân thượng | `ac-san-thuong` | `ac` | Tắt |
| T4 · Sân thượng | Cảm biến nhiệt độ sân thượng | `temp-san-thuong` | `temperature` | 31°C |

Hai tiếp điểm tầng 1 đồng bộ với cánh cửa tương ứng. Cửa sổ PN1 và PN2 dùng trạng thái mô phỏng của tiếp điểm. Giữ nguyên ID của toàn bộ 21 thiết bị cũ để đọc quy tắc đã lưu. Trong demo, khóa cửa sẽ đóng cánh cửa trước. Lệnh mở cửa chính cũng mở khóa. Ô gán thiết bị của ổ cắm cho phép đặt tên tải như “Bình nóng lạnh”. Camera chỉ mô phỏng `idle` và `recording`, không truy cập webcam.

## Cách thêm automation

Ví dụ bật quạt khi nhiệt độ vượt 30°C và có người ở phòng khách.

1. Mở **Automation → Thêm rule mới**. Nhập tên **Làm mát phòng khách**.
2. Trong **Khi**, chọn **Vùng nhiệt độ → T1 · Phòng khách → Nhiệt độ hiện tại → > → 30**. Giữ **Duy trì** ở 0 giây để chạy ngay khi vượt ngưỡng.
3. Bấm **+ Điều kiện**, chọn **Trạng thái → PIR phòng khách → Có người**. Chọn **Tất cả điều kiện (AND)** nếu thêm nhiều điều kiện bắt buộc, hoặc **Một trong các điều kiện (OR)** nếu chỉ cần một điều kiện đúng.
4. Trong **Thực hiện theo thứ tự**, chọn **Điều khiển → Quạt → Bật**. Có thể thêm **Chờ → 30 giây**, sau đó thêm **Điều khiển → Quạt → Tắt**. Nút × xóa dòng thêm vào.
5. Đặt thời gian chờ trước khi chạy lại, mặc định 5 giây. Nhấn **Lưu quy tắc**. Kiểm tra công tắc chung và công tắc của quy tắc đang bật.
6. Trong **Thiết bị**, chọn **Giả lập có người** ở PIR phòng khách rồi đổi cảm biến nhiệt độ phòng khách từ 27 lên 31 và rời ô nhập. Kiểm tra quạt và **Lịch sử**. Để thử lại, đưa nhiệt độ xuống 30 hoặc thấp hơn trước khi tăng.

Với quy tắc thủ công, chọn **Nhấn nút Chạy**, lưu rồi dùng **Chạy** trên thẻ quy tắc hoặc nói **chạy quy tắc** kèm tên. Nút thùng rác xóa một quy tắc. Tắt quy tắc hoặc công tắc chung sẽ hủy các bước đang chờ tương ứng.

## Danh sách automation mẫu

| Quy tắc | Sự kiện và điều kiện | Hành động |
| --- | --- | --- |
| Đèn tự bật khi có người + trời tối | PIR phòng khách phát hiện người, độ sáng < 100 lx | Bật đèn phòng khách |
| Tắt điều hòa khi cửa mở | Cửa chính hoặc cửa sổ chuyển sang mở | Tắt điều hòa PN1 theo quy tắc gốc và thông báo |
| Tắt đèn khi phòng trống 10 phút | PIR phòng khách liên tục `clear` 600 giây | Tắt đèn phòng khách và quạt. Có chuyển động thì hủy bộ đếm |
| Khóa cửa + tắt hết khi ra khỏi nhà | `geofence.exit` và cả bốn PIR đều trống | Khóa cửa, tắt thiết bị điện, đóng cửa sổ |
| Báo cháy khi cảm biến khói kích hoạt | Cảm biến khói chuyển sang `alarm` | Tắt điện, mở cửa sổ, báo động và thông báo đỏ |
| Hút ẩm khi độ ẩm > 80% | Độ ẩm vượt 80% khi trời không mưa | Bật điều hòa PN1 ở chế độ `dry` |
| Schedule buổi sáng | 07:00 mỗi ngày | Mở rèm, tắt đèn ngủ, bật đèn hành lang 5 phút rồi tắt |
| Schedule ban đêm | 23:00 mỗi ngày | Tắt đèn phòng khách, khóa cửa, bật điều hòa PN1 ở chế độ ngủ 27°C, gió thấp |

## Thử lịch, vị trí và cảm biến

- Nhấn giờ trên thanh trên cùng để vào **Cài đặt**. Chọn thứ và giờ, nhấn **Đặt giờ**. Lịch nhận `HH:MM` và `*:00` cho đầu mỗi giờ. Đặt 07:00 rồi chọn 60× để thấy đèn hành lang tắt sau khoảng 5 giây thật. **Đặt lại giờ** trở về giờ máy ở 1×. Đặt giờ nhảy đến phút đích, còn các khoảng chờ đo theo thời gian mô phỏng đã chạy.
- **Khoảng cách tới nhà** từ 0 đến 2.000 m. Dưới 100 m là **Đang ở nhà**, 100–500 m là **Vùng lân cận**, trên 500 m là **Đã rời nhà**. Từ nhà đi qua 500 m phát `geofence.exit`. Khi về dưới 100 m phát `geofence.enter`. Vùng giữa giữ trạng thái lần vượt ngưỡng gần nhất để tránh lặp. Hai nút nhanh đặt 0 hoặc 1.000 m.
- **Thời tiết** đặt độ sáng ở 900 lx khi nắng, 70 lx khi mưa, 320 lx khi nhiều mây và 12 lx ban đêm. Chọn **Đêm**, sau đó giả lập PIR phòng khách phát hiện người để thử bật đèn. Nút ngày/đêm trong 3D cũng đổi môi trường.
- Thử **Giả lập khói** hoặc **Giả lập rò nước** ở bếp với âm lượng phù hợp. Nhấn **Xác nhận đã xử lý** để kết thúc cảnh báo. Các tải điện vẫn tắt cho đến khi có lệnh mới.

## Giọng nói và chat

Nhấn micro, cấp quyền và nói sau khi thấy **Đang nghe**. Có thể nhập cùng câu vào ô chat. Hai cách dùng chung parser `vi-VN`, chấp nhận chữ không dấu. Hội thoại hiển thị nguồn và giờ mô phỏng. Nếu một vế của lệnh ghép không hợp lệ, parser từ chối cả câu.

| Mục đích | Câu mẫu |
| --- | --- |
| Điều khiển | Bật đèn hành lang · Mở rèm · Tắt ổ cắm · Khóa cửa chính · Mở khóa cửa · Bật camera |
| Truy vấn | Cửa chính đang mở không? · Nhiệt độ bao nhiêu? · Độ ẩm bao nhiêu? · Có ai trong phòng không? · Kiểm tra khói |
| Nhiều bước | Bật đèn và mở rèm · Tắt quạt rồi bật điều hòa 26 độ |
| Automation | Bật automation · Tắt automation · Chạy kịch bản về nhà · Chạy quy tắc Bữa tối |
| Đồng hồ | Đặt giờ 7h sáng · Đặt giờ 23:00 |

[Ảnh điều khiển hai vùng bằng giọng nói giả lập](lenh-giong-noi.png) · [Ảnh cửa sổ mở và điều hòa tự tắt](mo-cua-so.png)

## Kiến trúc và dữ liệu

- `src/data/` chứa tầng, thiết bị, vùng và kịch bản. `src/home.js` đồng bộ thiết bị với vùng, điều phối parser thiết bị cũ và `src/lib/tempNLU.js`. `src/lib/climateCommands.js` xử lý phản hồi, truy vấn và tạo rule từ hội thoại. `home.subscribe` phát sự kiện khi có thay đổi. `src/voice.js` chỉ gửi kết quả nhận dạng cuối cùng.
- `src/rules.js` chứa dữ liệu mẫu, điều kiện, kiểm tra cấu trúc và mô tả. `src/automation.js` lắng nghe sự kiện, xét lịch mỗi giây, xử lý các phút đã đi qua, bộ đếm liên tục, hành động chờ và cảnh báo. Trigger cảm biến chạy khi biểu thức chuyển từ sai sang đúng. Mỗi quy tắc có `lastTriggeredAt`, có thể đặt `cooldownSeconds` để hạn chế chạy lại.
- `src/builder.js` tạo biểu mẫu. `src/main.js` kết nối giao diện với engine. `src/devices-ui.js` quản lý thẻ và hotspot. `src/ui.js` dựng lịch sử, thông báo và âm báo.
- `src/model/mount.js` chờ khung có kích thước và khôi phục khi WebGL hoạt động lại. `view.js` tạo renderer, ánh sáng môi trường, camera và chiếu tọa độ; chỉ vẽ khi có thay đổi, tạm dừng khi đổi tab, ẩn trang hoặc dùng 2D. Camera dùng quỹ đạo nội suy trong `motion.js`, có quán tính và tôn trọng giảm chuyển động. Độ phân giải giảm trong lúc tương tác, thích ứng khi vẽ chậm, rồi khôi phục chi tiết khi dừng. Ánh sáng môi trường được sinh tại máy, tái tạo sau khôi phục WebGL và giải phóng cùng GPU/observer khi tháo. `apartment.js` và `kit.js` dựng căn hộ, gộp hình học tĩnh theo nhóm vật liệu để giữ độ nhám riêng của gỗ, tường và kim loại. `src/model/plans.js` dựng bốn SVG độc lập với Three.js. `src/climate-ui.js` nối bảy thẻ nhiệt độ với trạng thái dùng chung. `src/technical-drawings.js` sinh bản vẽ vector, bảng kê và bộ tài liệu in từ metadata tầng, thiết bị.
- `localStorage` dùng `smart-home-automations` cho danh sách quy tắc, `smart-home-enabled` cho công tắc chung, `smart-home-history` cho lịch sử và `smart-home-preferences` cho tùy chọn hiển thị. Quy tắc được kiểm tra kiểu, giá trị và ID duy nhất trước khi nạp. Mở lần đầu có 8 quy tắc. Danh sách đã xóa hết vẫn rỗng sau khi tải lại. **Đặt lại toàn bộ** có bước xác nhận và khôi phục dữ liệu mẫu, thiết bị, đồng hồ, xóa lịch sử, hội thoại, tùy chọn hiển thị và quy tắc tự tạo.

## Cách thêm zone mới

1. Thêm tên phòng vào đúng tầng trong `src/data/floors.js` nếu cần. Trong `src/data/zones.js`, thêm một lời gọi `zone(id, name, floor, short, aliases, windowIds, initial)`. Dùng ID duy nhất, tên phòng trùng metadata tầng và ID cửa sổ hoặc tiếp điểm đã khai báo. Không có cửa thì dùng `[]`.
2. Trong `src/data/devices.js`, thêm tọa độ vào `mounts[id]` theo thứ tự điều hòa 3D, điều hòa 2D, cảm biến 3D, cảm biến 2D. Vòng lặp sẽ tạo hai thiết bị. Lớp 3D đặt máy theo tọa độ cục bộ của tầng.
3. Bổ sung hình học, vị trí nhãn và vùng màu tương ứng trong `src/model/apartment.js`, `view.js` và `plans.js`. Cập nhật số lượng, kịch bản và test. Kiểm tra các tầng ở cả hai chế độ.
4. Muốn thêm bí danh, thêm chuỗi vào `aliases` của vùng. Parser ưu tiên cụm dài nhất. Mẫu câu mới nằm ở `parseClause` hoặc `conditional` trong `src/lib/tempNLU.js`. Nếu thêm loại lệnh, cập nhật `runClimateCommands` và thêm câu đúng, câu phủ định, câu ghép trong `tests/tempNLU.test.js`.

## Cách thêm thiết bị

1. Thêm mục có ID duy nhất vào `devices` trong `src/data/devices.js`. Hàm `device` nhận tên, kiểu, phòng, biểu tượng, tọa độ 3D, vị trí phần trăm trên SVG, trạng thái đầu, bí danh và tùy chọn. Khóa đối tượng trở thành `id`. Tên chuẩn được tự thêm vào `voiceAliases`.

```js
kitchenLight: device('Đèn bếp', 'light', kitchen, 'bulb', [.45, 2.5, -.7], [51, 54], false, ['den phong bep']),
```

2. Dùng `opening` cho cơ cấu mở/đóng. Với cảm biến, khai báo `sensor: true` và `states` theo thứ tự bình thường, kích hoạt hoặc dùng `meter(min, max, unit)`. Bổ sung nhãn mô phỏng và biểu tượng trong `src/devices-ui.js`, `src/icons.js` nếu cần.
3. Trong `createApartment` tại `src/model/apartment.js`, thêm hình học và hàm cập nhật cùng ID, chẳng hạn `kitchenLight: lightFixture(parts, .45, 2.5, -.7, .7)`. Tọa độ `position3D` và `position2D` dùng chung với bảng thiết bị. Kiểm tra cả hai chế độ.
4. Cập nhật kịch bản liên quan và kiểm thử trong `tests/`. Danh sách, parser, bộ tạo quy tắc và nhóm tải điện nhận thiết bị theo metadata.

## Cách thêm automation rule

Dùng biểu mẫu ở trên để tạo quy tắc cục bộ. Để chia sẻ quy tắc mặc định cho các bản sao mới, thêm phần tử vào mảng `seedRules()` của `src/rules.js`. Biểu mẫu hỗ trợ **Vùng nhiệt độ** cho cả trigger và điều kiện, với nhiệt độ hiện tại, mục tiêu và trạng thái máy. Chọn **Đặt nhiệt độ vùng** hoặc **Chế độ điều hòa vùng** để gửi hành động. Ví dụ sau đặt PN1 ở 25°C khi nhiệt độ vượt 30°C và có người.

```js
rule('warm-bedroom', 'Làm mát PN1 khi có người',
  { type: 'zone', zoneId: 'phong-ngu-1', field: 'currentTemp', op: '>', value: 30 },
  [state('pirPN1', 'motion_detected')],
  [
    { type: 'setZoneTarget', zoneId: 'phong-ngu-1', value: 25 },
    { type: 'setZoneMode', zoneId: 'phong-ngu-1', value: 'cool' },
  ]),
```

Dữ liệu seed chỉ áp dụng khi chưa có danh sách đã lưu hoặc khi đặt lại. Để thử seed mới mà vẫn giữ quy tắc đang dùng, mở một phiên trình duyệt riêng.

- **Trigger mới** cần nguồn sự kiện trong `src/automation.js`, kiểm tra và mô tả trong `src/rules.js`, cùng trường tương ứng của `src/builder.js`. Hiện có `time`, `sensor`, `device_state`, `geofence`, `manual`, `zone`.
- **Điều kiện mới** cần cập nhật `conditionsMet`, `predicateText`, `validRule` và biểu mẫu. Hiện có số, trạng thái, khoảng giờ qua nửa đêm, ngày trong tuần, vị trí, vùng nhiệt độ và thời tiết.
- **Hành động mới** cần cập nhật `act`, `actionText`, `validRule`, biểu mẫu và kiểm thử. Hiện có `setZoneTarget`, `setZoneMode`, `set`, `value`, `scene`, `notify`, `delay`, `shutdown` và `alarm` dành cho cảnh báo.

## Test, build và triển khai

```powershell
npm test
npm run build
npm run preview -- --port 4173 --strictPort
```

Mở `http://localhost:4173/`. Kiểm thử Node bao gồm parser, Web Speech giả lập, thiết bị, kịch bản, cả 6 trigger, điều kiện, giới hạn lặp, lưu trữ, cảnh báo và fallback. Để kiểm tra giao diện, thử 360, 768 và 1280 px trong DevTools. Mở từng tab, chọn hotspot, tạo quy tắc rồi tải lại. Với Chrome khởi chạy bằng `--disable-webgl`, mở một điểm trên sơ đồ 2D và đối chiếu **Thiết bị**.

Kho mẫu dùng nhánh `main` cho production. Khi tạo kho riêng, chọn **Use this template**, sao chép kho mới rồi thay tên, logo và các liên kết. Trên Vercel, chọn **Add New → Project**, nhập kho mới và giữ cấu hình Vite với lệnh `npm run build` và đầu ra `dist/`. Nếu đã đăng nhập và liên kết đúng dự án, chạy `vercel --prod --yes`. Kiểm tra URL production và các tệp `/assets/` sau khi hoàn tất. Ứng dụng không cần biến môi trường hay khóa API.

## Giới hạn

- Nhiệt độ là mô phỏng theo thời tiết và cửa sổ, chưa nối cảm biến thật. Mô hình chưa tính công suất thực tế hoặc ảnh hưởng của tốc độ gió lên trao đổi nhiệt.
- NLU dựa trên mẫu câu, từ khóa và bí danh, chưa dùng LLM. Mục tiêu nhập bằng lời hoặc chat là số nguyên. Mỗi câu được xử lý độc lập.

- Web Speech API cần HTTPS hoặc localhost, quyền micro, trình duyệt tương thích và có thể cần mạng. Dịch vụ nhận dạng của trình duyệt có thể gửi âm thanh đến máy chủ. Có thể dùng chat khi thiếu micro hoặc dịch vụ giọng nói.
- Geofence dùng thanh trượt giả lập, không dùng GPS thật. Cảm biến, thời tiết, ổ cắm, khóa và camera đều là dữ liệu mô phỏng. Chưa kết nối thiết bị IoT thật.
- Đồng hồ mô phỏng, trạng thái thiết bị, hội thoại và bước chờ chỉ nằm trong phiên trang. Tải lại sẽ khôi phục giờ máy. Đóng trang sẽ dừng automation. Trình duyệt có thể làm chậm hẹn giờ ở tab nền hoặc chặn âm thanh đến khi người dùng tương tác.
- Quy tắc và nhật ký được lưu riêng trên từng trình duyệt, theo từng địa chỉ. Khi bộ nhớ trang bị chặn, dữ liệu chỉ tồn tại trong phiên.
- Đồ họa 3D cần WebGL 2. Bật tăng tốc phần cứng hoặc dùng sơ đồ SVG nếu thiết bị không hỗ trợ. Chi tiết lỗi được ghi trong Console.
