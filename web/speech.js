// Compare text only, not pitch.
function hearPrompt(text) {
  const group = $('#sounds')
  say(text, () => { group.disabled = false })
}
function say(text, ended) {
  if (!window.speechSynthesis) return msg('Thiết bị chưa có dịch vụ đọc.')
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ja-JP'
  const voices = speechSynthesis.getVoices()
  const japanese = voices.filter(v => /^ja([-_]|$)/i.test(v.lang))
  if (voices.length && !japanese.length)
    return msg('Chưa có giọng Nhật. Cài giọng tiếng Nhật hoặc chọn học bằng mắt.')
  const voice = japanese.find(v=>v.localService) || japanese[0]
  if (voice) u.voice = voice
  if (ended) u.onend = ended
  u.rate = 0.9
  u.onerror = (e) => {
    if (!['canceled', 'interrupted'].includes(e.error))
      msg('Kiểm tra giọng đọc tiếng Nhật trên thiết bị.')
  }
  speechSynthesis.speak(u)
}
function speak(text) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!R)
    return msg('Thiết bị chưa hỗ trợ nhận giọng. Thử Chrome và cho phép micro.')
  if (mic) mic.abort()
  window.speechSynthesis?.cancel()
  const r = (mic = new R())
  r.lang = 'ja-JP'
  r.onerror = () => {
    if (mic === r)
      msg('Chưa nghe được. Kiểm tra quyền micro, dịch vụ giọng nói và mạng.')
  }
  r.onresult = (e) => {
    if (mic !== r) return
    const heard = e.results[0][0].transcript
    const norm = (s) =>
      s
        .normalize('NFKC')
        .replace(/[\s、。！？,.!?]/g, '')
        .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    const x = norm(text),
      y = norm(heard)
    let row = Array.from({ length: y.length + 1 }, (_, i) => i)
    for (let i = 0; i < x.length; i++) {
      const next = [i + 1]
      for (let j = 0; j < y.length; j++)
        next.push(
          Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(x[i] !== y[j])),
        )
      row = next
    }
    const same =
      deck &&
      all[deck[pos]] &&
      text === target() &&
      deck[pos].includes('vocab') &&
      norm(all[deck[pos]][0]) === y
    msg(
      'Nghe được “' +
        heard +
        '” · Khớp văn bản ' +
        (same
          ? 100
          : Math.round(
              100 * (1 - row.at(-1) / Math.max(x.length, y.length, 1)),
            )) +
        '%. Kanji và từ đồng âm có thể làm lệch điểm. Chưa đo cao độ hay âm vị.',
    )
  }
  msg('Đang nghe…')
  try {
    r.start()
  } catch {
    msg('Không mở được micro.')
  }
}
