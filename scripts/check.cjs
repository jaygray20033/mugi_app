const { chromium } = require(
  process.env.PLAYWRIGHT_PATH ||
    process.env.TEMP + '/jp-browser-test/node_modules/playwright-core',
)
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const p = await browser.newPage({
      viewport: { width: 375, height: 820 },
      hasTouch: true,
      isMobile: true,
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e)
      console.error(e)
    })
    p.setDefaultTimeout(12000)
    await p.goto(process.env.MUGI_URL || 'http://127.0.0.1:8787')
    const click = (name) => p.getByRole('button', { name, exact: true }).click()
    await p.waitForSelector('section')
    await p.evaluate(async()=>{
      await editBook(b=>b.runs.test=3,()=>{})
      await loadBook()
      if(book.runs.test!==3) throw Error('lost progress')
      await editBook(b=>delete b.runs.test,()=>{})
    })
    await p.screenshot({ path: '.tools/mobile.png' })
    console.log(
      await p.evaluate(() => {
        if(db.N5.vocab[0][2]!=='gặp'||db.N4.vocab[4][2]!=='hợp, khớp'||!db.N2.grammar[0][3].includes('danh từ'))throw Error('Vietnamese decks')
        for(const l of ['N5','N4','N3','N2']){
          if(db[l].kanji.some(r=>!r[4].includes(r[0])||!r[5]||!rubyText(r[8]).includes('<rt>')))throw Error('kanji examples')
        }
        for(const [id,r] of Object.entries(all)){
          if(id.startsWith('Kana-'))continue
          if(!r[5]||!r[4]||r[8].replace(/\{([^{}|]+)\|[^{}|]+\}/g,'$1')!==r[4])throw Error(id)
        }
        const keys = new Set(remainingHira())
        if (keys.size !== 74) throw Error('remaining kana')
        for (let day = 1; day <= 238; day++) {
          state.day = day
          for (const k of batch()) {
            if (!all[k]) throw Error(k)
            keys.add(k)
          }
        }
        state.day = 1
        if (keys.size !== Object.keys(all).length) throw Error('missing cards')
        if (
          course.length !== 34 ||
          course.some((c) => c.length !== 8 || c[6].split('/').length !== 4)
        )
          throw Error('course')
        if (
          Object.values(exams).some(
            (a) =>
              a.length !== 8 || a.some((q) => q[2].split('/').length !== 4),
          )
        )
          throw Error('exam')
        return [keys.size, document.body.scrollWidth]
      }),
    )
    await p.evaluate(() => {
      const original = state.cards
      const sample = { due: 1234, step: 2 }
      const old = {
        'N5-vocab-0': sample,
        'Kana-kana-0': sample,
        'N2-kanji-0': sample,
      }
      state.cards = old
      db.N5.vocab.reverse()
      migrateCards()
      migrateCards()
      if (
        Object.keys(state.cards)
          .sort()
          .map((k) => all[k][0])
          .join(',') !== 'あ,党,会う'
      )
        throw Error('legacy migration')
      if (
        Object.values(state.cards).some((c) => c.due !== 1234 || c.step !== 2)
      )
        throw Error('schedule lost')
      db.N5.vocab.reverse()
      state.cards = original
      save()
    })
    await p.evaluate(()=>study(['N5-vocab-id:ada066edfd'],home))
    await click('Lật thẻ')
    assert.match(await p.innerText('#answer'),/Ngày mai tôi sẽ gặp bạn/)
    assert.ok(await p.locator('rt:visible').count()>0)
    await click('Ẩn/hiện cách đọc')
    assert.equal(await p.locator('rt:visible').count(),0)
    await click('Hôm nay')
    const extras=()=>p.locator('main details > summary').first().click()
    await extras()
    await p.selectOption('#minutes','15')
    await p.reload()
    await extras()
    await p.waitForSelector('#minutes')
    assert.equal(await p.inputValue('#minutes'),'15')
    assert.equal(await p.evaluate(()=>studyPlan().newCards.length),5)
    await p.evaluate(()=>{
      if(batch().map(k=>all[k][0]).join('')!=='あいうえお')throw Error('vowels')
      state.day=7
      if(batch().length||studyPlan().newCards.length)throw Error('empty review')
      for(const k of kanaKeys('あいう')) state.cards[k]={step:1,due:Date.now()+50000}
      if(studyPlan().review.length!==3||studyPlan().newCards.length)throw Error('weekly review')
      state.day=1
      state.cards={}
    })
    await p.evaluate(()=>{
      for(const k of Object.keys(all).slice(0,31))state.cards[k]={step:0,due:1}
      if(studyPlan().newCards.length!==0||studyPlan().review.length!==5)throw Error('load')
      state.cards={}
      setMinutes(180)
    })
    await p.evaluate(()=>{
      const k=Object.keys(all)[0],start=Date.now()-7*dayMs
      trackAnswer(k,true,start)
      trackAnswer(k,true,start+dayMs-1)
      if(state.cards[k].d1!==undefined)throw Error('early score')
      trackAnswer(k,false,start+dayMs)
      trackAnswer(k,true,start+dayMs+1)
      if(state.cards[k].d1!==false||!recallDue().includes(k))throw Error('first score')
      trackAnswer(k,true,start+dayMs*7)
      if(recallDue().includes(k)||!reviewStats().includes('100%'))throw Error('day seven')
      state.cards={}
      save()
    })
    await p.evaluate(()=>discardSession())
    await extras()
    await click('Luyện bài ngày 1')
    await click('o-a')
    assert.match(await p.innerText('#details'), /Chưa đúng/)
    await click('a-o')
    await p.evaluate(() => {
      if (
        intro.length !== 49 ||
        intro.some(
          (r) =>
            r.length !== 11 || [6, 9].some((i) => r[i].split('/').length !== 2),
        )
      )
        throw Error('daily content')
      if (state.intro[0] < Date.now() + 86395000) throw Error('too early')
      state.intro[0] = Date.now() - 1
      home()
    })
    await extras()
    await click('Ôn sau 24 giờ · ngày 1')
    await click('u-e')
    assert.equal(await p.evaluate(() => state.intro[0]), 0)
    await click('Hôm nay')
    await extras()
    await click('Kiểm tra nhanh')
    await click('i-e')
    assert.match(await p.innerText('#reason'), /Chính xác/)
    await click('Hôm nay')
    await extras()
    await click('Học theo lịch thẻ')
    await p.fill('#recall input', 'a')
    await click('Kiểm tra')
    await click('Đã nhớ')
    await p.reload()
    await click('Học tiếp thẻ 2 / 5')
    assert.equal(await p.innerText('.term'),'い')
    await click('Lật thẻ')
    await click('Chưa nhớ')
    await p.tap('canvas')
    await click('Chấm chữ')
    assert.match(await p.innerText('#grade'), /100/)
    await click('Thẻ học')
    await p.selectOption('select:first-of-type', 'N2')
    await p.click('#list button.wide')
    await click('Lật thẻ')
    await click('Thẻ học')
    await p.selectOption('select:last-of-type', 'grammar')
    await p.click('#list button.wide')
    await p.click('#recall button[onclick="chooseMeaning(false)"]')
    await p.waitForSelector('#answer')
    await click('Luyện thi')
    await click('N3')
    for (let i = 0; i < 8; i++) {
      await p.click('article button.wide')
      await click(i === 7 ? 'Nộp bài' : 'Sau →')
    }
    assert.equal(await p.locator('article').count(), 9)
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await p.context().setOffline(true)
    await p.reload()
    await p.waitForSelector('section')
    assert.equal(await p.evaluate(() => state.history.length), 1)
    assert.deepEqual(errors, [])
    console.log('OK offline, cards, ink, exam')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
