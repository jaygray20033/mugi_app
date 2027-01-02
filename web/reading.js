let passages
function readingChoice(){
  return `<article><h2>Đọc hiểu theo cấp</h2>
    <p>Mỗi cấp có 3 đoạn tự soạn. Đọc trước khi mở bản dịch, tìm câu làm căn cứ rồi đối chiếu từng đáp án.</p>
    <div class="row">${Object.keys(exams).map(level=>
      button('Đọc '+level,`startReading('${level}')`)).join('')}</div></article>`
}
function startReading(level){
  const items=passages.filter(row=>row[0]===level)
  const first=items.findIndex(row=>book.drills?.['read-'+passages.indexOf(row)]!==2)
  showReading(items[first===-1?0:first])
}
function showReading(row){
  const i=passages.indexOf(row)
  const [level,title,body,question,opts,proof,why,meaning]=row
  const options=opts.split('/'), notes=why.split('/')
  const order=shuffle([0,1,2,3])
  const key='read-'+i
  view(3,`<article class="guided">
    <small>ĐỌC HIỂU · ${level}</small>
    <div class="row">${passages.map((r,j)=>r[0]===level?button(
      (book.drills?.['read-'+j]===2?'✓ ':book.drills?.['read-'+j]?'↻ ':'')+'Bài '+(j%3+1),
      'showReading(passages['+j+'])',j===i?'primary':''):'').join('')}</div>
    <h2 lang="ja">${title}</h2><p lang="ja" class="jp" id="passage">${body}</p>
    <p lang="ja" class="soft jp">${question}</p>
    <div id="passageOptions">${order.map(n=>button(options[n],'','wide')).join('')}</div>
    <div id="proof" role="status"></div></article>
    ${button('← Phòng luyện','tests()')}`)
  const buttons=[...document.querySelectorAll('#passageOptions button')]
  buttons.forEach((el,n)=>el.onclick=()=>{
    const selected=order[n]
    editBook(b=>{
      b.drills??={}
      b.drills[key]=selected===0?2:1
    },()=>{
      $('#passage').innerHTML=body.replace(proof,'<mark>'+proof+'</mark>')
      $('#passageOptions').replaceChildren()
      $('#proof').innerHTML=`<h3>${selected===0?'Đúng rồi':'Xem lại căn cứ'}</h3>
        <p class="jp" lang="ja"><mark>${proof}</mark></p>
        ${order.map(j=>`<div class="feedback ${j===0?'':j===selected?'bad':'neutral'}">
          <strong>${j===0?'✓ Đáp án đúng':j===selected?'Bạn đã chọn':'Loại'} · ${options[j]}</strong>
          <p>${notes[j]}</p></div>`).join('')}
        <details><summary>Dịch nghĩa tiếng Việt</summary><p>${meaning}</p></details>
        ${listenButton(body,'Nghe lại đoạn văn')}
        ${button(i%3===2?'Về phòng luyện':'Đọc đoạn tiếp theo →',i%3===2?'tests()':'showReading(passages['+(i+1)+'])','wide primary')}`
      $('#proof').scrollIntoView({block:'start'})
    })
  })
}
