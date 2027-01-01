// The first option in each source row is correct.
function tests() {
  view(
    3,
    `<h2>Phòng luyện JLPT</h2><article><b>Bài ngắn tự soạn</b><p>8 câu mỗi cấp · 10 phút. Mỗi cấp có một bộ cố định, thứ tự đáp án thay đổi. Cần giọng Nhật để nghe. Rời bài sẽ mất lượt đang làm.</p><div class="row">${Object.keys(
      exams,
    )
      .map((l) => button(l, `begin('${l}')`, 'primary'))
      .join('')}</div></article>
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
  session = {
    l,
    answers: Array(8).fill(-1),
    orders: exams[l].map(() => shuffle([0, 1, 2, 3])),
    end: Date.now() + 600000,
  }
  question(0)
}
function question(i) {
  const { l, answers, orders, end } = session
  const [tag, q, options, , audio] = exams[l][i]
  view(
    3,
    `<article><div class="row"><strong>${l} · ${tag}　${i + 1}/8</strong><b id="clock"></b></div><p class="jp">${q}</p>${audio ? button('▶ Nghe', `say(exams[session.l][${i}][4])`) : ''}
 ${orders[i].map((j) => button(options.split('/')[j], `session.answers[${i}]=${j};question(${i})`, 'wide ' + (answers[i] === j ? 'on' : ''))).join('')}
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
  if (
    !auto &&
    session.answers.includes(-1) &&
    !confirm('Còn câu bỏ trống. Nộp bài luôn?')
  )
    return
  state.history.push({
    level: session.l,
    answers: session.answers,
    at: Date.now(),
  })
  state.history = state.history.slice(-100)
  save()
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
    `<article><h2>${h.level} · ${r.total}/8 câu đúng</h2>${r.scores.map((s, j) => ['Kiến thức', 'Đọc', 'Nghe'][j] + ' ' + Math.round(s * 100) + '%').join(' · ')}<p class="soft">${r.tip}</p>${button('← Phòng luyện', 'tests()')}</article>` +
      exams[h.level]
        .map(([tag, q, opts, why, audio], j) => {
          const a = h.answers[j],
            o = opts.split('/')
          return `<article class="${a === 0 ? '' : 'bad'}"><strong>${j + 1} · ${tag} · ${a === 0 ? 'Đúng' : a === -1 ? 'Bỏ trống' : 'Sai'}</strong><p>${q}</p>${audio ? `<p>${audio}</p>${button('▶ Nghe lại', `say(exams['${h.level}'][${j}][4])`)}` : ''}<p>Bạn chọn ${o[a] || '—'}　·　Đáp án <strong>${o[0]}</strong></p>${why}</article>`
        })
        .join(''),
  )
}
