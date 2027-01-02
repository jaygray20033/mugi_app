// Check each stroke in drawing order.
let lines, draw
function pad(c) {
  $('#ink').innerHTML =
    `<div class="pad"><svg viewBox="0 0 109 109">${paths[c].map((d, i) => `<path pathLength="1" style="animation-delay:${i * 0.55}s" d="${d}"/>`).join('')}</svg><canvas width="500" height="500" aria-label="Viết tay"></canvas></div>${button('Ẩn/hiện', `$('.pad').classList.toggle('muted')`)} ${button('Lùi nét', 'lines.pop();draw()')} ${button('Viết lại', `pad('${c}')`)}<p></p>${button('Chấm chữ', 'grade()', 'primary')}<p id="grade"></p>`
  $('#ink').insertAdjacentHTML('afterbegin','<strong class="ink-label">'+esc(c)+' · '+paths[c].length+' nét</strong>')
  const cv = $('canvas'),
    ctx = cv.getContext('2d')
  lines = []
  let pointer
  draw = () => {
    $('#grade').textContent = lines.length + ' / ' + paths[c].length + ' nét'
    ctx.clearRect(0, 0, 500, 500)
    ctx.lineWidth = 15
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = '#173c39'
    for (const line of lines) {
      ctx.beginPath()
      ctx.moveTo(...line[0])
      for (const pt of line) ctx.lineTo(...pt)
      ctx.stroke()
    }
  }
  const point = (e) => [
    (e.offsetX * 500) / cv.clientWidth,
    (e.offsetY * 500) / cv.clientHeight,
  ]
  cv.onpointerdown = (e) => {
    if (!e.isPrimary) return
    pointer = e.pointerId
    cv.setPointerCapture(pointer)
    lines.push([point(e)])
    draw()
  }
  cv.onpointermove = (e) => {
    if (e.pointerId === pointer && lines.length) {
      lines.at(-1).push(point(e))
      draw()
    }
  }
  cv.onlostpointercapture = () => (pointer = null)
  draw()
}
function grade() {
  const refs = [...document.querySelectorAll('.pad svg path')]
  const distances = refs.map((path, i) => {
    if (!lines[i] || lines[i].length < 2) return 1
    const mine = document.createElementNS(path.namespaceURI, 'path')
    mine.setAttribute('d', 'M' + lines[i].join(' L'))
    const a = path.getTotalLength(),
      b = mine.getTotalLength()
    if (b < 6) return 1
    let sum = 0
    for (let j = 0; j < 24; j++) {
      const u = path.getPointAtLength((a * j) / 23),
        v = mine.getPointAtLength((b * j) / 23)
      sum += Math.hypot(u.x / 109 - v.x / 500, u.y / 109 - v.y / 500)
    }
    return Math.min(1, (sum * 4) / 24)
  })
  const score = Math.round(
    (distances.reduce((s, v) => s + 1 - v, 0) * 100) /
      Math.max(lines.length, refs.length),
  )
  $('#grade').textContent =
    score +
    '/100 theo mẫu · ' +
    (lines.length !== refs.length
      ? 'Đã viết ' + lines.length + ' nét, cần ' + refs.length
      : score >= 85
        ? 'Thử viết khi ẩn mẫu.'
        : 'Xem vị trí, chiều và thứ tự nét ' +
          (1 + distances.indexOf(Math.max(...distances))))
}
