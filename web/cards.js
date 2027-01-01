// Keep the current deck while flipping cards.
let filter = 'Kana',
  kind = 'kana',
  foundCards = []
function browse(l = filter) {
  filter = l
  if (!db[l][kind]) kind = Object.keys(db[l])[0]
  const options = (a, v) =>
    a
      .map(
        (t) =>
          `<option value="${t}" ${v === t ? 'selected' : ''}>${types[t] || t}</option>`,
      )
      .join('')
  view(
    2,
    `<h2>Thư viện thẻ</h2><small>Nghĩa tiếng Việt · Câu dịch tự động có nhãn riêng. Phân cấp tham khảo.</small><div class="row"><select aria-label="Cấp" onchange="browse(this.value)">${options(['Kana', 'N5', 'N4', 'N3', 'N2'], l)}</select><select aria-label="Nhóm" onchange="kind=this.value;list()">${options(Object.keys(db[l]), kind)}</select></div><input id="query" oninput="list()" placeholder="Tìm trong nhóm này…"><div id="list"></div>`,
  )
  $('#query').insertAdjacentHTML('beforebegin',glossaryButton())
  list()
}
function list(n = 30) {
  const query = $('#query').value.trim().toLowerCase()
  foundCards = Object.keys(all).filter(
    (k) =>
      k.startsWith(filter + '-' + kind + '-') &&
      all[k].join(' ').toLowerCase().includes(query),
  )
  $('#list').innerHTML =
    `<div class="row">${foundCards.length} thẻ ${foundCards.length ? button('Trộn 10 thẻ', 'study(shuffle(foundCards).slice(0,10),browse)', 'primary') : ''}</div>` +
    foundCards
      .slice(0, n)
      .map((k, i) =>
        button(
          esc(all[k][0]) +
            '　<small>' +
            esc(all[k][1] || all[k][2]) +
            '</small>',
          'study(foundCards,browse,' + i + ')',
          'wide',
        ),
      )
      .join('') +
    (foundCards.length > n ? button('Xem thêm', 'list(' + (n + 30) + ')') : '')
}
function study(keys, back, i = 0) {
  deck = keys
  returnTo = back
  card(i)
}
function card(i) {
  pos = i
  if (i<deck.length) localStorage.mugiSession=JSON.stringify({keys:deck,index:i,day:state.day})
  else localStorage.removeItem('mugiSession')
  if (i >= deck.length)
    return view(
      2,
      `<article><h2>Đã xem hết lượt</h2>${due().length} thẻ cần ôn. ${button('Trở về', 'returnTo()')}</article>`,
    )
  const [word, read, def, note, example, vi, id, , ruby, source] = all[deck[i]]
  const chars = [...word].filter((c) => paths[c])
  view(
    2,
    `<div class="row">${button('← Trở về', 'returnTo()')}<small>Thẻ ${i + 1} / ${deck.length}</small>${button('Bỏ qua', 'card(pos+1)')}</div><article class="center"><small>Thử đọc và nhớ nghĩa trước khi lật</small><h1 class="term" lang="ja">${esc(word)}</h1>
 ${button('▶ Nghe', 'say(target())')} ${button('Luyện nói', 'speak(target())')}
 <p><small>Micro có thể dùng dịch vụ mạng. Chỉ so bản chép lời.</small></p>
 ${recall()} ${button('Lật thẻ', 'reveal()', 'primary')}
 <div id="answer" hidden><div class="jp">${esc(read)}</div><strong>${esc(def)}</strong><p>${esc(note)}</p>${example ? `<div class="soft"><div class="jp">${rubyText(ruby||example)}</div>${esc(vi)}<br><small>${source==='mt'?'Dịch máy · chưa duyệt':source==='mugi'?'Ví dụ Mugi':source==='edited'?'Mugi biên dịch':'Từ minh họa'}</small> ${id ? '· Tatoeba #' + esc(id) : ''}<br>${button('Nghe ví dụ', 'say(all[deck[pos]][4])')} ${ruby?.includes('{')?button('Ẩn/hiện cách đọc', 'toggleRuby()'):''}</div>` : ''}
 <div class="row">${button('Chưa nhớ', 'rate(false)')}${button('Đã nhớ', 'rate(true)', 'primary')}</div></div></article>
 ${chars.length ? `<article class="center"><h2>Luyện nét</h2>${chars.map((c) => button(c, `pad('${c}')`)).join(' ')}<div id="ink"></div></article>` : ''}`,
  )
  if (chars.length) pad(chars[0])
}
function reveal() {
  $('#answer').hidden = false
  $('#recall')?.remove()
}
function recall() {
  const k = deck[pos],
    choices = k.includes('kana') || k.includes('vocab')
  if (!choices) {
    const [level, kind] = k.split('-'),
      answer = all[k][2]
    const pool = db[level][kind].filter(
      (x) => x[2] !== answer && x[0] !== all[k][0],
    )
    const options = shuffle([
      answer,
      ...shuffle([...new Set(pool.map((x) => x[2]))]).slice(0, 3),
    ])
    return (
      '<div id="recall"><small>Chọn nghĩa trong bộ thẻ</small>' +
      options
        .map((o) =>
          button(esc(o), 'chooseMeaning(' + (o === answer) + ')', 'wide'),
        )
        .join('') +
      '</div>'
    )
  }
  return `<form id="recall" onsubmit="checkReading();return false"><div class="row"><input placeholder="${k.includes('kana') ? 'Gõ romaji' : 'Gõ cách đọc bằng kana'}" aria-label="Cách đọc" autocomplete="off" required>${button('Kiểm tra', '')}</div></form>`
}
function checkReading() {
  const k = deck[pos],
    answer = all[k][1]
  const norm = (x) =>
    x
      .normalize('NFKC')
      .trim()
      .toLowerCase()
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
  const ok = norm($('#recall input').value) === norm(answer)
  chooseMeaning(ok)
}
function chooseMeaning(ok) {
  const k = deck[pos]
  trackAnswer(k,ok)
  save()
  reveal()
  $('#answer').insertAdjacentHTML(
    'afterbegin',
    ok ? '<b>Khớp đáp án</b>' : '<b>Chưa khớp · Đã thêm vào hàng ôn</b>',
  )
  if (!ok) {
    Object.assign(state.cards[k],{ step: 0, due: Date.now() })
    save()
  }
}
function target() {
  const k = deck[pos],
    row = all[k]
  return k.includes('grammar') && row[4]
    ? row[4]
    : k.includes('vocab')
      ? row[1]
      : row[0]
}
function rate(ok) {
  const k = deck[pos],
    step = ok ? Math.min(6, (state.cards[k]?.step || 0) + 1) : 0
  state.cards[k] = {
    ...state.cards[k],
    first:state.cards[k]?.first||Date.now(),
    step,
    due: Date.now() + [0, 1, 3, 7, 14, 30, 60][step] * 86400000,
  }
  save()
  card(pos + 1)
}

function rubyText(text){
 return esc(text).replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>')
}

function toggleRuby(){
 document.querySelectorAll('#answer rt').forEach(rt=>rt.hidden=!rt.hidden)
}

function savedSession(){
 const session=JSON.parse(localStorage.mugiSession||'null')
 if(!Array.isArray(session?.keys)||!session.keys.every(k=>Object.hasOwn(all,k)))return
 if(!Number.isInteger(session.index)||session.index<0||session.index>=session.keys.length)return
 return session
}
function resumePanel(){
 const saved=savedSession()
 if(!saved)return ''
 return '<article><b>Buổi đang học · ngày '+Number(saved.day)+'</b><div class="row">'+button('Học tiếp thẻ '+(saved.index+1)+' / '+saved.keys.length,'resumeSession()','primary')+button('Bỏ lượt','discardSession()')+'</div><small>Mở bộ khác sẽ thay lượt đang lưu trên máy.</small></article>'
}
function resumeSession(){
 const saved=savedSession()
 if(!saved)return home()
 state.day=saved.day
 save()
 study(saved.keys,home,saved.index)
}
function discardSession(){
 localStorage.removeItem('mugiSession')
 home()
}
