// Load the study data once.
const $ = (s) => document.querySelector(s)
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const button = (label, action, cls = '') =>
  `<button class="${cls}" onclick="${action}">${label}</button>`
const types = {
  kana: 'Bảng chữ',
  vocab: 'Từ vựng',
  kanji: 'Kanji',
  grammar: 'Ngữ pháp',
}
let state = JSON.parse(localStorage.mugi || 'null') || {
  day: 1,
  done: {},
  cards: {},
  history: [],
}
let legacy,
  course,
  db,
  paths,
  exams,
  all = {},
  deck,
  pos,
  returnTo,
  timer,
  mic,
  session
const save = () => {
  localStorage.mugi = JSON.stringify(state)
}
const week = () => Math.floor((state.day - 1) / 7)
const level = (i) =>
  i < 2 ? 'Kana' : i < 7 ? 'N5' : i < 12 ? 'N4' : i < 26 ? 'N3' : 'N2'
const due = () =>
  Object.keys(state.cards).filter(
    (k) => all[k] && state.cards[k].due <= Date.now(),
  )
const msg = (t) => ($('aside').textContent = t)
let closeSpeech
function view(tab, html) {
  closeSpeech?.()
  clearInterval(timer)
  if (mic) {
    mic.onresult = mic.onerror = null
    mic.abort()
    mic = null
  }
  stopSound()
  msg('')
  document
    .querySelectorAll('nav button')
    .forEach((b, i) => {
      b.classList.toggle('on', i === tab)
      if(i===tab)b.setAttribute('aria-current','page')
      else b.removeAttribute('aria-current')
    })
  $('main').innerHTML = html
  window.scrollTo(0, 0)
}
async function start() {
  setupTabs()
  const load = async (file) => {
    const r = await fetch('/' + file)
    if (!r.ok) throw Error(file)
    return file.endsWith('json') ? r.json() : r.text()
  }
  let lessons, items
  ;[db, paths, lessons, items, legacy, intro, topics, units, kanaCourse, practice, passages] = await Promise.all(
    [
      'db.json',
      'strokes.json',
      'course.txt',
      'exams.txt',
      'legacy.json',
      'intro.txt',
      'topics.json',
      'units.txt',
      'kana.txt',
      'practice.txt',
      'passages.txt',
    ].map(load),
  )
  units = units.trim().split(/\r?\n/).map(line=>line.split('|'))
  kanaCourse = kanaCourse.trim().split(/\r?\n/).map(line=>line.split('|'))
  practice = practice.trim().split(/\r?\n/).map(line=>line.split('|'))
  passages = passages.trim().split(/\r?\n/).map(line=>line.split('|'))
  intro = intro
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split('|'))
  course = lessons
    .trim()
    .split(/\r?\n/)
    .map((s) => s.split('|'))
  exams = {}
  let l
  for (const line of items.trim().split(/\r?\n/)) {
    if (/^N[2-5]$/.test(line)) {
      l = line
      exams[l] = []
    } else exams[l].push(line.split('|'))
  }
  const roman =
    'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(
      ' ',
    )
  const hira = [
    ...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ',
  ]
  for (const [i, s] of [
    'ky',
    'sh',
    'ch',
    'ny',
    'hy',
    'my',
    'ry',
    'gy',
    'j',
    'by',
    'py',
  ].entries()) {
    for (const [j, v] of [...'ゃゅょ'].entries()) {
      hira.push('きしちにひみりぎじびぴ'[i] + v)
      roman.push(s + 'auo'[j])
    }
  }
  db.Kana = {
    kana: [0, 96].flatMap((n) =>
      hira.map((x, i) => [
        [...x].map((c) => String.fromCharCode(c.charCodeAt(0) + n)).join(''),
        roman[i],
        (n ? 'Katakana' : 'Hiragana') +
          (i >= 71 ? ' · âm ghép' : i >= 46 ? ' · có dấu' : ' · cơ bản'),
        '',
        '',
        '',
        '',
      ]),
    ),
  }
  for (const [l, sets] of Object.entries(db))
    for (const [type, rows] of Object.entries(sets))
      rows.forEach((row, i) => {
        if (l === 'Kana') row[7] = 'id:' + row[0]
        all[cardKey(l, type, i)] = row
      })
  legacy['Kana-kana'] = db.Kana.kana.map((r) => r[7])
  await loadBook()
  indexWords()
  indexDrills()
  migrateCards()
  home()
  if ('serviceWorker' in navigator)
    navigator.serviceWorker
      .register('/sw.js')
      .then(offerUpdate)
      .catch(() => msg('Chưa bật được chế độ ngoại tuyến.'))
}

function cardKey(l, type, i) {
  return l + '-' + type + '-' + db[l][type][i][7]
}
// Only the original deck used numeric positions.
function migrateCards() {
  for (const [key, record] of Object.entries(state.cards)) {
    const match = /^(.*)-(\d+)$/.exec(key)
    if (!match) continue
    const id = legacy[match[1]]?.[Number(match[2])]
    if (!id) continue
    const target = match[1] + '-' + id
    if (!all[target]) continue
    state.cards[target] ??= record
    delete state.cards[key]
  }
  save()
}
