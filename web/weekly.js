function reviewList(now=Date.now()){
  const due=[]
  for(let d=1;d<=6;d++){
    const first=book.events.find(a=>a.d===d&&a.mode==='read')
    if(!first)continue
    for(const day of [1,7]){
      const start=first.at+day*dayMs
      const [text,meaning]=splitWord(starter[d-1][day===1?6:7])
      const answer=book.events.find(e=>e.mode==='review'&&e.day===day&&e.d===d)
      due.push({d,day,text,meaning,start,answer,late:(answer?.at??now)>=start+dayMs})
    }
  }
  return due.sort((a,b)=>a.start-b.start)
}
function starterErrors(){
  const items=new Map()
  for(const a of book.events){
    const key=a.mode+':'+a.text
    if(!a.ok||a.hint){
      items.set(key,{...a,count:(items.get(key)?.count||0)+1})
    }
  }
  return [...items.values()]
}
function welcomeReview(){
  const list=reviewList()
  const now=Date.now()
  const pending=list.filter(q=>!q.answer&&q.start<=now)
  const next=list.find(q=>!q.answer&&q.start>now)
  const errors=starterErrors()
  if(!list.length&&!errors.length)return ''
  const summary=[1,7].map(day=>{
    const group=list.filter(q=>q.day===day&&q.start<=now)
    const tried=group.filter(q=>q.answer&&!q.late)
    const ok=tried.filter(q=>q.answer.ok&&!q.answer.hint)
    const late=group.filter(q=>q.late&&q.answer)
    return '<p>Sau '+day+' ngày · '+(tried.length?ok.length+'/'+tried.length+' tự đúng':'chưa có lượt đúng hạn')+
      '<br><small>'+group.filter(q=>!q.answer).length+' chưa thử · '+late.length+' ôn muộn · '+group.filter(q=>q.answer?.hint).length+' có gợi ý</small></p>'
  }).join('')
  return `<article class="notes"><h2>Nhớ sau một tuần</h2>
    ${pending.length?button('Ôn ngay · '+pending.length+' từ','reviewWord()','wide primary'):next?'<p>Lượt tiếp theo · '+new Date(next.start).toLocaleString('vi-VN')+'</p>':''}
    <details><summary>Sổ lỗi · ${errors.length} mục</summary>${errors.map(errorCard).join('')||'Chưa có lỗi.'}</details>
    <details><summary>Kết quả sau 1 và 7 ngày</summary>${summary}<small>Chỉ tính lần đầu trong 24 giờ từ hạn ôn. Có gợi ý được ghi riêng.</small></details></article>`
}
function errorCard(a){
  const label={listen:'Nghe',join:'Ghép từ',read:'Đọc',review:'Ôn từ'}[a.mode]
  const detail=a.mode==='listen'?a.answer+' đọc là '+soundOf(a.answer):a.mode==='join'?'Dò từng nhịp từ trái sang phải.':a.d<7?starter[a.d-1][10]:'Nghe và thử đọc lại.'
  return `<div class="soft"><b>${label} · ${a.count} lần</b><p class="jp">${a.text} · ${spell(a.text)}</p>
    <p>${a.hint?'Đã dùng gợi ý. ':''}Bạn chọn ${esc(a.answer)}. ${detail}</p>${listenButton(a.text)}
    ${button('Về buổi '+a.d,'change('+a.d+')')}</div>`
}
function reviewWord(){
  const q=reviewList().find(q=>!q.answer&&q.start<=Date.now())
  if(!q)return home()
  const hinted=book.hints?.[q.text]
  view(0,`<article class="guided"><small>BUỔI ${q.d} · SAU ${q.day} NGÀY ${q.late?'· ÔN MUỘN':''}</small>
    <h2>Thử đọc từ này</h2><div class="glyph" lang="ja">${q.text}</div>
    <form id="recall-word"><label for="latin">Gõ phiên âm liền hoặc cách từng nhịp</label>
    <input id="latin" maxlength="20" autocomplete="off" required><button class="primary wide">Kiểm tra</button></form>
    ${hinted?'Nhịp đầu là '+soundOf(q.text[0]):button('Gợi ý','reviewClue()')}</article>${button('Tạm dừng','home()')}`)
  $('#recall-word').onsubmit=e=>{
    e.preventDefault()
    const answer=$('#latin').value.trim().toLowerCase()
    const ok=answer.replace(/[\s.-]/g,'')===spell(q.text).replaceAll(' · ','')
    if(!answer)return
    editBook(b=>b.events.push({mode:'review',d:q.d,day:q.day,text:q.text,answer,ok,hint:!!hinted,at:Date.now()}),()=>{
      view(0,`<article><h2>${ok?hinted?'Đúng sau gợi ý':'Chính xác':'Cùng đọc lại'}</h2>
      ${letterTiles(q.text)}<p>${spell(q.text)} · ${q.meaning}</p><p>Bạn gõ ${esc(answer)}</p>
      ${listenButton(q.text)}${button('Tiếp tục ôn','reviewWord()','wide primary')}</article>`)
    })
  }
}
function reviewClue(){
  const q=reviewList().find(q=>!q.answer&&q.start<=Date.now())
  if(q)editBook(b=>{b.hints??={};b.hints[q.text]=true},reviewWord)
}
