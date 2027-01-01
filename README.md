# Mugi · Học tiếng Nhật từ số 0

Web app tiếng Việt dạng PWA, chạy bằng Go. Bản hiện tại dành cho học cá nhân. Tên Mugi là tên tạm. Mục tiêu sáu tháng dùng để lên lịch, không bảo đảm đỗ.

## Bắt đầu

Mở [Mugi trên máy này](http://127.0.0.1:8787). Nếu máy chủ chưa chạy, mở PowerShell trong thư mục dự án và chạy `.\mugi.exe`. Tệp đã nhúng học liệu. Dùng Ctrl+C trong cửa sổ máy chủ để dừng nếu khởi chạy trực tiếp.

1. Chọn **Hôm nay**, đọc ví dụ. Chọn thời lượng rồi bấm **Học thẻ**. Ngày đầu chỉ cần làm chắc năm nguyên âm trước.
2. Gõ cách đọc, lật thẻ, viết lên khung mẫu và chọn **Chấm chữ**. Chọn **Chưa nhớ** để ôn lại.
3. Làm **Kiểm tra nhanh**. Đánh dấu ngày đã học rồi chủ động chuyển ngày. Mở **Lộ trình** để quay về bất kỳ ngày nào.
4. Vào **Tiến độ** để tạo bản sao lưu riêng trên máy chủ. Giữ kín mã. Xóa dữ liệu trang sẽ mất tiến độ cục bộ và mã trên máy.

## Mục lục

- [Kế hoạch build và điều kiện dùng hằng ngày](docs/BUILD.md) · [Tiến độ triển khai](todo.md)
- [Đối chiếu VNJPCLUB, DeKiru, Nhai Kanji và các nền tảng khác](docs/DOI-CHIEU.md)
- [Bảy buổi đầu và mẫu chữa bài N5–N2](docs/BUOI-HOC-MAU.md) · Bản thảo để triển khai, chưa tích hợp vào app.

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
