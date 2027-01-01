# Học liệu tiếng Việt và cách kiểm tra

## Học từ ngày đầu

Mở Hôm nay, nghe ví dụ và thử bài ngày. Sau khi trả lời đúng, một câu khác mở sau 24 giờ. 49 ngày đầu đi từ nguyên âm tới đọc thông báo N5. Luyện thẻ có thể chọn 15, 30, 60, 90, 120 hoặc 180 phút. Hàng ôn ưu tiên mục cũ nhất, tối đa một thẻ trên ba phút ngân sách. Mỗi ba thẻ ôn giảm khoảng một thẻ mới. Tồn hơn 30 thẻ thì tạm ngừng thêm thẻ mới. Nút bộ thẻ tuần vẫn mở toàn bộ để tra cứu. Ngày học chỉ đổi khi người học chọn.

Vị trí và thứ tự thẻ của buổi gần nhất lưu trên trình duyệt, không lưu nét bút hoặc bài thi dở. Mở bộ khác hoặc khôi phục bản sao sẽ thay lượt hiện có. Thời lượng, hẹn ôn nhập môn và kết quả kiểm tra thẻ được gửi khi sao lưu. Trong Tiến độ, tỷ lệ 1 và 7 ngày chỉ dùng lần gõ hoặc chọn đầu tiên trong khoảng 24–48 và 168–192 giờ kể từ khi trả lời hoặc tự chấm lần đầu. Khoảng thời gian tính liên tục theo đồng hồ thiết bị. Thẻ chưa thử không vào mẫu số.

## Kiểm kê theo cấp

| Cấp | Từ | Kanji | Mẫu ngữ pháp | Ví dụ từ vựng còn dịch máy |
|---|---:|---:|---:|---:|
| N5 | 674 | 84 | 81 | 628 |
| N4 | 630 | 169 | 98 | 612 |
| N3 | 1.658 | 387 | 101 | 1.623 |
| N2 | 1.776 | 398 | 123 | 1.658 |

Nghĩa thẻ do Codex soạn theo mục từ. Mỗi kanji có từ minh họa kèm cách đọc và nghĩa. Các câu từ vựng và ngữ pháp nằm trong content/examples.json, gồm 183 câu dự án soạn, 437 câu được biên dịch hoặc chỉnh lại và 4.521 câu dịch tự động. Chưa có người duyệt chuyên môn độc lập. Không dùng kiểm thử cấu trúc để kết luận câu dịch chính xác.

## Nguồn

- Câu, chữ, cách đọc có sẵn và ví dụ gốc theo [OpenJLPT](https://github.com/evanclan/OpenJLPT/tree/cc55e75f14e911fa2ad6eb4d6fdfdf93e8779c40) cùng [thông báo ghi công](../web/NOTICE.txt). Các bộ dữ liệu dẫn xuất giữ [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Mã câu Tatoeba đi kèm nếu nguồn cung cấp và câu được giữ lại.
- Gợi ý dịch từ bản tiếng Anh bằng [OPUS-MT Anh–Việt](https://huggingface.co/gaudi/opus-mt-en-vi-ctranslate2), chạy cục bộ. Furigana thiếu được bổ sung bằng [kuromoji.js](https://github.com/takuyaa/kuromoji.js) và sửa một số cách đọc. Đặc biệt lưu ý tên riêng, số đếm, từ đồng hình và thành ngữ.
- Ví dụ mang nhãn mt là dịch máy, edited là bản biên dịch hoặc chỉnh lại của dự án, mugi là câu tự soạn. Cả ba đều cần giáo viên kiểm chứng trước phát hành chính thức.

## Quy trình biên tập

1. Chạy node scripts/check-content.cjs --pending. Mở .tools/pending.json và chọn các mục theo cấp, bắt đầu từ N5.
2. Đọc câu Nhật trong ngữ cảnh. Kiểm tra từ đích, cách đọc, vai người nói, phủ định và thì. Đối chiếu nghĩa trong content/v5.json hoặc tệp tương ứng. Tiền tố v, k, g lần lượt chỉ từ, chữ và mẫu câu.
3. Dùng ID để sửa content/examples.json, giữ nguyên chữ nguồn nếu chỉ sửa bản dịch. Chuyển nhãn sang edited sau khi soát. Nếu thay hẳn bằng câu mới thì dùng mugi. Ghi ID, tên người duyệt, ngày và lý do trong nhật ký dưới đây sau khi có duyệt thực tế.
4. Chạy node scripts/import.cjs với dữ liệu gốc trong .tools hoặc chạy scripts/data.ps1 để tải lại. Tăng phiên bản web/sw.js, chạy node scripts/check-content.cjs, kiểm thử Go và kiểm thử giao diện trên bản biên dịch mới.

## Nhật ký duyệt độc lập

Chưa có lượt duyệt độc lập.
