# Nhà Mình · Smart Home 3D Demo

[**Mở căn hộ trên Vercel**](https://smart-home-3d-demo.vercel.app/) · [Mã nguồn GitHub](https://github.com/shirmtry/smart-home-3d-demo) · [Tạo kho từ mẫu](https://github.com/shirmtry/smart-home-3d-demo/generate)

Căn hộ mô phỏng chạy trong trình duyệt bằng JavaScript, Three.js, Vite và Web Speech API tiếng Việt. Để thử ngay, nhập **mở cửa sổ**. Cửa sổ mở, cảm biến cửa sổ đổi trạng thái, điều hòa tắt và **Lịch sử** ghi lại từng bước.

![Căn hộ với thiết bị, cảm biến và ba kịch bản](docs/tong-quan.png)

## Tính năng mới

- **3D** cho phép xoay, thu phóng, nhìn từ trên, đổi ngày đêm, phóng to và lọc lớp điều khiển hoặc cảm biến. Xanh biểu thị bình thường, vàng biểu thị hoạt động, đỏ biểu thị cảnh báo. Viền tím đánh dấu thiết bị liên quan đến automation.
- **Thiết bị** nhóm 21 thiết bị theo phòng, gồm 12 thiết bị điều khiển và 9 cảm biến. Cảm biến chỉ đọc. Dùng **Giả lập** để thay đổi dữ liệu đầu vào trong demo.
- **Automation** chạy trên máy khách, có 8 quy tắc mẫu, biểu mẫu tạo quy tắc, điều kiện AND/OR, chuỗi hành động, khoảng chờ, công tắc từng quy tắc và công tắc chung. Ba kịch bản **Về nhà**, **Đi ngủ**, **Ra khỏi nhà** dùng trigger `manual`, có tiến độ và nút dừng.
- **Lịch sử** giữ 200 sự kiện gần nhất theo thứ tự mới trước, có giờ mô phỏng, biểu tượng và nguồn. Thông báo ở góc màn hình tự đóng sau 4 giây. Nút **Xóa lịch sử** chỉ xóa nhật ký.
- **Cài đặt** có đồng hồ 1×, 10×, 60×, lịch theo ngày, geofence, thời tiết, giảm chuyển động và ẩn điểm điều khiển. Trên điện thoại, thanh điều hướng nằm dưới màn hình.
- **Cảnh báo an ninh** hiện toàn màn hình đỏ và phát tiếng bíp lặp qua Web Audio khi có khói hoặc rò nước. Demo dừng kịch bản, hủy hành động đang đợi, tắt các tải điện và mở cửa sổ. **Xác nhận đã xử lý** dừng âm báo và đưa cảm biến nguy hiểm về bình thường. Tính năng này vẫn chạy khi tắt tất cả automation hoặc xóa quy tắc khói.
- **Sơ đồ SVG 2D** thay thế khung 3D khi thiếu WebGL 2, mất ngữ cảnh đồ họa hoặc tải mô-đun 3D thất bại. Cả hai chế độ dùng cùng 21 điểm bấm và bảng điều khiển.

> Đây là mô phỏng để thử logic. Các hành động khi báo cháy hoặc rò nước chỉ minh họa yêu cầu của demo. Không dùng ứng dụng làm hệ thống bảo vệ hay hướng dẫn xử lý sự cố thực tế.

## Chạy tại máy

Dùng Node.js 24 hoặc Node.js 22 từ 22.12.0 trở lên trong nhánh 22. Mở PowerShell tại thư mục dự án. Với kho tạo từ mẫu, thay đường dẫn bằng thư mục đã sao chép.

```powershell
Set-Location -LiteralPath 'D:\AFK_HOME\smart-home-3d-demo'
$env:NPM_CONFIG_CACHE = Join-Path $PWD '.local/npm-cache'
$env:TEMP = Join-Path $PWD '.local/tmp'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
New-Item -ItemType Directory -Force -Path $env:TEMP, $env:NPM_CONFIG_CACHE | Out-Null
npm ci
npm run dev
```

Mở URL mà Vite in ra, thường là `http://localhost:5173/`. Dùng Ctrl+C để dừng. Gói font Be Vietnam Pro, Lucide và Three.js được đóng kèm với ứng dụng. Mô hình và các bề mặt được tạo bằng mã, không cần tải tệp GLB hay texture từ máy chủ ngoài.

## Danh sách thiết bị

| Khu vực | Thiết bị | ID | Kiểu | Mặc định |
| --- | --- | --- | --- | --- |
| Phòng khách | Đèn phòng khách | `light` | `light` | Tắt, độ sáng 100% |
| Phòng khách | Cửa sổ | `window` | `window` | Đóng |
| Phòng khách | TV | `tv` | `tv` | Bật |
| Phòng khách | Quạt | `fan` | `fan` | Tắt, tốc độ 2/3 |
| Phòng khách | Rèm cửa | `curtain` | `curtain` | Mở |
| Phòng khách | Ổ cắm thông minh | `plug` | `plug` | Tắt, chưa gán tên tải |
| Phòng khách | PIR phòng khách | `pirLiving` | `motion` | `clear` |
| Phòng khách | Cảm biến cửa sổ | `windowContact` | `contact` | `closed` |
| Phòng khách | Cảm biến ánh sáng | `lux` | `lux` | 320 lx |
| Phòng ngủ | Điều hòa | `ac` | `ac` | Bật, 26°C, làm mát, gió vừa |
| Phòng ngủ | Đèn ngủ | `lamp` | `light` | Bật |
| Phòng ngủ | Cảm biến nhiệt độ | `temperature` | `temperature` | 26°C |
| Phòng ngủ | Cảm biến độ ẩm | `humidity` | `humidity` | 62% |
| Bếp | Cảm biến khói | `smoke` | `smoke` | `normal` |
| Bếp | Cảm biến rò nước | `leak` | `leak` | `dry` |
| Hành lang | Đèn hành lang | `hallLight` | `light` | Tắt |
| Hành lang | Cửa chính | `door` | `door` | Đóng |
| Hành lang | Khóa cửa | `lock` | `lock` | `unlocked` |
| Hành lang | Camera an ninh | `camera` | `camera` | `idle` |
| Hành lang | Cảm biến cửa chính | `doorContact` | `contact` | `closed` |
| Hành lang | PIR hành lang | `pirHall` | `motion` | `clear` |

Hai cảm biến tiếp điểm luôn đồng bộ với cánh cửa tương ứng. Trong demo, khóa cửa sẽ đóng cánh cửa trước. Lệnh mở cửa chính cũng mở khóa. Ô gán thiết bị của ổ cắm cho phép đặt tên tải như “Bình nóng lạnh”. Camera chỉ mô phỏng `idle` và `recording`, không truy cập webcam.

## Cách tạo automation

Ví dụ bật quạt khi nhiệt độ vượt 30°C và có người ở phòng khách.

1. Mở **Automation → Thêm rule mới**. Nhập tên **Làm mát phòng khách**.
2. Trong **Khi**, chọn **Cảm biến → Cảm biến nhiệt độ → > → 30**. Giữ **Duy trì** ở 0 giây để chạy ngay khi vượt ngưỡng.
3. Bấm **+ Điều kiện**, chọn **Trạng thái → PIR phòng khách → Có người**. Chọn **Tất cả điều kiện (AND)** nếu thêm nhiều điều kiện bắt buộc, hoặc **Một trong các điều kiện (OR)** nếu chỉ cần một điều kiện đúng.
4. Trong **Thực hiện theo thứ tự**, chọn **Điều khiển → Quạt → Bật**. Có thể thêm **Chờ → 30 giây**, sau đó thêm **Điều khiển → Quạt → Tắt**. Nút × xóa dòng thêm vào.
5. Đặt thời gian chờ trước khi chạy lại, mặc định 5 giây. Nhấn **Lưu quy tắc**. Kiểm tra công tắc chung và công tắc của quy tắc đang bật.
6. Trong **Thiết bị**, chọn **Giả lập có người** ở PIR phòng khách rồi đổi nhiệt độ từ 26 lên 31 và rời ô nhập. Kiểm tra quạt và **Lịch sử**. Để thử lại, đưa nhiệt độ xuống 30 hoặc thấp hơn trước khi tăng.

Với quy tắc thủ công, chọn **Nhấn nút Chạy**, lưu rồi dùng **Chạy** trên thẻ quy tắc hoặc nói **chạy quy tắc** kèm tên. Nút thùng rác xóa một quy tắc. Tắt quy tắc hoặc công tắc chung sẽ hủy các bước đang chờ tương ứng.

## Danh sách automation mẫu

| Quy tắc | Sự kiện và điều kiện | Hành động |
| --- | --- | --- |
| Đèn tự bật khi có người + trời tối | PIR phòng khách phát hiện người, độ sáng < 100 lx | Bật đèn phòng khách |
| Tắt điều hòa khi cửa mở | Cửa chính hoặc cửa sổ chuyển sang mở | Tắt điều hòa và thông báo |
| Tắt đèn khi phòng trống 10 phút | PIR phòng khách liên tục `clear` 600 giây | Tắt đèn phòng khách và quạt. Có chuyển động thì hủy bộ đếm |
| Khóa cửa + tắt hết khi ra khỏi nhà | `geofence.exit` và cả hai PIR đều trống | Khóa cửa, tắt thiết bị điện, đóng cửa sổ |
| Báo cháy khi cảm biến khói kích hoạt | Cảm biến khói chuyển sang `alarm` | Tắt điện, mở cửa sổ, báo động và thông báo đỏ |
| Hút ẩm khi độ ẩm > 80% | Độ ẩm vượt 80% khi trời không mưa | Bật điều hòa ở chế độ `dry` |
| Schedule buổi sáng | 07:00 mỗi ngày | Mở rèm, tắt đèn ngủ, bật đèn hành lang 5 phút rồi tắt |
| Schedule ban đêm | 23:00 mỗi ngày | Tắt đèn phòng khách, khóa cửa, bật điều hòa ở chế độ ngủ 27°C, gió thấp |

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

[Ảnh lệnh bật đèn với kết quả nhận dạng giả lập](docs/lenh-giong-noi.png) · [Ảnh cửa sổ mở và điều hòa tự tắt](docs/mo-cua-so.png)

## Kiến trúc và dữ liệu

- `src/home.js` định nghĩa thiết bị, tham số, kịch bản, parser và trạng thái. `home.subscribe` phát sự kiện khi có thay đổi. `src/voice.js` chỉ gửi kết quả nhận dạng cuối cùng.
- `src/rules.js` chứa dữ liệu mẫu, điều kiện, kiểm tra cấu trúc và mô tả. `src/automation.js` lắng nghe sự kiện, xét lịch mỗi giây, xử lý các phút đã đi qua, bộ đếm liên tục, hành động chờ và cảnh báo. Trigger cảm biến chạy khi biểu thức chuyển từ sai sang đúng. Mỗi quy tắc có `lastTriggeredAt`, có thể đặt `cooldownSeconds` để hạn chế chạy lại.
- `src/builder.js` tạo biểu mẫu. `src/main.js` kết nối giao diện với engine. `src/devices-ui.js` quản lý thẻ và hotspot. `src/ui.js` dựng lịch sử, thông báo và âm báo.
- `src/model/mount.js` chờ khung có kích thước và khôi phục khi WebGL hoạt động lại. `view.js` tạo renderer, camera và chiếu tọa độ. `apartment.js` và `kit.js` dựng căn hộ. Sơ đồ SVG có sẵn trong `index.html` nên vẫn hiển thị nếu mô-đun Three.js lỗi.
- `localStorage` dùng `smart-home-automations` cho danh sách quy tắc, `smart-home-enabled` cho công tắc chung và `smart-home-history` cho lịch sử. Mở lần đầu có 8 quy tắc. Danh sách đã xóa hết vẫn rỗng sau khi tải lại. **Đặt lại toàn bộ** có bước xác nhận và khôi phục dữ liệu mẫu, thiết bị, đồng hồ, xóa lịch sử, hội thoại và quy tắc tự tạo.

## Cách thêm thiết bị

1. Thêm mục có ID duy nhất vào `devices` trong `src/home.js`. Hàm `device` nhận tên, kiểu, phòng, biểu tượng, tọa độ 3D, vị trí phần trăm trên SVG, trạng thái đầu, bí danh và tùy chọn. Khóa đối tượng trở thành `id`. Tên chuẩn được tự thêm vào `voiceAliases`.

```js
kitchenLight: device('Đèn bếp', 'light', kitchen, 'bulb', [.45, 2.5, -.7], [51, 54], false, ['den phong bep']),
```

2. Dùng `opening` cho cơ cấu mở/đóng. Với cảm biến, khai báo `sensor: true` và `states` theo thứ tự bình thường, kích hoạt hoặc dùng `meter(min, max, unit)`. Bổ sung nhãn mô phỏng và biểu tượng trong `src/devices-ui.js`, `src/icons.js` nếu cần.
3. Trong `createApartment` tại `src/model/apartment.js`, thêm hình học và hàm cập nhật cùng ID, chẳng hạn `kitchenLight: lightFixture(parts, .45, 2.5, -.7, .7)`. Tọa độ `position3D` và `position2D` dùng chung với bảng thiết bị. Kiểm tra cả hai chế độ.
4. Cập nhật kịch bản liên quan và kiểm thử trong `tests/`. Danh sách, parser, bộ tạo quy tắc và nhóm tải điện nhận thiết bị theo metadata.

## Cách thêm automation rule

Dùng biểu mẫu ở trên để tạo quy tắc cục bộ. Để chia sẻ quy tắc mặc định cho các bản sao mới, thêm phần tử vào mảng `seedRules()` của `src/rules.js`. Ví dụ sau bật quạt khi nhiệt độ vượt 30°C và người dùng ở trong bán kính 100 m.

```js
rule('warm-home', 'Bật quạt khi nóng', sensor('temperature', 30, '>'),
  [{ type: 'location', inside: true, radius: 100 }],
  [set('fan', true), notify('Đã bật quạt')]),
```

Dữ liệu seed chỉ áp dụng khi chưa có danh sách đã lưu hoặc khi đặt lại. Để thử seed mới mà vẫn giữ quy tắc đang dùng, mở một phiên trình duyệt riêng.

- **Trigger mới** cần nguồn sự kiện trong `src/automation.js`, kiểm tra và mô tả trong `src/rules.js`, cùng trường tương ứng của `src/builder.js`. Hiện có `time`, `sensor`, `device_state`, `geofence`, `manual`.
- **Điều kiện mới** cần cập nhật `conditionsMet`, `predicateText`, `validRule` và biểu mẫu. Hiện có số, trạng thái, khoảng giờ qua nửa đêm, ngày trong tuần, vị trí và thời tiết.
- **Hành động mới** cần cập nhật `act`, `actionText`, `validRule`, biểu mẫu và kiểm thử. Hiện có `set`, `value`, `scene`, `notify`, `delay`, `shutdown` và `alarm` dành cho cảnh báo.

## Test, build và triển khai

```powershell
npm test
npm run build
npm run preview -- --port 4173 --strictPort
```

Mở `http://localhost:4173/`. Kiểm thử Node bao gồm parser, Web Speech giả lập, thiết bị, kịch bản, cả 5 trigger, điều kiện, giới hạn lặp, lưu trữ, cảnh báo và fallback. Để kiểm tra giao diện, thử 360, 768 và 1280 px trong DevTools. Mở từng tab, chọn hotspot, tạo quy tắc rồi tải lại. Với Chrome khởi chạy bằng `--disable-webgl`, mở một điểm trên sơ đồ 2D và đối chiếu **Thiết bị**.

Kho mẫu dùng nhánh `main` cho production. Khi tạo kho riêng, chọn **Use this template**, sao chép kho mới rồi thay tên, logo và các liên kết. Trên Vercel, chọn **Add New → Project**, nhập kho mới và giữ cấu hình Vite với lệnh `npm run build` và đầu ra `dist/`. Nếu đã đăng nhập và liên kết đúng dự án, chạy `vercel --prod --yes`. Kiểm tra URL production và các tệp `/assets/` sau khi hoàn tất. Ứng dụng không cần biến môi trường hay khóa API.

## Giới hạn đã biết

- Web Speech API cần HTTPS hoặc localhost, quyền micro, trình duyệt tương thích và có thể cần mạng. Dịch vụ nhận dạng của trình duyệt có thể gửi âm thanh đến máy chủ. Có thể dùng chat khi thiếu micro hoặc dịch vụ giọng nói.
- Geofence dùng thanh trượt giả lập, không dùng GPS thật. Cảm biến, thời tiết, ổ cắm, khóa và camera đều là dữ liệu mô phỏng. Chưa kết nối thiết bị IoT thật.
- Đồng hồ mô phỏng, trạng thái thiết bị, hội thoại và bước chờ chỉ nằm trong phiên trang. Tải lại sẽ khôi phục giờ máy. Đóng trang sẽ dừng automation. Trình duyệt có thể làm chậm hẹn giờ ở tab nền hoặc chặn âm thanh đến khi người dùng tương tác.
- Quy tắc và nhật ký được lưu riêng trên từng trình duyệt, theo từng địa chỉ. Khi bộ nhớ trang bị chặn, dữ liệu chỉ tồn tại trong phiên.
- Đồ họa 3D cần WebGL 2. Bật tăng tốc phần cứng hoặc dùng sơ đồ SVG nếu thiết bị không hỗ trợ. Chi tiết lỗi được ghi trong Console.
