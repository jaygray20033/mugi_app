const fs=require('node:fs')
const rows=fs.readFileSync('web/course.txt','utf8').trim().split(/\r?\n/).map(x=>x.split('|'))
const db=require('../web/db.json')
const lev=w=>w<2?'Kana':w<7?'N5':w<12?'N4':w<26?'N3':'N2'
let out='# Sổ học 182 ngày và 56 ngày chuyển tiếp N2\n\n> Đây là bảng phân bổ kho thẻ của phiên bản cũ. Dùng để tra phạm vi, tránh coi các khoảng số là chỉ tiêu phải thuộc. Người mới bắt đầu theo [bảy buổi mẫu](BUOI-HOC-MAU.md), sau đó xem [mốc năng lực](LO-TRINH.md). Ngày ôn chỉ lấy mục từng học.\n\nMỗi dòng lịch ghi số thứ tự thẻ trong từng nhóm của cấp đó, tính từ 1. Ngày cuối tuần chỉ rà lại, chọn 20 mục để kiểm tra. Với Kana, tuần đầu dùng Hiragana, tuần sau dùng Katakana. Tuần 27 bắt đầu sau chiến dịch N3.\n\n'
const drills=['Che phần nghĩa. Đọc mẫu 3 lần và tìm từ khóa.','Viết từ trí nhớ 5 mục, so từng nét và sửa ngay.','Thay chủ thể hoặc thời gian, đặt 3 câu mới.','Nghe 3 lần, chép một câu rồi so với bản chữ.','Nói nhại 5 lượt và tự kể lại trong 30 giây.','Làm bài ứng dụng bên trên và giải thích đáp án.','Kiểm tra sau một đêm. Ghi 3 lỗi và hẹn ngày ôn.']
const mock=[
['Chuẩn bị tập 2012, tách đáp án.','Làm đủ ba phần có đồng hồ.','Chữa từ và ngữ pháp, ghi đáp án đoán.','Chữa đọc, đánh dấu căn cứ từng câu.','Chép đoạn nghe sai rồi nghe lại.','Giải lại 10 câu khó, không nhìn lời giải.','So tỷ lệ đúng từng nhóm, chọn điểm yếu nhất.'],
['Xếp lỗi theo tần suất và nguyên nhân.','Ghép 10 cặp từ dễ lẫn, viết ngữ cảnh.','Đổi 5 câu sang mẫu ngữ pháp gần nghĩa.','Đọc hai đoạn mới, gạch căn cứ.','Nghe hai đoạn mới một lượt, ghi ý chính.','Giải lại lỗi sau 24 giờ.','Chọn chiến lược phân bổ thời gian từng phần.'],
['Làm tập 2018 trong điều kiện thi.','Chữa kiến thức và ghi lý do loại đáp án.','Chữa đọc, tìm từ nối gây nhầm.','Chữa nghe bằng bản chép lời.','Ôn 20 lỗi quan trọng nhất.','Ôn nhẹ và chuẩn bị giấy tờ.','Nghỉ ngơi, kiểm tra giờ đi và địa điểm.']]
rows.forEach(([title,body,ja,vi,task,q,options,why],w)=>{
 const l=lev(w),[start,n]=({Kana:[w,6],N5:[2,30],N4:[7,30],N3:[12,66],N2:[26,48]})[l]
 out+='## Tuần '+(w+1)+' · '+l+' · '+title+'\n\n'+body+'\n\n> '+ja+'  \n> '+vi+'\n\n**Ứng dụng** — '+task+'\n\n| Ngày | Nội dung | Việc cần làm |\n|---|---|---|\n'
 for(let d=0;d<7;d++){
  const exam=mock[w-23],i=(w-start)*6+(d===6?0:d)
  const sizes=l==='Kana'?[104]:Object.values(db[l]).map(x=>x.length)
  const range=sizes.map((s,j)=>{
   const a=Math.floor(i*s/n)+1,b=Math.floor((i+(d===6?6:1))*s/n)
   return (l==='Kana'?'Chữ':['Từ','Kanji','Ngữ pháp'][j])+' '+a+(a===b?'':'–'+b)
  }).join(' · ')
  out+='| '+(w*7+d+1)+' | '+(exam?'N3':range)+' | '+(exam?exam[d]:drills[d])+' |\n'
 }
 out+='\n**Tự kiểm tra** — '+q+'\n\n'+options.split('/').map((o,j)=>'- '+o).join('\n')+'\n\n<details><summary>Xem giải thích</summary>\n\n'+options.split('/')[0]+' — '+why+'\n\n</details>\n\n'
})
fs.writeFileSync('docs/LICH-TUNG-NGAY.md',out)
