let intro
function introPanel() {
  const i = state.day - 1
  const next = Object.keys(state.intro || {}).find(
    (k) => intro[k] && state.intro[k] > 0 && state.intro[k] <= Date.now(),
  )
  const reminder =
    next === undefined
      ? ''
      : button(
          'Ôn sau 24 giờ · ngày ' + (+next + 1),
          'daily(' + next + ',true)',
          'wide primary',
        )
  if (!intro[i]) return reminder
  const [name, rule, ja, vi, mistake] = intro[i]
  const started = state.intro?.[i]
  const status =
    started === 0
      ? 'Đã hoàn thành câu ôn'
      : started
        ? 'Câu mới mở lúc ' + new Date(started).toLocaleString('vi-VN')
        : 'Làm đúng để mở câu ôn sau 24 giờ'
  return (
    reminder +
    `<article><b>Nhập môn · Ngày ${state.day}</b><h2>${name}</h2><p>${rule}</p>
 <div class="soft"><div lang="ja" class="jp">${ja}</div>${vi}<div class="row">${button('▶ Nghe ví dụ', 'say(intro[' + i + '][2])')}</div></div>
 <p><strong>Dễ nhầm</strong> · ${mistake}</p>
 ${button('Luyện bài ngày ' + state.day, 'daily(' + i + ')', 'primary')}<p><small>${status}</small></p></article>`
  )
}
function daily(i, repeat = false) {
  if (repeat && !(state.intro?.[i] > 0 && state.intro[i] <= Date.now()))
    return home()
  const [q, opts] = intro[i].slice(repeat ? 8 : 5)
  view(
    0,
    `<article><b>${repeat ? 'Ôn sau 24 giờ' : 'Bài hôm nay'} · Ngày ${i + 1}</b><h2>${intro[i][0]}</h2>
 <p class="jp">${q}</p><div id="daily">${shuffle([0, 1])
   .map((j) =>
     button(
       opts.split('/')[j],
       'gradeDaily(' + [i, repeat, j].join(',') + ')',
       'wide',
     ),
   )
   .join('')}</div>
 <div role="status" id="details"></div></article>${button('← Hôm nay', 'home()')}`,
  )
}
function gradeDaily(i, repeat, j) {
  const note = intro[i][repeat ? 10 : 7]
  let tip = 'Đọc lại giải thích và thử lại.'
  if (j === 0) {
    state.intro ??= {}
    if (repeat) state.intro[i] = 0
    else state.intro[i] ??= Date.now() + 86400000
    save()
    tip = state.intro[i]
      ? 'Hẹn ôn lúc ' + new Date(state.intro[i]).toLocaleString('vi-VN')
      : 'Đã hoàn thành câu ôn.'
    document
      .querySelectorAll('#daily button')
      .forEach((b) => (b.disabled = true))
  }
  $('#details').innerHTML =
    `<div class="feedback ${j ? 'bad' : ''}"><strong>${j ? 'Chưa đúng' : 'Chính xác'}</strong><p>${note}</p>${tip}</div>`
}
