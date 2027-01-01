# Sản phẩm và hướng phát triển gia sư

Thứ tự ưu tiên và tiêu chí bàn giao theo [kế hoạch build](BUILD.md). Xem [bài mẫu](BUOI-HOC-MAU.md) để kiểm tra cách gia sư phản hồi từ vỡ lòng đến N2.

## Người học chính

Người Việt chưa biết kana, tự học bằng điện thoại, có thể chia ngày thành nhiều buổi. Mỗi lần mở cần biết học gì, vì sao phải ôn mục đó và khi nào có thể đi tiếp. Chọn PWA để dùng chung một bản web trên Android và máy tính.

## Hành trình có trong bản đầu

| Màn hình | Người học làm gì | Phản hồi |
|---|---|---|
| Hôm nay | Nghe ví dụ, đọc giải thích, tự kiểm tra | Hiện việc theo ngày, ưu tiên thẻ đến hạn và gợi ý từ bài thi cùng cấp gần nhất |
| Lộ trình | Mở một tuần và chọn ngày | Hiện dấu hoàn thành do người học xác nhận |
| Thẻ học | Chọn cấp và nhóm, tìm chữ, gõ âm hoặc chọn nghĩa | So với dữ liệu thẻ, lật để đọc ví dụ nếu có, tự chấm để hẹn ôn |
| Luyện nét | Chọn từng chữ có mẫu, tô, ẩn rồi viết | Độ gần theo nét và gợi ý nét lệch |
| Luyện thi | Làm bài ngắn, xem lại từng câu | Tỷ lệ theo nhóm, lời giải và gợi ý luyện tiếp |
| Tiến độ | Xem thẻ, lịch sử, sao lưu theo mã | Lưu thủ công lên máy chủ đang chạy |

## Một buổi gia sư mong muốn

Khi học viên viết 学校に勉強します, gia sư hỏi “Em đang đi đến trường hay đang học ở trường?”. Nếu chọn học, đưa hai câu đối chiếu 学校に行きます và 学校で勉強します. Yêu cầu tự sửa, rồi đổi trường thành thư viện. Hẹn ngày mai một câu chưa gặp dùng で. Đánh dấu đạt khi học viên tự làm đúng trong hai ngữ cảnh khác nhau. Đây là thiết kế tiếp theo, chưa có trong hệ thống.

Luồng dự kiến gồm phát hiện lỗi từ câu trả lời, tìm bài đã duyệt, gợi ý từng bước, đợi học viên tự sửa, ghi lỗi và xếp lịch kiểm tra lại. Nếu không có căn cứ thì báo chưa chắc và chuyển câu cho biên tập viên. Với câu mở, chấp nhận nhiều cách diễn đạt đúng. Không dùng điểm nhận giọng để tự động đánh trượt.

## Mục tiêu cho bản kế tiếp

1. Đã có lựa chọn số phút. Bổ sung ngày thi, trình độ ban đầu và dự báo dựa trên số buổi thực học. Người mới được bỏ qua bài phân loại. Khi thiếu thời gian thì dời lịch hoặc hạ mục tiêu theo lựa chọn của người học.
2. Dạy cách chia động từ trước các mẫu chứa thể て, た, ない, khả năng và bị động. Thêm bài theo tình huống và giải thích tiếng Việt cho từng nhóm từ thường gặp.
3. Nhật ký lỗi lưu câu, lựa chọn, lý do sai, lần ôn tiếp theo và kết quả chuyển sang ngữ cảnh khác. Đề xuất theo dữ liệu nhiều buổi, tránh kết luận mạnh từ một bài ngắn.
4. Chấm nói theo bản ghi được đồng ý, kiểm tra với giáo viên Nhật và nhóm người Việt. Hỗ trợ phát lại, từ chối gửi và xóa bản ghi. Ưu tiên trường âm, âm ngắt và nhịp.
5. Ngân hàng câu có người duyệt, phân tách câu luyện với đề đánh giá mới. Mở rộng N2 tới khi đủ bài nghe nhiều người, đối chiếu văn bản, từ gần nghĩa và luyện tốc độ.

## Điều kiện đưa lên dùng chung

Cần đăng nhập và xóa dữ liệu, giới hạn tần suất, sao lưu khôi phục có kiểm chứng, chính sách quyền riêng tư, kiểm tra bản quyền từng nguồn và kiểm thử nhiều thiết bị. Duyệt nội dung với giáo viên trước khi quảng bá độ bao phủ. Không đưa khóa dịch vụ vào JavaScript.
