// Each word uses only the rows introduced so far.
const starter = [
  ['Năm nguyên âm','Đọc hai nhịp liền nhau','Mỗi chữ là một nhịp. Đọc từ trái sang phải, vỗ tay một lần cho mỗi ô. Khi đọc う, môi thả lỏng hơn âm u tiếng Việt.',
    'いえ|nhà','あお|màu xanh lam','あい|tình yêu','うえ|phía trên','え|tranh','あ','えい','Hãy nhìn nét cong ở cuối え. Chữ い có hai nét rời nhau.'],
  ['Hàng K','Ghép âm k với năm nguyên âm','Giữ nguyên thứ tự a, i, u, e, o rồi thêm k ở đầu. Khi đọc き, đừng kéo dài âm i.',
    'かお|khuôn mặt','いけ|ao','こえ|giọng nói','あき|mùa thu','えき|nhà ga','き','けこ','け có nét dọc ở bên trái. こ chỉ có hai nét gần ngang.'],
  ['Hàng S','Nhận ra âm shi trong từ','Đọc sa, shi, su, se, so. Khi đọc し, để hơi đi nhẹ qua khe giữa lưỡi và vòm miệng. Gõ shi trong bài này.',
    'すし|sushi','すき|thích','かさ|ô che mưa','いす|ghế','あさ|buổi sáng','す','しす','し cong xuống như móc câu. す có một vòng nhỏ ở giữa.'],
  ['Hàng T','Phân biệt tsu và su','Đọc ta, chi, tsu, te, to. Với つ, chặn hơi thật ngắn bằng đầu lưỡi trước khi thả ra âm s. Đọc chậm rồi thử lại ở tốc độ thường.',
    'つき|mặt trăng','すき|thích','した|phía dưới','くち|miệng','そと|bên ngoài','ち','つす','つ chỉ có một nét cong. す có nét ngang và một vòng nhỏ. So sánh tsu với su.'],
  ['Hàng N','Ghép tên con vật','Đặt đầu lưỡi phía sau răng trên và để hơi thoát qua mũi. Đọc na, ni, nu, ne, no. Chú ý vòng nhỏ ở cuối ぬ.',
    'ねこ|mèo','いぬ|chó','なつ|mùa hè','にく|thịt','きのこ|nấm','ぬ','ぬね','ぬ có nét xiên đi qua vòng cong. ね có nét dọc dài ở bên trái.'],
  ['Hàng H','Phân biệt fu và ho','Đọc ha, hi, fu, he, ho. Với ふ, thổi nhẹ qua hai môi, không cắn môi dưới. Trong các từ hôm nay は đọc là ha.',
    'ふね|thuyền','ほね|xương','はな|hoa','ひと|người','ほし|ngôi sao','ふ','はほ','Bên phải は có một nét ngang. Bên phải ほ có hai nét ngang.'],
  ['Ôn cuối tuần','Tự đọc những chữ đã học','Đọc từng chữ mà không nhìn phiên âm. Nếu chưa chắc, thử nhớ lại một từ có chứa chữ đó. Hôm nay không thêm chữ mới.']
]
const letters = d => firstRows.slice(0,d).join('')
const soundOf = c => all['Kana-kana-id:'+c][1]
const spell = word => [...word].map(soundOf).join(' · ')
const splitWord = pair => pair.split('|')
const learnedLetters = () => [...letters(6)].filter(c => state.cards[kanaKeys(c)[0]] || book.events.some(e=>e.mode==='read' && e.text===c))
function starterHome(d) {
  const lesson=starter[d-1], run=book.runs[d]
  const done=book.completed[d]
  const count=Object.keys(book.completed).length
  const other=Object.keys(book.runs).find(k=>+k!==d)
  const empty=d===7&&!learnedLetters().length
  const action=run?'Tiếp tục · '+(run.index+1)+'/'+run.steps.length:done?'Luyện lại':empty?'Về buổi đầu':'Bắt đầu học'
  const next=starter.findIndex((_,i)=>!book.completed[i+1])+1
  const rows=starter.map(([name,goal],i)=>
    `<button class="route ${d===i+1?'selected':''}" onclick="starterHome(${i+1})"><span>${book.completed[i+1]?'✓':i+1}</span><div>${name}<small>${goal}</small></div>›</button>`).join('')
  view(0,`<div class="today"><div class="today-left"><section class="begin landscape"><small>HIRAGANA　 /　BUỔI ${d} TRÊN 7</small>
    <h1>${lesson[0]}</h1><div lang="ja">${firstRows[d-1]||'あ 〜 ほ'}</div>
    <p>${empty?'Bạn chưa có chữ nào để ôn.':lesson[1]}</p>
    ${button(action,empty?'change(1)':'openStarter('+d+')')}
    <div class="week-track">${starter.map((_,i)=>'<i class="'+(book.completed[i+1]?'complete':i+1===d?'current':'')+'"></i>').join('')}</div>
    <small>${count}/7 buổi · khoảng 15 phút/buổi</small></section>
    ${todayQueue()}
    ${!bookDB?'<p role="alert">Cần cho phép lưu dữ liệu trang để học từng bước.</p>':''}
    ${other?button('Học tiếp buổi '+other,'openStarter('+other+')','wide'):done&&next&&next!==d?button('Sang buổi '+next+' →','change('+next+')','wide'):''}
    ${done?button('Xem kết quả buổi '+d,'starterResult('+d+')','wide'):''}

    ${examResume()}${welcomeReview()}${resumePanel()}
    ${due().length?button('Ôn thẻ đến hạn · '+due().length,'study(studyPlan().review,home)','wide'):''}
    </div><div class="today-right"><article class="steps"><h2>Tuần đầu của bạn</h2>${rows}</article></div>
    <div class="catalogue">${unitLinks()}
    ${button('Nói nhại · 16 câu mẫu','speechLab()','wide')}${button('16 chủ đề từ vựng','topicIndex()','wide')}${glossaryButton()}
    ${d===7?bridgePanel()+button('Sang Katakana →','change(8)','wide'):''}
    ${state.day!==d?button('← Trở về buổi đang học','home()','wide'):`<details><summary>Thẻ học và bài luyện thêm</summary>${planPanel()}
      ${button('Học theo lịch thẻ','openPlan()','wide')}${d===1?introPanel()+button('Kiểm tra nhanh','quick()'):''}
    </details>`}</div></div>`)
}
function openStarter(d) {
  state.day=d
  save()
  if(book.runs[d])return showStarter(d)
  const missed=new Set(starterErrors().map(a=>a.text))
  const row=d===7?shuffle(learnedLetters()).sort((a,b)=>Number(missed.has(b))-Number(missed.has(a))).slice(0,20):[...firstRows[d-1]]
  if(!row.length)return home()
  const steps=[{mode:'teach',text:row.join('')}]
  if(d!==7) {
    const lesson=starter[d-1]
    for(const text of shuffle(row)){
      const pool=shuffle([...new Set([...lesson[9],...row])].filter(c=>c!==text&&learnable(c,d)))
      if(lesson[9].includes(text)){
        const twin=[...lesson[9]].find(c=>c!==text)
        if(learnable(twin,d))pool.sort((a,b)=>Number(b===twin)-Number(a===twin))
      }
      steps.push({mode:'listen',text,options:shuffle([text,...pool.slice(0,2)])})
    }
    steps.push({mode:'words'},{mode:'ink',text:lesson[8]})
  }
  steps.push(...shuffle(row).map(text=>({mode:'read',text})))
  const pairs=d===7?['かさ|ô che mưa','はな|hoa','あお|màu xanh lam'].filter(pair=>
    [...splitWord(pair)[0]].every(c=>learnedLetters().includes(c))).slice(0,2):[starter[d-1][5]]
  for(const pair of pairs) {
    const [text,meaning]=splitWord(pair)
    const options=shuffle([...new Set([...text,...shuffle(row)])].slice(0,5))
    steps.push({mode:'join',text,meaning,options})
  }
  editBook(b=>b.runs[d]={steps,index:0,start:b.events.length},()=>showStarter(d))
}
function learnable(c,d) {
  return firstRows[d-1].includes(c)||learnedLetters().includes(c)
}
function advanceStarter(d) {
  editBook(b=>{
    const r=b.runs[d]
    if(++r.index===r.steps.length) {
      b.completed[d]={at:Date.now(),start:r.start,quiet:!!r.quiet}
      delete b.runs[d]
    }
  },()=>book.runs[d]?showStarter(d):starterResult(d))
}
function listenButton(text,label='▶ Nghe') {
  return button(label,`say('${text}')`)
}
function letterTiles(text) {
  return '<div class="kana-grid">'+[...text].map(c=>
    button(`<span lang="ja">${c}</span><small>${soundOf(c)}</small>`,`say('${c}')`)).join('')+'</div>'
}
function showStarter(d) {
  const r=book.runs[d], s=r.steps[r.index], lesson=starter[d-1]
  const {mode,text}=s
  const title={teach:lesson[0],listen:'Bạn nghe thấy âm nào?',words:'Đọc theo từng nhịp',ink:'Tập viết',read:'Chữ này đọc thế nào?',join:'Ghép chữ thành từ'}
  let body=''
  if(mode==='teach') {
    body='<p>'+lesson[2]+'</p>'
    if(d!==7)body+=letterTiles(text)+'<small>Chạm vào chữ để nghe. Ưu tiên bản thu, dùng giọng máy khi cần.</small><div class="soft">'+lesson[10]+'</div>'+button('Học không âm thanh','quietStarter('+d+')','wide')
    else body+='<p>Hôm nay ôn '+text.length+' chữ đã gặp.</p>'
  }
  if(mode==='listen')body=`<div class="center">${button('▶ Phát âm mẫu',`hearPrompt('${text}')`)}</div>
    <fieldset disabled class="kana-grid" id="sounds">${s.options.map(c=>button(c,`answerStarter(${d},'${c}')`,'jp')).join('')}</fieldset>
    <small>Điều chỉnh tốc độ trong mục Âm thanh.</small>${button('Chuyển sang học bằng mắt','quietStarter('+d+')','wide')}`
  if(mode==='words')body=lesson.slice(3,5).map(pair=>{
    const [word,vi]=splitWord(pair)
    return `<div class="soft">${letterTiles(word)}<p>${spell(word)} · ${vi}</p>${listenButton(word,'▶ Nghe cả từ')}
      ${button('Tra và lưu '+word,`wordDialog('Buổi ${d}',['basic-${word}'])`)}</div>`
  }).join('')
  if(mode==='ink')body=`<p>Tô theo mẫu, sau đó ẩn mẫu và thử viết lại. Điểm chỉ so hình nét.</p>
    <div class="kana-grid">${[...firstRows[d-1]].map(c=>button(c,`pad('${c}')`,'jp')).join('')}</div>
    <div id="ink"></div>`
  if(mode==='read')body=`<div class="glyph" lang="ja">${text}</div>
    <form onsubmit="event.preventDefault();answerStarter(${d},$('#reading').value)">
    <label for="reading">Gõ phiên âm Latin</label>
    <input id="reading" autocapitalize="none" autocomplete="off" spellcheck="false" required maxlength="8">
    <button class="primary wide">Kiểm tra</button></form>${button('Gợi ý','starterHint('+d+')')}`
  if(mode==='join')body=`<div class="soft center"><strong class="jp">${spell(text)}</strong><br>${esc(s.meaning)}</div>
    <div class="glyph" id="tiles" lang="ja"></div><div class="kana-grid">${s.options.map(c=>button(c,`addTile('${c}',${text.length})`,'jp')).join('')}</div>
    ${button('Xóa một chữ',"$('#tiles').textContent=$('#tiles').textContent.slice(0,-1)")}
    ${button('Kiểm tra',`answerStarter(${d},$('#tiles').textContent)`,'wide primary')}`
  const next=button(r.index===r.steps.length-1?'Xem kết quả':'Tiếp tục →','advanceStarter('+d+')','wide primary')
  view(0,`<article class="guided"><small>BUỔI ${d}　·　BƯỚC ${r.index+1}/${r.steps.length}</small>
    <progress value="${r.index+1}" max="${r.steps.length}"></progress>
    <h2>${title[mode]}</h2><div id="activity">${body}</div><div id="coach" aria-live="polite"></div>
    <div id="forward" ${['join','read','listen'].includes(mode)&&!s.result?'hidden':''}>${next}</div></article>
    ${button('← Tạm dừng','home()')} <small>Đã lưu bước hiện tại</small>`)
  if(mode==='ink')pad(text)
  if(s.result)starterFeedback(d,s)
  else if(s.hint)$('#coach').textContent='Âm đầu là '+soundOf(text)[0]+'. '+(d<7?lesson[10]:'Thử nhớ một từ chứa chữ này.')
}
function addTile(c,n) {
  if($('#tiles').textContent.length<n)$('#tiles').textContent+=c
}
function quietStarter(d) {
  editBook(b=>{
    const r=b.runs[d]
    r.steps=r.steps.filter((s,i)=>i<r.index||s.mode!=='listen')
    if(r.steps[r.index].mode==='teach')r.index++
    r.quiet=true
  },()=>showStarter(d))
}
function starterHint(d) {
  editBook(b=>{
    const r=b.runs[d]
    r.steps[r.index].hint=true
  },()=>showStarter(d))
}
function answerStarter(d,value) {
  const r=book.runs[d], s=r.steps[r.index]
  const answer=value.trim().toLowerCase()
  if(s.result||!answer||s.mode==='join'&&answer.length!==s.text.length)return msg('Hãy điền đủ câu trả lời.')
  const expected=s.mode==='read'?soundOf(s.text):s.text
  const result={d,mode:s.mode,text:s.text,answer,ok:answer===expected,hint:!!s.hint,retry:!!s.retry,at:Date.now()}
  editBook(b=>{
    const run=b.runs[d]
    run.steps[r.index].result=result
    b.events.push(result)
    if(!result.ok&&!s.retry)run.steps.splice(r.index+3,0,{...s,retry:true,hint:false})
  },()=>showStarter(d))
}
function starterFeedback(d,s) {
  const a=s.result
  const word=s.mode==='join'
  const diff=[...s.text].findIndex((c,i)=>a.answer[i]!==c)
  const explain=a.ok?'':word?'Nhịp '+(diff+1)+' cần '+s.text[diff]+' ('+soundOf(s.text[diff])+').':
    s.mode==='listen'?a.answer+' đọc là '+soundOf(a.answer)+'.':(d<7?starter[d-1][10]:'Đọc chậm rồi nhắc lại.')
  $('#activity').innerHTML=`<div class="glyph" lang="ja">${s.text}</div><p class="center jp">${spell(s.text)}</p>`
  $('#coach').innerHTML=`<div class="feedback ${a.ok?'':'bad'}"><strong>${a.ok?(a.hint?'Đúng sau gợi ý':'Chính xác'):'Bạn đã nhập '+esc(a.answer)}</strong>
    <p>${a.ok?esc(s.meaning||'Hãy thử đọc to một lần nữa.'):explain}</p>${listenButton(s.text,'▶ Nghe mẫu')}
    ${!a.ok&&s.mode==='listen'?listenButton(a.answer,'So sánh '+a.answer):''}</div>`
}
function starterResult(d) {
  const answers=book.events.slice(book.completed[d].start).filter(a=>a.d===d&&!a.retry)
  const reads=answers.filter(a=>a.mode==='read').slice(-(d===7?20:5))
  const score=reads.filter(a=>a.ok&&!a.hint).length
  const weak=reads.filter(a=>!a.ok||a.hint).map(a=>a.text)
  const hearing=answers.filter(a=>a.mode==='listen')
  const combined=answers.filter(a=>a.mode==='join')
  const passed=score>=Math.ceil(reads.length*.8)&&combined.every(a=>a.ok)
  view(0,`<section class="begin"><small>BUỔI ${d}　/　KẾT QUẢ</small><h1>${score}/${reads.length} chữ</h1><p>Tự đọc đúng ngay lần đầu</p>
    ${button(passed&&d<7?'Học buổi '+(d+1)+' →':'Luyện lại',passed&&d<7?'change('+(d+1)+')':'openStarter('+d+')')}</section>
    <article><h2>${weak.length?'Ôn lại những chữ này':'Bạn đã đọc trọn nhóm chữ'}</h2>${letterTiles(weak.join(''))}
    <p>Ghép từ · ${combined.filter(a=>a.ok).length}/${combined.length}</p>
    ${d===7?'':'<p>Nghe · '+hearing.filter(a=>a.ok).length+'/5 đúng · '+(5-hearing.length)+' chưa thử</p>'}
    <p>${passed?'Bạn có thể đi tiếp.':'Hãy luyện lại nhóm này trước khi đi tiếp.'}</p></article>
    ${welcomeReview()}${d===7?bridgePanel():''}${button('Về hôm nay','home()')}`)
}
