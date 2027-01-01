# Tiến độ Mugi

Dấu [x] chỉ phần đã có trong mã hoặc tài liệu. Một tính năng thử nghiệm chưa đồng nghĩa với đạt chuẩn phát hành.

## Việc làm tiếp theo trong Phase 3

Ưu tiên theo [kế hoạch build](docs/BUILD.md). Các mục đã xong bên dưới mô tả bản cũ. Mỗi ô triển khai cần test và commit riêng.

- [x] [Đối chiếu hành trình học](docs/DOI-CHIEU.md), [soạn buổi mẫu](docs/BUOI-HOC-MAU.md) và đặt tiêu chí nghiệm thu.
- [ ] A1.1 Tạo bài năm nguyên âm có ID cụ thể. Kiểm tra cùng 5 chữ ở 15 và 180 phút, mở đúng nội dung đã báo.
- [ ] A1.2 Ngày ôn lọc mục đã học. Test lịch trống, học thiếu, nghỉ 3 ngày, 40 mục quá hạn. Bỏ đường tự mở cả lô khi kế hoạch rỗng.
- [ ] A1.3 Hôm nay có một nút chính, mục tiêu và thời gian. Xem trước ngày khác không làm mất bài dở.
- [ ] A2.1 Chuyển dữ liệu có bản sao, lưu từng câu và khôi phục khi ngoại tuyến. Test nhập lại hai lần và hết dung lượng.
- [ ] A2.2 Biên soạn, duyệt và tích hợp bảy buổi đầu, gồm âm thanh, luyện nét, phản hồi từng lỗi, câu mới D1/D7.
- [ ] A2.3 Sổ lỗi theo kỹ năng. Tách gợi ý, tự chấm và kết quả lần đầu. Kiểm tra biên giờ và câu đã gặp.
- [ ] A2.4 Học thử bảy buổi trên Android thật và đo D7 buổi cuối. Ghi bằng chứng, lỗi và kết quả khôi phục.
- [ ] B1 Liên kết khóa, tra trong câu, sổ tay và ôn. Test lưu trùng, trở về đúng vị trí và âm thanh.
- [ ] B2 Hoàn thiện một chủ đề N5 đủ kỹ năng, nhập vai không cần micro và bài chuyển tình huống.
- [ ] C Duyệt theo từng khóa, xuất thống kê bài thực học. Bổ sung bài ngày sau ngày 49, theo dõi riêng số thẻ và số bài đã duyệt.
- [ ] D/E Theo dõi các mục 04–06 bên dưới. Kiểm tra di trú, đồng bộ và phục hồi theo [thiết kế Go](docs/KY-THUAT.md).

## 01 · Nghiên cứu và thiết kế

- [x] Đối chiếu thời lượng, cách tính điểm, bộ luyện chính thức và quyền sử dụng.
- [x] Viết [nghiên cứu](docs/NGHIEN-CUU.md), [lộ trình](docs/LO-TRINH.md), [lịch 238 ngày](docs/LICH-TUNG-NGAY.md).
- [x] Mô tả [gia sư mục tiêu](docs/SAN-PHAM.md) và [quy trình biên soạn đề](docs/JLPT.md).

## 02 · Bản chạy cá nhân

- [x] Backend Go nhúng web, API lưu và đọc tiến độ theo mã.
- [x] PWA có biểu tượng, cache học liệu và xem bài ngoại tuyến.
- [x] 208 mục kana, 4.738 từ, 1.038 mục kanji, 403 mẫu ngữ pháp. Kho N5–N2 có nghĩa tiếng Việt.
- [x] 34 bài dẫn nhập tiếng Việt và 34 câu kiểm tra theo tuần. Chọn ngày, lịch ôn và thẻ sai.
- [x] Nghe bằng giọng máy, so bản nhận dạng, chấm gần đúng thứ tự và hình nét.
- [x] 4 bài ngắn tự soạn, tổng 32 câu. Đảo lựa chọn, tính giờ, lời giải, lưu lịch sử và gợi ý theo phần yếu.
- [x] Kiểm thử Go và Edge 375 px gồm kiểm tra danh sách thẻ trong 238 ngày, chọn sai nghĩa, nộp bài và mở lại khi mất mạng.

## 03 · Ưu tiên tiếp theo cho người mới

- [x] 49 ngày. Thêm bộ bài nhập môn tiếng Việt theo ngày về âm ghép, trường âm, nhịp, trợ từ và chia động từ. Mỗi bài có ví dụ đúng, lỗi thường gặp và câu mới sau 24 giờ.
- [x] Thay chỉ số bằng ID ổn định, kiểm thử chuyển dữ liệu cũ trước khi cập nhật bộ thẻ.
- [x] Soạn nghĩa tiếng Việt cho 6.179 thẻ N5–N2, công thức và 403 câu ngữ pháp. Thêm furigana và ví dụ. Có [hướng dẫn rà soát](docs/VIET-HOA.md).
- [ ] Duyệt độc lập nghĩa và cách đọc theo ngữ cảnh. Còn 4.521 bản dịch máy trong ví dụ từ vựng gồm N5 628, N4 612, N3 1.623 và N2 1.658. Ghi người duyệt thực tế sau khi xác nhận.
- [x] Chọn thời gian rảnh, tự điều chỉnh tải và lưu vị trí trong buổi. Đo tỷ lệ đúng lần đầu sau 1 và 7 ngày.

## 04 · JLPT

- [ ] Hoàn thành một đề mô phỏng N3 đủ dạng, đủ thời gian, lời thoại, âm thanh hợp lệ và giải thích từng lựa chọn. Duyệt độc lập, thử với người học.
- [ ] Thêm bộ N3 thứ hai chưa từng xem. Tách bộ kiểm tra khỏi kho ôn.
- [ ] Mở rộng đề và khóa học đầy đủ cho N5, N4, N2. Không tính liên kết đề ngoài vào số đề tự biên soạn.
- [ ] Lưu nháp khi rời bài, nghe một lượt ở chế độ thi, phân tích lỗi theo dạng câu.

## 05 · Gia sư và đánh giá kỹ năng

- [ ] Phản hồi câu mở bằng tiếng Việt, hỏi gợi ý trước khi cho đáp án, giới hạn theo học liệu đã duyệt.
- [ ] Thử chấm âm vị tiếng Nhật với sự đồng ý của người học, so chuẩn giáo viên, lưu kết quả riêng với điểm khớp chữ.
- [ ] Kiểm định chấm nét trên nhiều kiểu chữ, tay thuận và kích thước màn hình. Bổ sung mẫu biến thể.

## 06 · Phát hành

- [ ] Kiểm thử Android thật với micro, chế độ máy bay, giọng Nhật, máy yếu và cập nhật PWA.
- [ ] Đăng nhập, quản lý phiên, hạn mức, xóa dữ liệu, phục hồi và HTTPS trước khi mở dùng chung.
- [ ] Đánh giá bản đóng gói Android nếu cần cửa hàng ứng dụng. Hiện chỉ có PWA.

## Quy ước Git

Mỗi thay đổi nhỏ theo chức năng có commit tiếng Anh ngắn và push riêng. Chú thích tiếng Anh đơn giản khi cần giải thích ý định. Không đưa khóa, dữ liệu học cá nhân, công cụ cục bộ hoặc file chạy vào Git.
