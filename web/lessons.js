// Use day seven for review.
function change(d) {
  state.day = Math.min(238, Math.max(1, d))
  save()
  home()
}
const firstRows = ['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ']
const kanaKeys = text => [...text].map(c => 'Kana-kana-id:' + c)
function remainingHira() {
  const taught = new Set(kanaKeys(firstRows.join('')))
  return Object.keys(all).filter(k => k.startsWith('Kana-kana-id:') && !taught.has(k) && /^[ぁ-ゖ]+$/.test(all[k][0]))
}
function batch() {
  const w = week(),
    d = (state.day - 1) % 7,
    l = level(w)
  if (w >= 23 && w < 26) return []
  if (w === 0) {
    if (d < 6) return kanaKeys(firstRows[d])
    return kanaKeys(firstRows.join('')).filter(k => state.cards[k])
  }
  const [first, n] = {
    Kana: [w, 6],
    N5: [2, 30],
    N4: [7, 30],
    N3: [12, 66],
    N2: [26, 48],
  }[l]
  const ids = []
  for (const t of Object.keys(db[l])) {
    const size = l === 'Kana' ? 104 : db[l][t].length
    const a = (w - first) * 6 + (d === 6 ? 0 : d)
    for (
      let i = Math.floor((size * a) / n);
      i < Math.floor((size * (a + (d === 6 ? 6 : 1))) / n);
      i++
    )
      ids.push(cardKey(l, t, i + (w === 1 ? 104 : 0)))
  }
  return d === 6 ? ids.filter(k => state.cards[k]) : ids
}
const drills = [
  'Che phần nghĩa. Đọc mẫu 3 lần và tìm từ khóa.',
  'Viết từ trí nhớ 5 mục, so từng nét và sửa ngay.',
  'Thay chủ thể hoặc thời gian, đặt 3 câu mới.',
  'Nghe 3 lần, chép một câu rồi so với bản chữ.',
  'Nói nhại 5 lượt và tự kể lại trong 30 giây.',
  'Làm bài ứng dụng bên trên và giải thích đáp án.',
  'Kiểm tra sau một đêm. Ghi 3 lỗi và hẹn ngày ôn.',
]
const mock = [
  [
    'Chuẩn bị tập 2012, tách đáp án.',
    'Làm đủ ba phần có đồng hồ.',
    'Chữa từ và ngữ pháp, ghi đáp án đoán.',
    'Chữa đọc, đánh dấu căn cứ từng câu.',
    'Chép đoạn nghe sai rồi nghe lại.',
    'Giải lại 10 câu khó, không nhìn lời giải.',
    'So tỷ lệ đúng từng nhóm, chọn điểm yếu nhất.',
  ],
  [
    'Xếp lỗi theo tần suất và nguyên nhân.',
    'Ghép 10 cặp từ dễ lẫn, viết ngữ cảnh.',
    'Đổi 5 câu sang mẫu ngữ pháp gần nghĩa.',
    'Đọc hai đoạn mới, gạch căn cứ.',
    'Nghe hai đoạn mới một lượt, ghi ý chính.',
    'Giải lại lỗi sau 24 giờ.',
    'Chọn chiến lược phân bổ thời gian từng phần.',
  ],
  [
    'Làm tập 2018 trong điều kiện thi.',
    'Chữa kiến thức và ghi lý do loại đáp án.',
    'Chữa đọc, tìm từ nối gây nhầm.',
    'Chữa nghe bằng bản chép lời.',
    'Ôn 20 lỗi quan trọng nhất.',
    'Ôn nhẹ và chuẩn bị giấy tờ.',
    'Nghỉ ngơi, kiểm tra giờ đi và địa điểm.',
  ],
]
function home() {
  if(state.day<=7)return starterHome(state.day)
  const d = state.day,
    w = week(),
    [title, theory, jp, meaning, task] = course[w],
    q = due(),
    ids = batch()
  const last = state.history.findLast((h) => h.level === level(w)),
    info = last ? report(last) : null
  const review = d % 7 === 0
  const plan = studyPlan()
  const tip = q.length
    ? `Có ${q.length} thẻ đến hạn. Ôn trước, nếu còn trên 30 thẻ thì tạm dừng học mới.`
    : last
      ? info.tip
      : 'Đọc to ví dụ, che nghĩa rồi thử giải thích bằng lời của bạn.'
  view(
    0,
    `<section><small>${level(w)}　/　TUẦN ${w + 1}　•　NGÀY ${d > 182 ? d - 182 : d} / ${d > 182 ? 56 : 182}</small>
 <h1>${title}</h1>${button(plan.review.length?'Ôn đến hạn →':plan.newCards.length?'Học thẻ →':w>=23&&w<26?'Luyện thi →':'Đã ôn xong','openPlan()')}
 <progress value="${Object.keys(state.done).filter((k) => state.done[k] && k > 182 === d > 182).length}" max="${d > 182 ? 56 : 182}"></progress></section>${resumePanel()}${recallPanel()}${introPanel()}${planPanel()}
 <article><b>${review ? 'Ôn cuối tuần' : 'Bài học tuần ' + (w + 1)}</b><p>${theory}</p><div class="soft"><div class="jp" lang="ja">${jp}</div>${meaning}<div class="row">${button('▶ Nghe mẫu', 'say(course[week()][2])')}${button('Luyện nói', 'speak(course[week()][2])')}</div><small>Nhận giọng có thể gửi tiếng nói qua dịch vụ của thiết bị. Chỉ so bản chép lời.</small></div>
 <strong>${['Đọc và nhận diện', 'Viết từ trí nhớ', 'Đặt câu mới', 'Nghe rồi chép', 'Nói nhại', 'Tự kiểm tra', 'Chữa lỗi'][(d - 1) % 7]}</strong><p>${mock[w - 23]?.[(d - 1) % 7] || drills[(d - 1) % 7]}</p><p>${task}</p>${button('Kiểm tra nhanh', 'quick()', 'primary')} ${ids.length ? button('Bộ thẻ hôm nay', 'study(batch(),home)') : ''}</article>
 ${d===25?libraryLink():''}${welcomeReview()}${d===8?bridgePanel():''}<article><h2>Gợi ý cho bạn</h2>${tip}
 ${button(state.done[d] ? '✓ Đã học · bỏ dấu' : 'Đánh dấu đã học', 'toggleDay()', 'wide')}</article><div class="row">${button('← Ngày trước', 'change(state.day-1)')}${button('Ngày sau →', 'change(state.day+1)')}</div>`,
  )
}
function bridgePanel() {
  const groups = ['M, Y, R, W và ん','Âm có dấu','Âm ghép']
  const keys = remainingHira()
  return '<article><h2>Học tiếp Hiragana</h2><p>Hoàn thành từng nhóm trước khi chuyển sang Katakana.</p>' +
    groups.map((label,i)=>{
      const part = keys.slice([0,16,41][i],[16,41,74][i])
      const left = part.filter(k=>!state.cards[k])
      return button(label+' · '+(part.length-left.length)+'/'+part.length,
        'study('+JSON.stringify((left.length?left:part).slice(0,5)).replaceAll('"','&quot;')+',home)','wide')
    }).join('')+'</article>'
}
function toggleDay() {
  state.done[state.day] = !state.done[state.day]
  save()
  home()
}
function road() {
  view(
    1,
    `<h2>26 tuần hướng tới N3</h2><p>6 buổi × 3 giờ mỗi tuần và một ngày ôn nhẹ. Sau một đêm, thử nhớ 20 mục. Nếu chưa đúng 16, quay lại phần yếu. Đây là mốc tự học, không bảo đảm đỗ.</p>` +
      unitLinks()+button('Nói nhại · 16 câu mẫu','speechLab()','wide')+button('16 chủ đề từ vựng','topicIndex()','wide')+libraryLink()+course
        .map(
          ([title, desc], i) =>
            `${i === 26 ? '<h2>8 tuần làm quen N2</h2><p>Học tiếp theo tốc độ của bạn.</p>' : ''}<article><details ${i === week() ? 'open' : ''}><summary>${i + 1} · ${level(i)}　${title}</summary>${desc}<div>${Array.from({ length: 7 }, (_, j) => button((state.done[i * 7 + j + 1] ? '✓ ' : '') + (i * 7 + j + 1), 'change(' + (i * 7 + j + 1) + ')')).join(' ')}</div></details></article>`,
        )
        .join(''),
  )
}
const shuffle = (a) => {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function quick() {
  const [, , , , , prompt, choices, why] = course[week()]
  view(
    0,
    `<article><h2>Kiểm tra tuần ${week() + 1}</h2><p class="jp">${prompt}</p><div id="choices">${shuffle(
      [0, 1, 2, 3],
    )
      .map((i) => button(choices.split('/')[i], 'feedback(' + i + ')', 'wide'))
      .join(
        '',
      )}</div><div id="reason"></div></article>${button('← Bài hôm nay', 'home()')}`,
  )
}
function feedback(i) {
  const c = course[week()]
  $('#reason').innerHTML =
    `<div class="feedback ${i ? 'bad' : ''}"><b>${i ? 'Xem lại' : 'Chính xác'} · ${c[6].split('/')[0]}</b><p>${c[7]}</p></div>`
}
