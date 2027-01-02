# Chạy, kiểm thử và phát triển

Phần dưới mô tả bản đang chạy. Xem [kế hoạch build](BUILD.md) và phần thiết kế cuối trang trước khi đổi dữ liệu.

## Cấu trúc

- web/starter.js quản lý bảy buổi đầu. web/weekly.js tính lịch ôn và nhóm lỗi. web/glossary.js tra, lưu từ. web/library.js là bài N5 ngày 25.
- web/notebook.js lưu bước, thứ tự, câu đã gửi, sổ tay và kết quả vào IndexedDB mugi-study. Lần đầu giữ bản sao dữ liệu thẻ trong before-week. Kiểm tra revision trước mỗi lần ghi để tránh ghi đè từ tab cũ. Dữ liệu thẻ cũ vẫn dùng localStorage.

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

Trường week tùy chọn chứa tiến độ buổi hướng dẫn, câu trả lời, gợi ý, sổ tay và bài thư viện theo week.go. Nhập bản cũ thiếu week giữ phần mới trên máy. Khôi phục có week thay phần mới và giữ bản sao trong before-restore. Sao lưu còn giới hạn 1 MiB cho toàn bộ hồ sơ, chưa có đồng bộ tăng dần.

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
node scripts/starter.cjs
node scripts/learn.cjs
```

Test tuần đầu dùng Edge ở 360 px với phát âm mô phỏng. Bao gồm 7 buổi, lỗi lưu, tải lại ngoại tuyến, gợi ý, sổ tay và bài N5. Đặt MUGI_URL nếu dùng cổng khác. Chỉ đặt MUGI_TEST_BACKUP=1 khi dùng máy chủ thử riêng để kiểm tra ghi và phục hồi qua Go bằng hồ sơ mới. Không dùng dữ liệu thật. Thử thủ công trên Android để xác nhận giọng Nhật, nghe đúng âm, cảm ứng và độ ổn định qua nhiều ngày.

Kiểm thử dùng hồ sơ tạm, duyệt 238 ngày, kiểm tra cấu trúc bài, chạm canvas, đáp án, N2, nộp bài N3 và tải lại ngoại tuyến. Chưa xác nhận âm thanh hoặc cảm ứng thiết bị thật. Để dùng lại cổng cần dừng đúng tiến trình Mugi cũ trước khi chạy bản mới.

## Học liệu và giấy phép

Các tệp kana.txt, units.txt và practice.txt nằm trong web. Dòng cùng số của units và practice tạo thành một bài. Không đổi thứ tự vì bản sao lưu đánh dấu theo chỉ số. Tiến độ trong week.kana và week.units tương thích hồ sơ chưa có hai trường này. Các mốc giao tiếp 1, 2 và 3 tương ứng trắc nghiệm đúng, xếp đúng và tự xác nhận.

Chạy `node scripts/learn.cjs` trên máy chủ mới để kiểm tra độ phủ kana, trắc nghiệm, xếp câu, tra cứu, nhập âm thanh giả lập và nghe lại khi ngoại tuyến. Kịch bản dùng Edge và cùng biến môi trường PLAYWRIGHT_PATH như trên. Lệnh `.\.tools\go\bin\go.exe build -o .tools/learn.exe .` rồi `node scripts/preview-test.cjs scripts/learn.cjs` chạy riêng trên cổng 18879.

Đã đóng gói pitchy 4.1.0 cùng fft.js. Xem [giấy phép](../web/PITCH-LICENSE.txt) và [cách đo](GIAO-AN.md). Chạy app không cần npm. Trình nhập chủ đề tùy chọn cần cheerio 1.0.0 và mạng. Chỉ chạy khi chủ động cập nhật nguồn, sau đó so thay đổi của topics.json và rà nghĩa từng từ.

Chạy scripts/data.ps1 để tải nguồn cố định và tạo lại web/db.json với web/strokes.json bằng Node. Xem [ghi công OpenJLPT](../web/NOTICE.txt). Bộ thẻ rút gọn giữ một ví dụ nếu có, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tọa độ tách từ [KanjiVG](https://kanjivg.tagaini.net/) © Ulrich Apel theo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Hai tệp dữ liệu được phân phối riêng theo giấy phép tương ứng.

web/course.txt có 8 trường phân cách bằng dấu | gồm tiêu đề, lý thuyết, mẫu, nghĩa, bài làm, câu hỏi, lựa chọn và lý do. web/exams.txt dùng dòng cấp rồi từng câu theo nhóm, đề, lựa chọn, lý do và lời thoại tùy chọn. Các lựa chọn cách bằng /, đáp án đúng đứng đầu trong nguồn rồi đảo khi hiển thị. Chạy `node scripts/docs.cjs` sau khi sửa bài. Đồng bộ quy tắc chia ngày trong lessons.js và scripts/docs.cjs khi đổi lịch.

## Thiết kế tiếp theo cho Go và PWA

Đề xuất, chưa có API v2. Giữ Go và embed.FS. Đợt A chạy được hoàn toàn trên máy cá nhân. Chỉ thêm đồng bộ khi đã chứng minh có thể khôi phục dữ liệu cũ.

| Bản ghi | Trường chính cần có | Bất biến cần kiểm thử |
|---|---|---|
| Lesson | id, version, goalVi, prerequisites, steps, itemIds, minutes, reviewStatus | Đổi thứ tự dữ liệu không đổi liên kết. Chỉ tham chiếu mục hợp lệ. |
| Question | id, version, conceptId, skill, prompt, choices, acceptedIds, rationaleVi, evidence, mediaId, variantGroup, pool | Chấm theo ID lựa chọn sau khi đảo. Câu cùng họ với đề giữ riêng không lọt vào ôn. |
| Media | id, hash, durationMs, segments, transcriptJa, translationVi, rights | Mốc nằm trong bản thu. Thiếu bản thu thì tắt thi nghe và cho tải lại. |
| Session | id, contentVersion, mode, order, cursor, deadline, revision, status | Giữ thứ tự, hạn và câu đang làm qua lần tải lại. |
| Attempt | eventId, sessionId, questionId, version, attemptNo, answer, hintUsed, result, elapsedMs, occurredAt | Ghi một lần, giữ lần đầu kể cả sau khi làm lại. |
| Review | conceptId, skill, errorType, sourceIds, dueAt, lastAttemptId | Có thể tính lại từ lịch sử mới và mốc dữ liệu cũ. |

1. **Tách dữ liệu khỏi màn hình.** Tạo hàm thuần lập kế hoạch nhận bài, lịch, ngân sách và thời điểm. Dùng chung kết quả cho hiển thị và khi bấm học. Kiểm thử mốc 23 giờ 59, 24, 48, 168 và 192 giờ. Lưu thời điểm UTC, dùng múi giờ hồ sơ để gom ngày học.
2. **Chuyển dữ liệu.** Cho xuất bản sao trước khi chuyển. Đọc localStorage.mugi bằng ánh xạ cũ, ghi vào IndexedDB trong một giao dịch có schemaVersion. Đối chiếu số mục, hạn, trạng thái ngày và lịch sử 8 câu. Thiếu ID thì giữ bản gốc và báo mục chưa khớp. Không tự tạo lần trả lời giả từ tiến độ cũ. Chạy lại không nhân đôi. Khi lỗi vẫn mở được bản cũ.
3. **Ghi tại máy trước.** Sau mỗi câu, ghi Attempt, vị trí Session, lịch và hàng chờ gửi trong cùng giao dịch. Chỉ báo đã lưu khi thành công. Đầy bộ nhớ thì giữ câu trên màn hình, cho xuất và thử lại. Lưu bản nháp thi khi đổi đáp án, chỉ tạo kết quả cuối khi nộp. Khóa phiên thứ hai hoặc kiểm tra revision.
4. **Go đồng bộ theo đợt.** Giữ /api/progress cho bản cũ. Đề xuất POST /api/v2/events với khóa duy nhất (owner, eventId), GET /api/v2/events?after=cursor để lấy thay đổi, PUT /api/v2/sessions/{id} kèm If-Match cho nháp. Lấy owner từ phiên đã xác thực. Ghi giao dịch vào SQLite với một máy chủ. Gửi lại cùng ID và dữ liệu trả xác nhận cũ, khác dữ liệu trả 409. Nháp sai phiên bản trả 412 và cho chọn bản cần giữ. Giới hạn kích thước từng đợt, chia nhỏ khi gặp 413. Xóa hàng chờ sau xác nhận. Không đẩy cả lịch sử vào JSON cũ giới hạn 1 MiB.
5. **Học ngoại tuyến.** Tải theo gói có phiên bản, dung lượng và mã kiểm tra. Kiểm đủ bài, phông cần thiết và audio trước khi báo dùng ngoại tuyến. Mất mạng giữa lúc tải thì giữ gói trước. Không cache API cá nhân. Hoãn đổi service worker khi còn buổi dở. Giữ phiên bản đã dùng để chữa đề cũ.
6. **Vận hành.** Trước khi mở công khai, thử từ hai tài khoản không thể đọc chéo, thu hồi phiên, xóa bản thu và khôi phục từ sao lưu. Log mã lỗi, độ trễ, phiên bản, số sự kiện chưa đồng bộ. Loại mã truy cập, nội dung câu trả lời và âm thanh khỏi log. Khi bản mới làm sai lịch hoặc mất dữ liệu, dừng phát hành, quay về gói trước và kiểm tra lại từ bản sao.

Mỗi đợt lưu báo cáo gồm commit, thiết bị, phiên bản trình duyệt, trạng thái mạng, thao tác, kỳ vọng, kết quả thực và lỗi tồn. Dùng dữ liệu thử. Các test hiện có không xác nhận các yêu cầu v2 này.
