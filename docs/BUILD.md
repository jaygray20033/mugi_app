# Kế hoạch xây Mugi để tự học hằng ngày

**Bản dùng thử** đã có buổi 1–7, ôn D1/D7 cho sáu hàng chữ, tra từ và bài N5 Hẹn ở thư viện. Các vấn đề trong bảng mục 1 mô tả bản trước khi triển khai. Đã thử trên trình duyệt giả lập kích thước di động. Còn thiếu biên tập độc lập, bản thu và xác nhận dài ngày trên Android thật. Xem [hướng dẫn kiểm thử](KY-THUAT.md).

**Mốc đầu tiên cần bàn giao** là học được bảy buổi liên tục trên điện thoại, nghỉ giữa chừng rồi tiếp tục, hiểu vì sao sai và tự làm được câu khác sau một tuần. Người mới có thể bắt đầu mà chưa biết chữ Nhật. Chỉ mở rộng khóa khi kiểm tra được toàn bộ chu trình này.

Tài liệu này quy định thứ tự phát triển tiếp theo. [Cách chạy](KY-THUAT.md) mô tả phần đã có. [Đối chiếu nền tảng](DOI-CHIEU.md) giải thích các quyết định. [Bài mẫu](BUOI-HOC-MAU.md) dùng làm đầu vào cho biên tập và kiểm thử.

## 1. Những chỗ làm gián đoạn việc học

Mốc kiểm tra mã d93013c. Có thể tái hiện trên hồ sơ thử riêng, không xóa tiến độ thật.

| Tình huống | Nguyên nhân trong phiên bản hiện tại | Kết quả cần đạt |
|---|---|---|
| Mới mở, ngày 1 | [Bài nhập môn](../web/intro.txt) dạy 5 âm. [batch](../web/lessons.js) lấy phần nguyên 104/6 thành 17 thẻ. [studyPlan](../web/pace.js) ở 15 phút lại làm tròn lên 17 × 15/180 thành 2. | Năm chữ xuyên suốt. 180 phút cho phép nối nhiều buổi nhỏ, không tự thêm chữ vào bài đầu. |
| Nghỉ trước ngày 7 | Ngày ôn lấy cả nhóm tuần. Mục chưa học vẫn có thể vào danh sách mới. Khi kế hoạch rỗng, openPlan có thể mở cả lô. | Chỉ ôn mục đã gặp. Hết việc thì hiện “Đã ôn xong”, có thể tự chọn học bù. |
| Ngày 15 và 50 | Ngày 15 dạy tự giới thiệu nhưng lấy từ theo vị trí dữ liệu. Hết 49 bài ngày, phần dẫn nhập quay về nội dung tuần. | Mỗi buổi công bố mục tiêu, từ liên quan, điều kiện đầu vào và bài đầu ra. Đánh dấu rõ tuần chưa có bài chi tiết. |
| Vừa gõ sai rồi tự bấm nhớ | [Thẻ](../web/cards.js) cho tự đánh giá. [Thống kê](../web/retention.js) chưa tách rõ trợ giúp và câu mới. | Lưu kết quả gốc. Tự chấm chỉ bổ sung cảm nhận. Ẩn đáp án kể cả khi từ vốn viết bằng kana. |
| Thoát giữa bài thi | [Bài ngắn](../web/exam.js) có 8 câu, giọng máy, trạng thái bài đang làm trong bộ nhớ. [Go](../main.go) kiểm tra lịch sử theo khuôn cũ. | Giữ bài ngắn để luyện. Có bản nháp theo phiên bản, phục hồi đồng hồ và kết quả sau khi đóng ứng dụng. |

## 2. Trải nghiệm Android

Thanh dưới có năm mục. Từ trang bất kỳ có thể quay về đúng câu đang làm. Khi bàn phím mở, đáp án và nút kiểm tra vẫn nằm trong vùng nhìn thấy. Dùng nút chạm tối thiểu 48 × 48 CSS px, chữ Nhật đủ khoảng trống cho furigana, nhãn tiếng Việt có dấu, phản hồi bằng chữ và biểu tượng kèm màu.

| Mục | Màn hình đầu | Hành động sau đó |
|---|---|---|
| Hôm nay | Một mục tiêu, thời gian còn lại, một nút chính. Ví dụ “Phân biệt い và え · còn 6 phút · Tiếp tục câu 4/8”. | Ưu tiên bài dở, kế đến ôn đến hạn, rồi bài mới. Có lý do “Hôm qua bạn nghe nhầm え hai lần”. Nếu chưa có dữ liệu, bỏ dòng nhận xét. |
| Khóa học | Vỡ lòng, N5, N4, N3, N2. Hiện số bài đã duyệt trên tổng dự kiến, kỹ năng và yêu cầu đầu vào. | Xem theo chủ đề hoặc kỹ năng. Mở bài → học mẫu → luyện có trợ giúp → tự làm → chữa. Xem trước không đổi vị trí khóa. |
| Ôn tập | Đến hạn, hay sai, sổ tay, đã lưu để xem lại. | Lọc theo kỹ năng, cấp và nguồn bài. Mở lỗi thấy câu gốc, lý do và một câu biến thể chưa gặp. |
| Luyện thi | Cấp → luyện một dạng, một phần hoặc đề đủ. Hiện số câu, phút, nguồn, đã từng gặp, tình trạng âm thanh. | Nộp → xem căn cứ → lưu lỗi → luyện dạng tương tự. Ẩn lựa chọn đề đủ khi kho chưa đạt chuẩn. |
| Tiến độ | Việc làm được, số câu tự trả lời, lỗi còn lặp, buổi bỏ lỡ, ngày dự kiến. | Chạm từng số để thấy dữ liệu gốc. Đổi lịch, xuất và khôi phục ở đây. |

**Tra cứu ngay trong bài.** Chạm 学校 trong đoạn đang đọc mở bảng phía dưới với がっこう, trường học, từ loại, âm mẫu, câu đang đọc và hai chữ cấu thành. Chạm 学 để xem Hán Việt, bộ, nét, từ ghép và bài liên quan. Tìm bằng dạng gốc, kana, Hán Việt có hoặc không dấu. Khi có nhiều nghĩa, gợi ý theo câu và cho đổi. Lưu hai lần cùng nghĩa tạo một mục với hai nguồn. Lưu vào sổ và đưa vào lịch ôn là hai thao tác khác nhau. Nút Back đóng bảng, trả về vị trí cuộn, lựa chọn và mốc âm thanh. Trong thi mô phỏng khóa công cụ này đến khi nộp.

## 3. Quy tắc giao bài và chữa lỗi

1. Lần đầu cho chọn “Chưa biết chữ” để học ngay. Người đã học có thể kiểm tra từng kỹ năng hoặc chọn cấp thủ công. Không suy ra cấp nghe khi bỏ phần âm thanh. Hỏi số phút, ngày thi tùy chọn sau khi đã thử bài đầu.
2. Tạo kế hoạch từ các hoạt động có thời lượng dự kiến. Khôi phục bước dở, lấy lỗi đến hạn theo hạn cũ nhất rồi chọn bài vừa thời gian. Nếu còn 6 phút mà bài mới cần 15, đề xuất luyện ngắn hoặc lưu cho lần tới. Không cắt mất bước kiểm tra. Thời gian là dự kiến, hết giờ khi đang học vẫn được làm tiếp.
3. Ngày ôn có số mục mới bằng 0 kể cả khi bỏ buổi. Nếu 40 mục quá hạn mà chỉ đủ 8, hiện “8 mục hôm nay, 32 mục còn lại”. Không đổi hạn để giấu nợ. Sau ba buổi dùng trung vị thời gian thực cho từng loại hoạt động. Hiện dự báo mới kèm lựa chọn đổi lịch.
4. Tách đã xem, đã luyện có gợi ý, tự làm đúng, còn nhớ. Sai lần đầu → hỏi dấu hiệu → cho thử lại → giải thích từng lựa chọn → câu khác sau hai hoạt động nếu còn thời gian. Lỗi lặp hai buổi thì mở lại bài nền. Khi thiếu câu mới, ghi rõ “làm lại”, không tính là đã áp dụng được ở tình huống mới.
5. Mỗi lỗi có khóa người học + kiến thức + kỹ năng + loại nhầm. Tăng số lần gặp, giữ ví dụ và hẹn ôn. Tự làm đúng trong hai ngữ cảnh khác nhau ở hai buổi mới đóng lỗi. Sai lại thì mở lại. Kết quả tự đánh giá nói và viết nằm riêng.
6. Mốc D1 lấy lần thử đầu trong [24,48) giờ và D7 trong [168,192) giờ kể từ lần tự kiểm tra đầu. Chỉ số tự nhớ = số đúng không trợ giúp / số mục đã thử trong cửa sổ. Mở gợi ý trước khi trả lời tính là có trợ giúp. Báo riêng số chưa thử trên tổng đến hạn, số câu mới và câu lặp. Ví dụ 10 đến hạn, 6 tự đúng, 1 nhờ gợi ý, 1 sai, 2 vắng thì hiện 6/8 và 2 chưa thử. Ôn muộn vẫn được ghi nhận riêng.

## 4. Sản xuất học liệu theo từng khóa

| Giai đoạn | Đơn vị biên soạn | Bài kiểm tra chuyển tiếp |
|---|---|---|
| Vỡ lòng | Hàng chữ, nhịp, âm đục, âm ghép, trường âm, っ, Katakana. Luyện âm, nhận mặt, ghép và viết. | Đọc từ chưa dùng làm ví dụ, phân biệt cặp gần âm, viết không nhìn mẫu. |
| N5 | Giới thiệu, mua hàng, giờ hẹn, đi lại, sinh hoạt. Dạy nhóm động từ trước bài chia thể. | Đọc lịch, nghe giá và tự giới thiệu. Đổi địa điểm để kiểm tra trợ từ. |
| N4 | Nhờ vả, xin phép, lý do, trải nghiệm, dự định. Mỗi thể có ví dụ, trường hợp ngoại lệ và câu đối chiếu. | Viết tin đổi lịch, nghe xác nhận rồi chọn đúng người và giờ. |
| N3 | Tin nhắn công việc, thông báo, quan điểm, từ nối, kính ngữ, nghe chọn hành động. | Đọc và nghe một lượt với dữ kiện mới, chỉ căn cứ, làm đề giữ riêng. |
| N2 | Hai tác giả, sắc thái từ gần nghĩa, thông báo trang trọng, hội thoại nhiều điều kiện. | So sánh lập trường và tìm phương án thỏa mọi điều kiện trong thời gian giới hạn. |

**Định nghĩa một bài sẵn sàng.** Mục tiêu quan sát được, kiến thức cần trước, lời giảng Việt, ví dụ Nhật có cách đọc đúng ngữ cảnh, nghĩa tự nhiên, ví dụ dễ nhầm, luyện có trợ giúp, tự áp dụng, hai biến thể giữ lại, đáp án và căn cứ. Bài nghe cần bản thu hợp lệ, lời thoại chia đoạn và mốc thời gian. Mỗi từ trong câu đã học hoặc có chú thích. Có nút báo lỗi gắn đúng phiên bản.

**Quy trình.** Bản nháp → kiểm tra dữ liệu → duyệt tiếng Nhật và tiếng Việt → thử trên điện thoại → xuất bản. Kiểm tra ID trùng, tham chiếu thiếu, vòng phụ thuộc, đáp án lộ, phương án tương đương, thiếu giải thích, thiếu quyền và tệp âm thanh. Kiểm tra tự động chỉ bắt lỗi cấu trúc. Cần người đọc để xác nhận ngữ cảnh, cách kết hợp từ, độ tự nhiên và tính duy nhất của đáp án. Lỗi nghiêm trọng rút câu khỏi lịch mới, giữ bản cũ trong lịch sử kèm đính chính.

**Thứ tự Việt hóa.** Duyệt theo bài sắp phát hành, từ vỡ lòng tới N5 rồi N4, N3, N2. Theo [quy trình Việt hóa](VIET-HOA.md), còn 4.521 câu dịch máy tại mốc khảo sát. Chỉ tính vào kho tham khảo có nhãn, loại khỏi câu dùng để đánh giá. Báo riêng số thẻ, số bài đủ điều kiện, số phút audio đã nghe kiểm tra và số đề mới. Hoàn thành 26 tuần hay 8 tuần chuyển tiếp không tự cấp chứng nhận.

## 5. Thứ tự triển khai và nghiệm thu

| Đợt | Phạm vi bàn giao | Bằng chứng bắt buộc trước khi đánh dấu xong |
|---|---|---|
| A1 | Sửa ngày đầu, kế hoạch rỗng, ngày ôn. Một nguồn dữ liệu cho danh sách và nút bắt đầu. | Hồ sơ trắng ở 15/180 phút đều bắt đầu với 5 âm. Ngày 7 chỉ học 3 chữ trước đó thì tối đa 3 chữ. Không có lịch thì mở trang kết thúc. |
| A2 | Bảy buổi mẫu, lưu từng câu, sổ lỗi, kiểm tra trễ. | Thử đúng, sai, xin gợi ý, bỏ dở, mất mạng. Đóng ứng dụng sau câu 3, mở tiếp câu 4. Tua đồng hồ trong test qua D1/D7, sau đó học thật và ghi kết quả. |
| B | Thư viện, tra tại chỗ, sổ tay, một chủ đề N5 đủ nghe đọc nói viết. | Tra từ hai bài không nhân đôi lịch. Tắt mạng và từ chối micro vẫn học được. Mở lại đúng câu sau khi tra. |
| C | Hoàn thiện vỡ lòng, N5, N4 rồi N3 theo bài. Mở luyện theo dạng cho từng cấp đã đủ câu. | Xuất báo cáo mục tiêu chưa phủ, lỗi học liệu, quyền audio và kết quả thử từng khóa. Không tự chuyển sang bài tuần chung tại ngày 50. |
| D | Đề N3 A/B, khóa N2, đề N5/N4/N2 và đánh giá nói viết đã kiểm định theo từng đợt riêng. | [Chuẩn đề](JLPT.md), kết quả so người chấm, không dùng lại câu đã thấy để dự báo. |
| E | Mở dịch vụ nhiều người nếu cần. | Thử cách ly tài khoản, xóa, phục hồi, giới hạn tải và quay về bản ổn định. |

**Điều kiện dùng cá nhân hằng ngày.** Sau A2 chỉ gắn nhãn dùng thử cho bảy buổi. Ghi lại máy, phiên bản, ngày và kết quả từng ca. Thử trên Android thật ở 360 và 412 px, chữ phóng lớn, chế độ máy bay, khởi động lại, thiếu bộ nhớ, gián đoạn âm thanh và cập nhật giữa bài. Chỉ công bố phạm vi đã thử sau khi học trọn bảy buổi và kiểm tra D7 của buổi cuối. Không chấp nhận mất một câu đã xác nhận lưu, chấm hai lần khi bấm đúp, lộ đáp án hoặc sai đáp án chưa xử lý. Chạy khôi phục trên hồ sơ khác và so khớp lịch, lỗi, câu đang làm. Xem [kế hoạch kỹ thuật](KY-THUAT.md) để phân biệt bản dùng riêng với dịch vụ công khai.
