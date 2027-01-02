// Store the draft with its original answer order and deadline.
function examDraft(){
  try{
    const d=JSON.parse(localStorage.mugiExam||'null')
    if(d?.version===1&&Object.hasOwn(exams,d.l)&&Number.isSafeInteger(d.end)&&
       d.answers?.length===8&&d.answers.every(a=>[-1,0,1,2,3].includes(a))&&
       d.orders?.length===8&&d.orders.every(o=>Array.isArray(o)&&[...o].sort().join()==='0,1,2,3')&&
       Number.isInteger(d.cursor)&&d.cursor>=0&&d.cursor<8&&Array.isArray(d.flags))return d
  }catch{}
}
function examResume(){
  const d=examDraft()
  if(!d)return ''
  const left=Math.ceil((d.end-Date.now())/60000)
  return `<article class="resume-exam"><b>${d.l} · ${d.answers.filter(a=>a!==-1).length}/8 đã chọn</b>
    <p>${left>0?'Còn khoảng '+left+' phút · Đồng hồ vẫn chạy khi rời bài.':'Đã hết giờ. Mở để chốt kết quả.'}</p>
    ${button(left>0?'Tiếp tục câu '+(d.cursor+1):'Xem kết quả','resumeExam()','wide primary')}</article>`
}
function resumeExam(){
  session=examDraft()
  if(session)question(session.cursor)
  else tests()
}
function markQuestion(i){
  if(session.flags.includes(i))session.flags=session.flags.filter(j=>j!==i)
  else session.flags.push(i)
  question(i)
}
function selectAnswer(i,j){
  if(Date.now()>=session.end)return finish(true)
  session.answers[i]=j
  question(i)
}
function tests() {
  view(
    3,
    `<h2>Phòng luyện JLPT</h2>${examResume()}<article><b>Kiểm tra nhanh · 10 phút</b><p>8 câu mỗi cấp · một bộ cố định. Tự lưu trên thiết bị sau mỗi câu. Có phần nghe bằng giọng máy.</p><div class="row">${Object.keys(
      exams,
    )
      .map((l) => button(l, `begin('${l}')`, 'primary'))
      .join('')}</div></article>
 ${readingChoice()}${drillMenu()}
 <article><h2>Thi thử đủ giờ</h2><p>N3 · 30′ từ vựng, 70′ ngữ pháp và đọc, 40′ nghe. Mốc đỗ chính thức 95/180 và ít nhất 19/60 mỗi nhóm. Tỷ lệ đúng ở đây chưa quy đổi sang điểm JLPT.</p><a href="https://www.jlpt.jp/e/samples/sampleindex.html" target="_blank">Hai tập đề chính thức và đáp án ↗</a></article>
 <h2>Lịch sử</h2>${
   state.history.length
     ? state.history
         .map((h, i) =>
           button(
             h.level +
               ' · ' +
               new Date(h.at).toLocaleDateString('vi') +
               ' · ' +
               report(h).total +
               '/8　Xem chữa bài',
             'results(' + i + ')',
             'wide',
           ),
         )
         .reverse()
         .join('')
     : 'Chưa có lượt nộp.'
 }`,
  )
}
function begin(l) {
  const draft=examDraft()
  if(draft){
    if(draft.end<=Date.now()||draft.l===l)return resumeExam()
    if(!confirm('Bắt đầu '+l+' sẽ thay bài '+draft.l+' đang dở. Tiếp tục?'))return
  }
  session = {
    l,version:1,flags:[],cursor:0,
    answers: Array(8).fill(-1),
    orders: exams[l].map(() => shuffle([0, 1, 2, 3])),
    end: Date.now() + 600000,
  }
  question(0)
}
function question(i) {
  if(session.end<=Date.now())return finish(true)
  session.cursor=i
  let stored=true
  try{localStorage.mugiExam=JSON.stringify(session)}catch{stored=false}
  const { l, answers, orders, end } = session
  const [tag, q, options, , audio] = exams[l][i]
  view(
    3,
    `<article><div class="row"><strong>${l} · ${tag}　${i + 1}/8</strong><b id="clock"></b></div><p class="jp">${q}</p>${audio ? button('▶ Nghe', `say(exams[session.l][${i}][4])`) : ''}
 ${orders[i].map((j) => button(options.split('/')[j], `selectAnswer(${i},${j})`, 'wide ' + (answers[i] === j ? 'on' : ''))).join('')}
 ${button(session.flags.includes(i)?'★ Bỏ đánh dấu':'☆ Đánh dấu xem lại','markQuestion('+i+')')}
 <div class="exam-map">${answers.map((a,n)=>button((session.flags.includes(n)?'★ ':'')+(n+1),'question('+n+')',(n===i?'here ':'')+(a!==-1?'answered':''))).join('')}</div>
 <small>${stored?'Đã lưu trên máy · Màu xanh là câu đã chọn':'Chưa lưu được, kiểm tra bộ nhớ máy'}</small>
 <div class="row">${i ? button('← Trước', 'question(' + (i - 1) + ')') : ''}${i < 7 ? button('Sau →', 'question(' + (i + 1) + ')', 'primary') : button('Nộp bài', 'finish(false)', 'primary')}</div>Đã chọn ${answers.filter((a) => a >= 0).length}/8</article>`,
  )
  function tick() {
    const t = Math.ceil((end - Date.now()) / 1000)
    if (t <= 0) return finish(true)
    $('#clock').textContent =
      Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
  }
  timer = setInterval(tick, 500)
  tick()
}
function finish(auto) {
  if(!session||session.submitted)return
  if (
    !auto &&
    session.answers.includes(-1) &&
    !confirm('Còn câu bỏ trống. Nộp bài luôn?')
  )
    return
  session.submitted=true
  state.history.push({
    level: session.l,
    answers: session.answers,
    at: Date.now(),
  })
  state.history = state.history.slice(-100)
  save()
  localStorage.removeItem('mugiExam')
  session=null
  results(state.history.length - 1)
}
function report(h) {
  const v = h.answers.map((a) => Number(a === 0))
  const scores = [v.slice(0, 4), v.slice(4, 6), v.slice(6)].map(
    (a) => a.reduce((x, y) => x + y, 0) / a.length,
  )
  const total = v.reduce((x, y) => x + y, 0)
  return {
    total,
    scores,
    tip:
      total === 8
        ? 'Đã đúng cả 8 câu. Hãy thử một đề chưa xem.'
        : [
            'Ôn từ và mẫu câu sai. Đặt một câu mới trước khi làm lại.',
            'Đọc lại, gạch chân ngoại lệ và mốc thời gian trước khi chọn.',
            'Nghe lại không nhìn lời thoại. Ghi động từ cuối và dấu hiệu đổi ý.',
          ][scores.indexOf(Math.min(...scores))],
  }
}
function results(i) {
  const h = state.history[i],
    r = report(h)
  view(
    3,
    `<article><h2>${h.level} · ${r.total}/8 câu đúng</h2>${r.scores.map((s, j) => ['Kiến thức', 'Đọc', 'Nghe'][j] + ' ' + s*[4,2,2][j]+'/'+[4,2,2][j]).join(' · ')}<p class="soft">${r.tip}</p>${r.total<8?button('Làm lại '+(8-r.total)+' câu sai hoặc bỏ trống','retryExam('+i+')','wide primary'):''}${button('← Phòng luyện', 'tests()')}</article>` +
      exams[h.level]
        .map(([tag, q, opts, why, audio], j) => {
          const a = h.answers[j],
            o = opts.split('/')
          return `<article class="${a === 0 ? '' : 'bad'}"><strong>${j + 1} · ${tag} · ${a === 0 ? 'Đúng' : a === -1 ? 'Bỏ trống' : 'Sai'}</strong><p>${q}</p>${audio ? `<p>${audio}</p>${button('▶ Nghe lại', `say(exams['${h.level}'][${j}][4])`)}` : ''}<p>Bạn chọn ${o[a] || '—'}　·　Đáp án <strong>${o[0]}</strong></p>${why}</article>`
        })
        .join(''),
  )
}
function retryExam(index){
  const h=state.history[index]
  const missed=h.answers.flatMap((a,i)=>a===0?[]:[i])
  let cursor=0,correct=0
  function next(){
    if(cursor===missed.length)return view(3,`<article><h2>Đã sửa đúng ${correct}/${missed.length}</h2><p>Điểm lần thi gốc được giữ nguyên.</p>${button('Xem lời giải','results('+index+')')}</article>`)
    const [tag,q,choices,why,clip]=exams[h.level][missed[cursor]]
    const options=choices.split('/')
    view(3,`<article><small>LÀM LẠI · ${h.level} · ${tag} · ${cursor+1}/${missed.length}</small><p class="jp">${q}</p>
      ${clip?listenButton(clip):''}<div id="redo">${shuffle(options).map(o=>button(esc(o),'','wide')).join('')}</div></article>`)
    document.querySelectorAll('#redo button').forEach(el=>el.onclick=()=>{
      const ok=el.textContent===options[0]
      correct+=Number(ok)
      $('#redo').innerHTML=`<div class="feedback ${ok?'':'bad'}">${ok?'Đúng':'Cần ôn lại'} · ${esc(options[0])}<p>${esc(why)}</p></div>${button('Tiếp tục','','primary')}`
      $('#redo button').onclick=()=>{cursor++;next()}
    })
  }
  next()
}
