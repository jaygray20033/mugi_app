const libraryWords=['de5a452667','0e8f798dbf','eb7e675902','66e4692df7','05cf590971']
const libraryLines=[
  'としょかんにいきます。としょかんでほんをよみます。',
  'がっこうにいきます。それから、こうえんでほんをよみます。',
  'どこでほんをよみますか。'
]
function libraryLink(){
  return button('N5 · Hẹn ở thư viện'+(book.library?.length===4?' ✓':''),'libraryLesson()','wide')
}
function libraryLesson(){
  const answers=book.library||[]
  const n=answers.length
  let body=''
  if(n===0){
    body=`<h2>Đến đâu hay làm gì ở đâu?</h2>
    <p>Nghe hai câu. Người nói di chuyển đến đâu và làm gì ở đó?</p>
    ${listenButton(libraryLines[0])}
    <div class="soft jp" lang="ja">としょかん<strong>に</strong> いきます。<br>としょかん<strong>で</strong> ほんを よみます。</div>
    <p>Tôi đến thư viện. Tôi đọc sách ở thư viện.</p>
    <p>に đánh dấu đích đến của いきます. Có thể dùng へ để nhấn hướng đi. Với よみます, dùng で để chỉ nơi đọc. を theo sau vật được đọc.</p>
    ${libraryWords.map((id,i)=>button(all['N5-vocab-id:'+id][0],`wordDialog('Hẹn ở thư viện',['N5-vocab-id:${id}'])`)).join(' ')}
    <p><small>Chạm từ để tra nghĩa hoặc lưu vào sổ.</small></p>
    ${button('Thử phân biệt','librarySave(0)','wide primary')}`
  }else if(n===1){
    body=`<h2>Chọn trợ từ</h2><p class="jp">としょかん＿ほんを よみます。</p>
    <p>Tôi đọc sách ở thư viện.</p><div class="kana-grid">${shuffle(['に','へ','で','を']).map(c=>button(c,`librarySave(${'にへでを'.indexOf(c)})`,'jp')).join('')}</div>`
  }else if(n===2){
    const reasons=['に đi với đích đến trong mẫu vừa học. Câu này kể việc đọc.','へ chỉ hướng di chuyển. Ở đây không có động từ đi.','Đúng. よみます là hoạt động diễn ra ở thư viện.','を đã đi cùng ほん, vật được đọc. Chỗ trống cần đánh dấu địa điểm.']
    body=`<h2>${'にへでを'[answers[1]]} · ${answers[1]===2?'Chính xác':'Thử nhìn vào động từ'}</h2>
    <div class="soft">${reasons[answers[1]]}<p class="jp">としょかん<strong>で</strong> ほんを よみます。</p></div>
    <h2>Đổi tình huống</h2><p>Người nói đọc sách ở đâu?</p>
    ${listenButton(libraryLines[1],'▶ Nghe tình huống')}
    <details><summary>Xem lời thoại nếu cần</summary><p lang="ja">${libraryLines[1]}</p></details>
    ${['Ở trường','Ở công viên','Ở thư viện'].map((c,i)=>button(c,`librarySave(${i})`,'wide')).join('')}`
  }else if(n===3){
    body=`<h2>${['Trường là nơi người nói đến đầu tiên.','Đúng, người nói đọc sách ở công viên.','Thư viện chỉ có trong ví dụ đầu.'][answers[2]]}</h2>
    <div class="soft">こうえん<strong>で</strong> ほんを よみます。<br>Tôi đọc sách ở công viên.</div>
    <h2>Đến lượt bạn</h2><p>Trả lời rằng bạn đọc sách ở thư viện. Thử nói trước rồi gõ câu trả lời bằng kana hoặc Kanji.</p>
    <p class="jp">${libraryLines[2]}</p>${listenButton(libraryLines[2])}
    <form onsubmit="event.preventDefault();libraryReply()"><input id="reply" aria-label="Câu trả lời" required maxlength="80"><button class="primary wide">Kiểm tra câu</button></form>
    ${button('Chưa có bàn phím Nhật','libraryKeyboard()','wide')}<div id="keyboard"></div><p id="cue" role="status"></p>`
  }else{
    body=`<h2>Bạn đã trả lời được câu hỏi về địa điểm</h2>
    <div class="soft jp">としょかんで よみます。</div><p>Tôi đọc ở thư viện. Khi người nghe đã biết bạn đang đọc gì, có thể lược ほんを.</p>
    ${listenButton('としょかんでよみます。')}${button('Thử nói theo',"speak('としょかんでよみます。')")}
    <p><small>Nhận giọng tùy chọn có thể dùng mạng. Kết quả chỉ so chữ.</small></p>
    <p>Chọn trợ từ · ${answers[1]===2?'đúng':'ôn lại で'}<br>Tình huống mới · ${answers[2]===1?'đúng':'ôn lại nơi diễn ra hành động'}</p>
    ${button('Làm lại tình huống','editBook(b=>b.library=[],libraryLesson)','wide')}`
  }
  view(0,`<article class="guided"><small>N5 · HẸN Ở THƯ VIỆN</small><progress value="${n}" max="4"></progress>${body}</article>${button('← Hôm nay','home()')}`)
}
function librarySave(value){
  editBook(b=>{b.library??=[];b.library.push(value)},libraryLesson)
}
function libraryKeyboard(){
  $('#keyboard').innerHTML=shuffle(['としょかん','に','へ','で','よみます','ほんを']).map(c=>button(c,`$('#reply').value+='${c}'`)).join(' ')+button('Xóa',`$('#reply').value=''`)
}
function libraryReply(){
  const reply=$('#reply').value.normalize('NFKC').replace(/[\s。.]/g,'').replace('図書館','としょかん').replace('本','ほん').replace('読','よ')
  if(/^(わたしは|私は)?としょかんで((ほんを)?よみます)?$/.test(reply))return librarySave(1)
  $('#cue').textContent=/としょかん[にへ]/.test(reply)?'Bạn đang kể nơi đọc sách hay hướng di chuyển? Hãy đổi trợ từ.':'Chưa xác nhận được câu này. Thử mẫu ngắn “địa điểm + trợ từ chỉ nơi hành động”.'
}
