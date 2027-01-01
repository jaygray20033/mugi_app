# Nghiên cứu cho người Việt bắt đầu từ số 0

Xem [đối chiếu toàn bộ hành trình học](DOI-CHIEU.md) để biết điểm mạnh, giới hạn kiểm chứng và quyết định thiết kế từ VNJPCLUB, DeKiru, Nhai Kanji cùng các nền tảng khác.

## Kết luận có ảnh hưởng trực tiếp đến cách xây ứng dụng

**Sáu tháng là kế hoạch tăng tốc có điều kiện.** 26 tuần × 6 buổi × 3 giờ = 468 giờ tập trung, chưa tính ngày ôn nhẹ. [Japan Foundation ước tính Irodori](https://www.irodori.jpf.go.jp/en/faq.html) cần khoảng 80–100 giờ mỗi phần Starter, Elementary 1, Elementary 2, cộng lại 240–300 giờ. 12 tuần đầu của kế hoạch Mugi chỉ có 216 giờ. Nếu học đủ ba phần theo thời lượng ấy, người mới có thể cần thêm 24–84 giờ chỉ cho nền tảng. Kết quả phụ thuộc vào thời gian thực học, chất lượng phản hồi và mức quen với chữ Hán. Không có căn cứ từ các nguồn này để gán xác suất đỗ N3 cho người mới.

**Học giao tiếp song song với luyện thi.** [Irodori](https://www.irodori.jpf.go.jp/en/about.html) trải từ A1 đến A2/B1 với bài học tình huống. Chọn [bản tiếng Việt của Japan Foundation](https://hn.jpf.go.jp/irodori) để nghe người thật và thực hành. [Marugoto](https://marugoto.jpf.go.jp/en/about/series/) tách hoạt động giao tiếp và kiến thức nền ở sơ cấp rồi tiến đến đọc email, blog và diễn đạt ý kiến. Mugi áp dụng bằng một ví dụ và một nhiệm vụ sử dụng mỗi tuần. Hai hệ giáo trình này không có quan hệ tương đương từng quyển với từng cấp JLPT.

**Thi đỗ và giao tiếp là hai mục tiêu cần theo dõi riêng.** [Mô tả phiếu điểm](https://www.jlpt.jp/guideline/pdf/understandingscorereport_2025_revise.pdf) cho biết CEFR tham chiếu cho người đỗ N3 là A2 với 95–103 và B1 từ 104 điểm. Phạm vi là kiến thức ngôn ngữ và tiếp nhận. Không suy ra từ đó năng lực hội thoại, tương tác hoặc viết. Theo dõi riêng số lần hoàn thành nhiệm vụ như đổi lịch hẹn, hiểu thông báo và kể lại một đoạn nghe.

## Cách ghi nhớ và cách kiểm tra

- [Kim và Webb, Language Learning, 2022](https://doi.org/10.1111/lang.12479) tổng hợp 48 thí nghiệm với 3.411 người. Luyện cách quãng hỗ trợ học ngoại ngữ, lợi ích phụ thuộc thời điểm kiểm tra và kiểu bài. Mugi thử lịch 1, 3, 7, 14, 30, 60 ngày. Đây là lựa chọn kỹ thuật cần đo lại, không phải khoảng cách tối ưu đã chứng minh cho mọi người.
- [Roediger và Karpicke, 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/) cho thấy lợi thế của việc cố nhớ lại trong kiểm tra trễ so với chỉ đọc đi đọc lại. Đây là nghiên cứu trí nhớ văn bản, không trực tiếp đo điểm JLPT. Ứng dụng cho gõ hoặc chọn trước khi lật. Nên đánh giá lại sau một đêm bằng câu chưa thấy.
- [Mục đích từng dạng câu N3](https://www.jlpt.jp/e/guideline/pdf/n3_e.pdf) có đọc đoạn ngắn, tìm dữ kiện, sắp xếp câu, nghe phản hồi nhanh và nắm ý. Chỉ lật thẻ sẽ bỏ sót kỹ năng xử lý ngữ cảnh và tốc độ. Dùng tài liệu này để thiết kế dạng câu, dùng [bảng thời lượng](https://www.jlpt.jp/e/guideline/testsections.html) để canh giờ.
- [JLPT FAQ](https://www.jlpt.jp/e/faq/) giải thích cách tiếp cận năng lực và phạm vi học liệu công bố. Chưa có danh mục từ, ngữ pháp và kanji chính thức đầy đủ để nói rằng học hết một bộ thẻ thì đủ thi. Phân cấp ở đây lấy từ [OpenJLPT và ghi chú nguồn](https://github.com/evanclan/OpenJLPT/blob/main/NOTICE.md). Cần kiểm tra phân cấp, nghĩa và ví dụ theo ngữ cảnh.

## Chọn công nghệ theo giới hạn đo lường

| Nhu cầu | Bản chạy hiện tại | Quyết định tiếp theo |
|---|---|---|
| Nghe và nói | Giọng đọc ja-JP của máy, so lời nhận dạng với câu mẫu | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) cảnh báo hỗ trợ trình duyệt hạn chế, có thể xử lý qua mạng. Cần nút nghe lại bản ghi và đồng ý rõ ràng trước khi tích hợp dịch vụ khác. |
| Chấm phát âm | Tỷ lệ khớp văn bản dễ sai với kana, kanji, từ đồng âm | [Azure Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=pronunciation-assessment) liệt kê ja-JP. Phải thử [các chỉ số thực sự có cho tiếng Nhật](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment) trước khi đưa ra nhận xét. Không suy từ hỗ trợ tiếng Anh sang cao độ tiếng Nhật. |
| Viết tay | So tọa độ theo thứ tự nét với [KanjiVG](https://kanjivg.tagaini.net/kanjivg/) | Dùng nhiều mẫu người viết, chuẩn hóa khung, so với giáo viên. Nét lệch cả khung hiện bị trừ dù chữ đọc được. |
| Điện thoại | PWA lưu giao diện và nội dung, bản sao tiến độ tự chọn | [Điều kiện cài đặt PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) đòi hỏi HTTPS hoặc môi trường loopback. Cần thử trên máy thật, đặc biệt micro, giọng Nhật và thiếu bộ nhớ. |

## Cách kiểm chứng sau khi có người học

Theo dõi số phút thực học, tỷ lệ nhớ sau 1 và 7 ngày bằng mục chưa ôn ngay trước kiểm tra, tỷ lệ đúng lần đầu theo từng dạng, lượng thẻ tồn và thời gian đọc. Mỗi 4 tuần dùng một bộ chưa xem. Lưu riêng lịch sử bài đã làm lại để tránh nhầm nhớ đáp án với tiến bộ. Nếu tốc độ tăng nhưng đọc hiểu giảm, giảm bài mới và dùng lại giờ đó để chữa lỗi. Đây là kế hoạch đánh giá, chưa có dữ liệu thử nghiệm người dùng.
