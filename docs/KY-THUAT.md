# Chạy, kiểm thử và phát triển

## Cấu trúc

- main.go nhúng thư mục web bằng embed.FS. HTTP mặc định chỉ nghe 127.0.0.1:8787. Biến MUGI_ADDR đổi địa chỉ lắng nghe. Không mở máy chủ thử nghiệm trực tiếp ra Internet.
- web/app.js nạp JSON và tệp bài học, tạo mã theo cấp, nhóm và ID nguồn. web/legacy.json giữ ánh xạ từ chỉ số cũ để chuyển lịch ôn khi khởi động và khôi phục. lessons.js chia thẻ theo ngày. cards.js xử lý gõ, chọn nghĩa và lịch ôn. speech.js và writing.js xử lý phản hồi trên trình duyệt. exam.js chấm bài ngắn. backup.js đồng bộ thủ công. start.js khởi động sau khi tải các tệp.
- web/sw.js lưu tài nguyên tĩnh, bỏ qua API. Tăng phiên bản cache mỗi lần phát hành. Đóng các tab cũ rồi mở lại để kích hoạt bản mới.
- localStorage.mugi lưu tiến độ theo origin. Cổng, tên miền và trình duyệt khác có kho riêng. Xóa dữ liệu website sẽ mất bản cục bộ. Bản sao trên máy chủ nằm trong var tương đối với thư mục chạy.
- Không tạo lại web/legacy.json khi đảo thứ tự. Giữ nguyên ID nguồn cho cùng một thẻ. Mọi thay đổi mã cần bước chuyển tương thích.

## Android

1. Chạy máy chủ trên PC. Khi dùng điện thoại thử qua USB, bật USB debugging, chỉ cho phép máy tính tin cậy, kết nối và kiểm tra bằng `adb devices`.
2. Chạy `adb reverse tcp:8787 tcp:8787`. Mở Chrome trên điện thoại tại `http://localhost:8787`. Đợi tải xong, mở menu Chrome và chọn cài ứng dụng hoặc thêm vào màn hình chính.
3. Mở lại, ngắt mạng và kiểm tra bài hôm nay. Ngắt USB làm mất đường đến API trên máy tính. Kết thúc thử nghiệm bằng `adb reverse --remove tcp:8787` và tắt USB debugging khi không cần.
4. Khi triển khai lâu dài, dùng tên miền HTTPS và reverse proxy tới Go trên loopback, sau khi hoàn thiện bảo vệ dịch vụ. Cài đặt từ địa chỉ LAN HTTP có thể thiếu service worker và micro. Chưa phát hành APK hoặc Play Store.

## API sao lưu cá nhân

| Lệnh | Đầu vào | Thành công |
|---|---|---|
| GET /api/progress | Authorization dạng Bearer kèm mã 64 ký tự hex thường | 200 và JSON, 404 khi chưa có |
| PUT /api/progress | Cùng header, JSON tối đa 1 MiB | 204, thay bản cũ |

Ví dụ dữ liệu hợp lệ

```json
{"day":1,"cards":{"Kana-kana-id:あ":{"step":1,"due":1800000000000}},"done":{"1":true},"history":[{"level":"N3","at":1800000000000,"answers":[0,1,2,3,-1,0,1,2]}]}
```

Thời gian tính bằng mili giây Unix. Lựa chọn gốc 0 là đúng, -1 là bỏ trống. Mã sai định dạng nhận 401, dữ liệu không hợp lệ nhận 400. Backend dùng tệp tạm rồi đổi tên, tuần tự hóa ghi trong một tiến trình. Không có hợp nhất thay đổi. Mã ngẫu nhiên là quyền truy cập, cần giữ riêng. Tên tệp dùng SHA-256 của mã. Nội dung trên đĩa chưa mã hóa. Không lưu âm thanh hay tọa độ viết vào bản sao.

## Xây dựng và kiểm thử

```powershell
.\.tools\go\bin\go.exe test ./...
.\.tools\go\bin\go.exe build -o mugi.exe .
.\mugi.exe
```

Dùng một cửa sổ PowerShell khác để chạy kiểm thử giao diện với Microsoft Edge và playwright-core. Trên máy hiện tại có sẵn thư viện trong thư mục tạm. Nếu cài mới dùng các lệnh sau.

```powershell
npm install --prefix .tools --no-save playwright-core
$env:PLAYWRIGHT_PATH = "$pwd\.tools\node_modules\playwright-core"
node scripts/check.cjs
```

Kiểm thử dùng hồ sơ tạm, duyệt 238 ngày, kiểm tra cấu trúc bài, chạm canvas, đáp án, N2, nộp bài N3 và tải lại ngoại tuyến. Chưa xác nhận âm thanh hoặc cảm ứng thiết bị thật. Để dùng lại cổng cần dừng đúng tiến trình Mugi cũ trước khi chạy bản mới.

## Học liệu và giấy phép

Chạy scripts/data.ps1 để tải nguồn cố định và tạo lại web/db.json với web/strokes.json bằng Node. Xem [ghi công OpenJLPT](../web/NOTICE.txt). Bộ thẻ rút gọn giữ một ví dụ nếu có, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tọa độ tách từ [KanjiVG](https://kanjivg.tagaini.net/) © Ulrich Apel theo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Hai tệp dữ liệu được phân phối riêng theo giấy phép tương ứng.

web/course.txt có 8 trường phân cách bằng dấu | gồm tiêu đề, lý thuyết, mẫu, nghĩa, bài làm, câu hỏi, lựa chọn và lý do. web/exams.txt dùng dòng cấp rồi từng câu theo nhóm, đề, lựa chọn, lý do và lời thoại tùy chọn. Các lựa chọn cách bằng /, đáp án đúng đứng đầu trong nguồn rồi đảo khi hiển thị. Chạy `node scripts/docs.cjs` sau khi sửa bài. Đồng bộ quy tắc chia ngày trong lessons.js và scripts/docs.cjs khi đổi lịch.
