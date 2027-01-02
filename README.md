# Mugi · Học tiếng Nhật từ số 0

Web app tiếng Việt dạng PWA, chạy bằng Go. Bản hiện tại dành cho học cá nhân. Tên Mugi là tên tạm. Mục tiêu sáu tháng dùng để lên lịch, không bảo đảm đỗ.

## Bắt đầu

Chọn **Âm thanh** để thử giọng đọc, chọn hai vai hội thoại và tốc độ. **Luyện thi** có luyện đọc Kanji, nghe câu ghi âm, đọc đoạn có căn cứ và bài ngắn tính giờ. Xem [hướng dẫn phòng luyện](docs/JLPT.md) để biết phạm vi và cách tiếp tục bài dở.

Đọc [giáo án nhập môn](docs/GIAO-AN.md) để học theo thứ tự 7 buổi đầu → 21 bài kana → 36 bài hội thoại. Vào **Lộ trình** để mở bài, chọn một trong 16 chủ đề từ vựng, tra 403 mẫu ngữ pháp hoặc thử nói nhại.

Mở [Mugi trên máy này](http://127.0.0.1:8787). Khi máy chủ chưa chạy, mở PowerShell trong thư mục dự án và chạy `.\.tools\go\bin\go.exe run .` để dùng mã hiện tại. Tệp exe đã biên dịch trước đó vẫn chứa bản web cũ. Dùng Ctrl+C để dừng máy chủ nếu khởi chạy trực tiếp.

Khi cần chạy thử bên cạnh máy chủ cũ, đặt `$env:MUGI_ADDR='127.0.0.1:8790'` trước lệnh chạy rồi mở [bản thử](http://127.0.0.1:8790). Hai cổng có dữ liệu trình duyệt riêng. Có thể dùng mã sao lưu để chuyển tiến độ nếu chạy từ cùng thư mục. Giữ một mã mới riêng cho bản thử để tránh ghi đè bản cũ.

1. Mở **Hôm nay → Bắt đầu học**. Nếu đã ở tuần sau, chọn **Lộ trình → 1**. Buổi đầu học あいうえお. Chạm từng âm để nghe hoặc chọn **Học không âm thanh** nếu chưa có giọng Nhật.
2. Nghe và chọn chữ, đọc từ, tập viết, gõ phiên âm Latin rồi ghép chữ. Dùng **Tạm dừng** để quay lại đúng bước. Các nét đang vẽ và câu chưa gửi không được lưu.
3. Ôn từ mới sau 1 và 7 ngày ở **Hôm nay** hoặc **Tiến độ**. Sáu buổi đầu giới thiệu 30 chữ. Buổi 7 kiểm tra tối đa 20 chữ từng gặp. Học tiếp các nhóm Hiragana còn lại trước khi sang Katakana.
4. Chọn **Thẻ học → Tra từ và sổ tay** để tìm từ đã lưu. Học thử **Lộ trình → N5 · Hẹn ở thư viện** để phân biệt に và で. Có thể ghép câu nếu chưa có bàn phím Nhật.
5. Vào **Tiến độ** để tạo bản sao lưu trên máy chủ. Giữ kín mã. Xóa dữ liệu trang sẽ mất tiến độ cục bộ và mã trên máy.

## Mục lục

- [Kế hoạch build và điều kiện dùng hằng ngày](docs/BUILD.md)
- [Đối chiếu VNJPCLUB, DeKiru, Nhai Kanji và các nền tảng khác](docs/DOI-CHIEU.md)
- [Bảy buổi đầu và mẫu chữa bài N5–N2](docs/BUOI-HOC-MAU.md) · Đã tích hợp tuần đầu và tình huống thư viện N5. Phần N4–N2 trong tài liệu này còn là mẫu thiết kế.

- [Nghiên cứu, nguồn và giới hạn](docs/NGHIEN-CUU.md)
- [Cách học và xử lý khi chậm kế hoạch](docs/LO-TRINH.md)
- [Lịch từng ngày, bài tập và giải thích](docs/LICH-TUNG-NGAY.md)
- [Thiết kế sản phẩm và gia sư](docs/SAN-PHAM.md)
- [Kho đề, đáp án và quy trình biên soạn](docs/JLPT.md)
- [Backend Go, Android, API và kiểm thử](docs/KY-THUAT.md)

## Xây dựng lại

Dùng Go 1.23 trở lên. Máy hiện tại đã có Go riêng trong `.tools/go`. Nếu chưa có, chạy `.\scripts\go.ps1` để tải Go Windows x64 và đối chiếu SHA-256 với thông tin do go.dev cung cấp.

```powershell
.\.tools\go\bin\go.exe test ./...
.\.tools\go\bin\go.exe run .
```

Chỉ chạy một máy chủ trên cùng cổng. Khi sửa web cần biên dịch lại và tăng phiên bản trong web/sw.js để cập nhật bản đã cache. Không cần tải lại bộ dữ liệu để biên dịch.

**Phạm vi** — 34 bài tuần ngắn, 34 câu tự kiểm tra, 4 bài luyện 8 câu, 6.387 thẻ gồm 208 mục kana. Có 49 bài ngày cho người mới. Thẻ N5–N2 có nghĩa tiếng Việt, ví dụ và furigana. [Theo dõi bản dịch chưa duyệt](docs/VIET-HOA.md). Phần N2 mới là bước chuyển tiếp. Chưa có ngân hàng đủ đề trọn bộ, chấm âm vị hay hội thoại AI.
