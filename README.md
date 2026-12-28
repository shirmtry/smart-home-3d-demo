# Nhà Mình · Smart Home 3D

## Demo trực tuyến

[**Mở căn hộ trên Vercel**](https://smart-home-3d-demo.vercel.app/) · [Mã nguồn trên GitHub](https://github.com/shirmtry/smart-home-3d-demo) · [Tạo kho từ mẫu](https://github.com/shirmtry/smart-home-3d-demo/generate)

Để thử giọng nói, hãy mở bản Vercel bằng trình duyệt hỗ trợ Web Speech API, nhấn **Nhấn để nói**, cấp quyền micro và nói **bật đèn**. Tính năng này cần HTTPS hoặc `localhost`. Bản Vercel có sẵn HTTPS nên bạn có thể thử ngay trên máy tính hoặc điện thoại.

Bạn có thể xoay căn hộ 3D, điều khiển từng thiết bị, nhập lệnh tiếng Việt hoặc chạy một chuỗi hành động bằng một lần nhấn. Ứng dụng mô phỏng các thiết bị ngay trong trình duyệt.

## Ảnh minh chứng

![Tổng quan](docs/tong-quan.png)

Lệnh **bật đèn** làm sáng đèn đứng cạnh sofa. Số thiết bị hoạt động tăng từ 3 lên 4.

![Lệnh giọng nói](docs/lenh-giong-noi.png)

Khi nhập **mở cửa sổ** vào ô chat, hai cánh cửa sổ bên trái mở vào trong.

![Mở cửa sổ](docs/mo-cua-so.png)

## 1. Tính năng và phạm vi

- Sáu thiết bị ở phòng khách, phòng ngủ và lối vào. Mỗi biểu tượng trên mô hình mở bảng tên, phòng, trạng thái và công tắc.
- Mô hình cho phép kéo để xoay, thu phóng, nhìn từ trên, đổi ngày đêm và phóng to vùng xem. Góc nhìn ban đêm chỉ thay đổi ánh sáng môi trường.
- Tin nhắn và micro dùng chung bộ phân tích lệnh. Trợ lý hiển thị câu nhận được và kết quả. Biểu tượng sóng âm trong tin nhắn đánh dấu câu đã nói.
- Ba kịch bản có tiến độ từng bước, nút dừng và nhật ký. Thẻ **Thiết bị** đồng bộ với các biểu tượng trên mô hình.
- Dữ liệu là mô phỏng. Nhiệt độ 26°C và độ ẩm 62% là số liệu minh họa. Ứng dụng chưa kết nối phần cứng hay dịch vụ IoT. Trạng thái, hội thoại và tối đa 100 thao tác gần nhất nằm trong bộ nhớ của trang. Tải lại trang sẽ khôi phục mặc định.

## 2. Công nghệ và yêu cầu

| Thành phần | Vai trò |
| --- | --- |
| JavaScript ES modules, HTML và CSS | Giao diện tiếng Việt, bố cục máy tính và điện thoại |
| Three.js, WebGL 2 và OrbitControls | Hình học, đèn, bóng đổ, cửa có bản lề và camera |
| Web Speech API | Nhận dạng một câu tiếng Việt với mã ngôn ngữ `vi-VN` |
| Lucide, Be Vietnam Pro | Biểu tượng và phông chữ được đóng gói cùng trang |
| Vite, npm, Node.js | Máy chủ phát triển, kiểm thử và tạo bản tĩnh |

Dùng Node.js 24 hoặc Node.js 22 từ 22.12.0 trở lên trong nhánh 22, kèm npm. Trình duyệt cần WebGL 2 để xem căn hộ. Nên thử micro trên Google Chrome có hỗ trợ `SpeechRecognition` hoặc `webkitSpeechRecognition`. Không cần cơ sở dữ liệu, tệp `.env` hay khóa API.

## 3. Cài đặt và chạy tại máy

Mở PowerShell trong thư mục dự án. Nếu dùng bản sao từ GitHub, thay đường dẫn dưới đây bằng thư mục đã sao chép.

```powershell
Set-Location -LiteralPath 'D:\AFK_HOME\smart-home-3d-demo'
Get-Location
node --version
npm --version
```

Để giữ bộ nhớ đệm npm và tệp tạm của các lệnh sau trên cùng ổ với dự án, đặt các biến cho phiên PowerShell hiện tại. Thư mục `.local` được Git bỏ qua.

```powershell
$env:NPM_CONFIG_CACHE = Join-Path $PWD '.local/cache'
$env:TEMP = Join-Path $PWD '.local/tmp'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
New-Item -ItemType Directory -Force -Path $env:TEMP, $env:NPM_CONFIG_CACHE | Out-Null
npm install
npm run dev
```

Mở địa chỉ Vite in ra, thường là `http://localhost:5173/`. Dùng **Ctrl+C** để dừng. Nếu PowerShell chặn tập lệnh `npm.ps1`, có thể gọi `npm.cmd install` và `npm.cmd run dev`. Tránh mở trực tiếp `index.html` bằng trình quản lý tệp.

## 4. Điều khiển và lệnh mẫu

1. Trong **Tổng quan**, nhấn biểu tượng tròn của thiết bị. Nền xanh biểu thị bật hoặc mở, nền trắng biểu thị tắt hoặc đóng. Nhấn công tắc trong bảng để đổi trạng thái. Dùng **Esc** để đóng bảng hoặc thoát vùng xem phóng to.
2. Kéo trên mô hình để xoay, dùng con lăn, động tác chụm hai ngón hoặc các nút **−** và **+** để thu phóng. Nút hình khối đưa camera về góc ban đầu. Nếu một biểu tượng bị khuất khi xoay, dùng thẻ **Thiết bị**.
3. Để thử giọng nói, nhấn **Nhấn để nói**, cho phép micro, chờ **Đang nghe…** rồi nói **bật đèn**. Đèn đứng cạnh sofa sẽ sáng. [Xem ảnh kết quả nhận dạng](docs/lenh-giong-noi.png).
4. Nhập **mở cửa sổ** rồi nhấn **Enter** hoặc nút gửi. Hai cánh cửa sổ xoay vào trong. [Xem ảnh kết quả chat](docs/mo-cua-so.png).
5. Xem từng thao tác, nguồn lệnh và thời điểm trong **Lịch sử**. Nút tạo hội thoại mới chỉ xóa hội thoại. Dùng **Cài đặt** để ẩn các điểm điều khiển, giảm chuyển động hoặc đặt lại căn hộ.

Bộ phân tích nhận một lệnh mỗi lần, bỏ qua viết hoa, dấu tiếng Việt và dấu câu. Đây là bộ quy tắc với danh sách tên thiết bị và bí danh. Nếu câu lệnh không khớp, trợ lý sẽ gợi ý lệnh hợp lệ và giữ nguyên trạng thái.

| Thiết bị | ID | Mặc định | Lệnh ví dụ |
| --- | --- | --- | --- |
| Đèn phòng khách | `light` | Tắt | Bật đèn, tắt đèn phòng khách |
| Cửa sổ | `window` | Đóng | Mở cửa sổ, đóng cửa sổ |
| TV | `tv` | Bật | Bật TV, tắt ti vi |
| Điều hòa | `ac` | Bật | Bật điều hòa, tắt máy lạnh |
| Đèn ngủ | `lamp` | Bật | Bật đèn đầu giường, tắt đèn ngủ |
| Cửa chính | `door` | Đóng | Mở cửa chính, đóng cửa |

Bộ đếm tính mỗi thiết bị đang bật hoặc đang mở là một thiết bị hoạt động. Khi vừa tải trang, chỉ số là 3/6.

## 5. Kịch bản nhanh

Nhấn một thẻ hoặc nói hay nhập tên kịch bản, chẳng hạn **Đi ngủ** hoặc **Chạy kịch bản về nhà**. Bước đầu chạy ngay. Khoảng cách mặc định giữa hai bước là 1,15 giây. Giao diện hiển thị hành động ngay khi bước bắt đầu, kể cả khi thiết bị đã ở trạng thái đích.

| Bước | Về nhà | Đi ngủ | Ra khỏi nhà |
| --- | --- | --- | --- |
| 1 | Mở cửa chính | Đóng cửa chính | Tắt TV |
| 2 | Bật đèn phòng khách | Đóng cửa sổ | Tắt điều hòa |
| 3 | Đóng cửa sổ | Tắt TV | Tắt đèn ngủ |
| 4 | Bật điều hòa | Bật đèn ngủ | Tắt đèn phòng khách |
| 5 | Bật TV | Bật điều hòa | Đóng cửa sổ |
| 6 | Đóng cửa chính | Tắt đèn phòng khách | Đóng cửa chính |

**Về nhà** giữ nguyên đèn ngủ. **Đi ngủ** để đèn ngủ và điều hòa hoạt động. **Ra khỏi nhà** kết thúc ở 0/6. Các kịch bản không thay đổi chế độ ngày đêm. Nhấn lại thẻ đang chạy để dừng. Điều khiển trực tiếp hoặc khởi chạy kịch bản mới hủy các bước còn chờ và giữ các thay đổi đã áp dụng.

## 6. Cấu trúc và luồng dữ liệu

```text
smart-home-3d-demo/
├── docs/                  Ảnh chụp trình duyệt
├── public/logo.svg        Biểu tượng ứng dụng
├── src/
│   ├── model/
│   │   ├── apartment.js   Căn hộ, thiết bị động và tọa độ điểm điều khiển
│   │   ├── kit.js         Hình khối, bề mặt, đồ trang trí và ghép hình học
│   │   └── view.js        Camera, ánh sáng, kết xuất và hoạt ảnh
│   ├── home.js            Danh mục, nhận dạng lệnh và bộ chạy kịch bản
│   ├── icons.js           Ánh xạ tên biểu tượng Lucide
│   ├── main.js            Giao diện, hội thoại, lịch sử và đồng bộ trạng thái
│   ├── responsive.css     Bố cục theo kích thước màn hình
│   ├── style.css          Kiểu hiển thị chính
│   └── voice.js           Web Speech API và xử lý lỗi micro
├── tests/                 Kiểm thử quy tắc, kịch bản và sự kiện giọng nói
├── .gitignore
├── .vercelignore          Loại tệp tạm và tài liệu khỏi gói tải lên bằng Vercel CLI
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js         Tách phần lõi Three.js để trình duyệt lưu đệm
```

`parseCommand()` trả về một thiết bị và giá trị hoặc mã kịch bản. Giao diện gọi `home.set()` hay `home.run()`. Mỗi bước phát một sự kiện cho `onChange()` để cập nhật giao diện và gọi `view.update()`. Lớp 3D nội suy chuyển động từ 0 đến 1 rồi ngừng vẽ khi cảnh đứng yên. Các thiết bị, lịch sử và chat vẫn dùng được nếu máy gặp lỗi WebGL.

## 7. Kiểm thử và tạo bản phát hành

```powershell
npm test
npm run build
npm run preview
```

- `npm test` dùng trình chạy kiểm thử của Node.js. Các bài kiểm tra bao gồm tên lệnh, phân biệt cửa và cửa sổ, thứ tự kịch bản, hủy hẹn giờ và sự kiện nhận dạng giọng nói mô phỏng. Bộ kiểm thử này không truy cập micro.
- `npm run build` tạo thư mục `dist/`. `npm run preview` phục vụ bản build, thường tại `http://localhost:4173/`. Có thể dùng `npm ci` trong một bản sao sạch để cài theo tệp khóa.
- Để nghiệm thu trên trình duyệt, kiểm tra đủ sáu bảng thiết bị, thử hai câu lệnh ở mục 4 rồi chạy ba kịch bản. Đối chiếu lịch sử theo thời gian với bảng ở mục 5. Thử dừng một kịch bản giữa chừng để xác nhận các bước sau đã bị hủy.
- Để kiểm tra micro vật lý, chọn đúng đầu vào của hệ điều hành, cấp quyền cho trang và nói **bật đèn** khi đèn phòng khách đang tắt. Kiểm tra cả câu đã nghe và ánh sáng trên tường cạnh sofa.

## 8. Mã nguồn trên GitHub

Kho công khai [shirmtry/smart-home-3d-demo](https://github.com/shirmtry/smart-home-3d-demo) dùng nhánh chính `main`. Để xem và chạy mã nguồn trong một thư mục mới, dùng PowerShell rồi làm theo mục 3.

```powershell
git clone https://github.com/shirmtry/smart-home-3d-demo.git
Set-Location -LiteralPath '.\smart-home-3d-demo'
```

Trước mỗi lần đẩy thay đổi, kiểm tra `git status --short`. Giữ `package-lock.json` và ba ảnh trong `docs/` ở trong kho. Git bỏ qua `node_modules/`, `dist/`, `.local/`, `.vercel/`, `.env*` và `*.log`.

## 9. Dùng làm template

1. Chọn [Tạo kho từ mẫu Nhà Mình](https://github.com/shirmtry/smart-home-3d-demo/generate) hoặc mở [kho mẫu](https://github.com/shirmtry/smart-home-3d-demo) rồi chọn **Use this template → Create a new repository**.
2. Chọn chủ sở hữu, tên và quyền truy cập. Tạo kho rồi clone **kho mới** về máy.
3. Đổi tên gói trong `package.json`, tiêu đề trong `index.html` và logo trong `public/logo.svg`. Chạy `npm install` để cập nhật tệp khóa rồi chạy `npm run dev`.
4. Tùy chỉnh thiết bị và kịch bản theo mục 11. Thay các liên kết demo, kho mẫu và ảnh bằng nội dung của bạn. Nếu muốn chia sẻ kho mới làm mẫu, bật **Settings → General → Template repository**.

## 10. Deploy lên Vercel

[Bản production của Nhà Mình](https://smart-home-3d-demo.vercel.app/) được kết nối với nhánh `main` của [kho GitHub](https://github.com/shirmtry/smart-home-3d-demo). Khi bạn tạo kho từ mẫu, hãy triển khai kho mới để có URL riêng.

1. Đăng nhập Vercel bằng GitHub và cho phép truy cập kho mới.
2. Chọn **Add New → Project**.
3. Tìm kho vừa tạo rồi chọn **Import**.
4. Giữ thư mục gốc chứa `package.json` và cấu hình mặc định của Vite. Script `npm run build` tạo thư mục `dist/`. Ứng dụng không cần biến môi trường hay tệp `vercel.json`.
5. Chọn **Deploy**, mở URL HTTPS vừa nhận rồi thử các thao tác ở mục 4 và 5.

Nếu dùng Vercel CLI, đăng nhập bằng `vercel login` rồi chạy `vercel --prod --yes` trong thư mục dự án. Tệp `.vercelignore` giữ bộ nhớ đệm, tệp môi trường, bản build cũ, ảnh minh chứng và kiểm thử ở ngoài gói tải lên. Dùng `vercel deploy --dry` để xem danh sách tệp trước khi triển khai.

## 11. Mở rộng

### Thêm một thiết bị

Ví dụ thêm đèn bếp. Dùng cùng một ID `kitchenLight` tại ba vị trí dưới đây.

**Bước 1.** Bổ sung vào đối tượng `devices` trong `src/home.js`. Đặt `aliases` ở dạng chữ thường, không dấu. Dùng `opening: true` cho thiết bị nhận lệnh mở và đóng. Có thể dùng lại biểu tượng trong `src/icons.js` hoặc thêm ánh xạ Lucide mới.

```js
kitchenLight: {
  name: 'Đèn bếp', room: 'Bếp', icon: 'bulb',
  aliases: ['den bep', 'den phong bep'], initial: false,
},
```

**Bước 2.** Trong `src/model/apartment.js`, tạo nguồn sáng trước lệnh `return` của `createApartment()`. Thêm hàm cập nhật vào đối tượng trả về. Giá trị `value` thay đổi từ 0 đến 1 trong hoạt ảnh.

```js
const kitchenLight = new THREE.PointLight('#ffbc68', 0, 3.8)
kitchenLight.position.set(0.2, 2.25, -1.2)
parts.add(kitchenLight)

// Thêm dòng sau bên trong đối tượng mà createApartment() trả về
// kitchenLight(value) { kitchenLight.intensity = value * 5 },
```

**Bước 3.** Thêm `kitchenLight: [0.2, 2.55, -1.2]` vào `anchors` trong cùng tệp. Giao diện sinh thẻ và điểm điều khiển từ dữ liệu. Thử “bật đèn bếp” và “tắt đèn bếp”. Nếu muốn tắt đèn bếp khi rời nhà, thêm bước tương ứng vào `scenes.away.steps` và sửa giá trị kỳ vọng trong `tests/home.test.js`.

### Thêm một kịch bản

Thêm một thuộc tính vào `scenes` trong `src/home.js`. Mỗi cặp trong `steps` là ID thiết bị và đích trạng thái. `true` là bật hoặc mở, `false` là tắt hoặc đóng.

```js
movie: {
  name: 'Xem phim', icon: 'tv',
  steps: [['window', false], ['light', false], ['tv', true]],
},
```

Thẻ mới và lệnh “Xem phim” sẽ được nhận diện tự động. Muốn thay đổi khoảng cách giữa các bước, truyền tham số mili giây thứ hai cho `createHome(onChange, 1500)` trong `src/main.js`. Thêm trường hợp cho `movie` vào bộ kiểm thử, chạy `npm test` và kiểm tra bố cục thẻ trên điện thoại.

## 12. Giới hạn và khắc phục sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| Không dùng được micro | Mở bằng HTTPS hoặc localhost, cho phép micro ở trình duyệt và hệ điều hành. HTTP qua địa chỉ IP mạng nội bộ có thể bị chặn. |
| Trình duyệt thiếu Web Speech API | Thử Chrome có hỗ trợ nhận dạng tiếng Việt hoặc dùng ô nhập lệnh. Hỗ trợ tùy hệ điều hành, trình duyệt và ngôn ngữ. |
| Nhận dạng sai hoặc không có kết quả | Kiểm tra thiết bị đầu vào và mạng. Nói một lệnh ngắn mỗi lần, chờ trạng thái đang nghe. Chỉ kết quả cuối cùng mới điều khiển thiết bị. |
| Không thấy mô hình | Bật tăng tốc đồ họa, kiểm tra WebGL 2 và tải lại trang. Có thể tiếp tục dùng thẻ Thiết bị. |
| Mô hình chậm | Đóng bớt trang dùng GPU, bật Giảm chuyển động trong Cài đặt. |

Dịch vụ nhận dạng của trình duyệt có thể truyền âm thanh đến máy chủ và cần Internet. Chỉ cấp quyền khi đồng ý với cách xử lý đó. Ứng dụng không tự ghi tệp âm thanh, lưu transcript lâu dài hay gửi câu lệnh tới máy chủ riêng.

## 13. Tài liệu tham khảo

- [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite) và [cách Vercel nhận diện cấu hình build](https://vercel.com/docs/deployments/configure-a-build).
- [GitHub hướng dẫn bật kho mẫu](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository) và [tạo kho từ template](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template).
- [MDN về SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) và [quyền sử dụng micro](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).
