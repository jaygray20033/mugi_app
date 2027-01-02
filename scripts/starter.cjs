const {chromium}=require(process.env.PLAYWRIGHT_PATH || process.env.TEMP+'/jp-browser-test/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const page=await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
    const errors=[]
    await page.addInitScript(()=>{
      localStorage.mugiClips='off'
      speechSynthesis.getVoices=()=>[{lang:'en-US'}]
      speechSynthesis.speak=u=>u.onend?.()
    })
    page.on('pageerror',e=>{console.error(e);errors.push(e)})
    page.setDefaultTimeout(4000)
    await page.goto(process.env.MUGI_URL||'http://127.0.0.1:8787')
    await page.waitForSelector('.begin')
    await page.screenshot({path:'.tools/week.png'})
    const click=label=>page.getByRole('button',{name:label,exact:true}).click()
    const checkWidth=async()=>assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
    await checkWidth()
    await page.locator('.route').nth(2).click()
    assert.equal(await page.evaluate(()=>state.day),1)
    await click('Hôm nay')
    await page.evaluate(async()=>{
      const original=bookDB.transaction
      bookDB.transaction=()=>{throw new DOMException('No space','QuotaExceededError')}
      try {
        await editBook(b=>b.completed[1]={},()=>{})
        if(book.completed[1]||!$('aside').textContent.includes('Chưa lưu'))throw Error('quota')
      } finally {bookDB.transaction=original}
      for(const k of Object.keys(all).slice(0,40))state.cards[k]={step:0,due:Date.now()-dayMs*3}
      if(studyPlan().newCards.length||studyPlan().pending.length!==40)throw Error('overdue')
      state.cards={}
      home()
    })
    await page.evaluate(()=>{
      starter.slice(0,6).forEach((l,i)=>{
        for(const pair of l.slice(3,8)){
          for(const c of splitWord(pair)[0])if(!letters(i+1).includes(c))throw Error(pair)
        }
        if(!paths[l[8]])throw Error(l[8])
      })
    })
    for(let d=1;d<=7;d++){
      await page.evaluate(d=>change(d),d)
      await click('Bắt đầu học')
      await page.waitForSelector('.guided')
      if(d===1)await page.screenshot({path:'.tools/teach.png'})
      if(d===2)await click('Học không âm thanh')
      for(let i=0;i<35;i++){
        await page.waitForFunction(()=>!writingBook)
        const s=await page.evaluate(d=>{
          const r=book.runs[d]
          if(!r)return null
          const s=r.steps[r.index]
          return {...s,index:r.index,latin:s.mode==='read'?soundOf(s.text):''}
        },d)
        if(!s)break
        await checkWidth()
        if(s.mode==='listen'){
          assert.ok(await page.locator('#sounds button').first().isDisabled())
          if(d===1&&i===1){
            await click('▶ Phát âm mẫu')
            assert.match(await page.innerText('aside'),/giọng Nhật/)
          }
          await page.evaluate(()=>speechSynthesis.getVoices=()=>[])
          await click('▶ Phát âm mẫu')
          const choice=d===1&&s.index===1?s.options.find(c=>c!==s.text):s.text
          await click(choice)
        }else if(s.mode==='read'){
          if(d===2&&!await page.evaluate(()=>book.events.some(a=>a.d===2&&a.mode==='read'))){
            await click('Gợi ý')
            await page.waitForFunction(()=>!writingBook)
          }
          await page.fill('#reading',s.latin.toUpperCase())
          await click('Kiểm tra')
        }else if(s.mode==='join'){
          for(const c of s.text)await click(c)
          await click('Kiểm tra')
        }else if(s.mode==='words'&&d===1){
          await click('Tra và lưu いえ')
          await click('Lưu vào sổ')
          await click('Bỏ khỏi sổ')
          await click('Lưu vào sổ')
          await page.waitForFunction(()=>!writingBook)
          await page.fill('dialog input','学校')
          assert.match(await page.innerText('dialog'),/trường học/)
          await page.keyboard.press('Escape')
          await page.waitForSelector('dialog',{state:'detached'})
          assert.equal(await page.evaluate(()=>book.runs[1].steps[book.runs[1].index].mode),'words')
        }else if(s.mode==='ink'){
          await page.locator('#activity .kana-grid button').last().click()
          assert.ok(await page.locator('.ink-label').count())
          await page.tap('canvas')
          await click('Chấm chữ')
          assert.match(await page.innerText('#grade'),/100/)
        }
        await page.waitForSelector('#forward button:visible')
        await page.click('#forward button')
        await page.waitForFunction(()=>!writingBook)
        if(d===1&&i===3){
          await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
          await page.context().setOffline(true)
          await page.reload()
          await page.click('.begin button')
          await page.waitForSelector('.guided')
          assert.equal(await page.evaluate(()=>book.runs[1].index),4)
        }
      }
      assert.ok(await page.evaluate(d=>book.completed[d],d))
      if(d===2)assert.match(await page.innerText('main'),/4\/5 chữ/)
    }
    assert.deepEqual(await page.evaluate(()=>[learnedLetters().length,book.events.filter(e=>e.retry).length,book.events.filter(e=>e.d===2&&e.mode==='listen').length]),[30,1,0])
    await page.evaluate(()=>{
      const first=book.events.find(a=>a.mode==='read').at
      for(const day of [1,7]){
        const start=first+day*dayMs
        const at=t=>reviewList(t).find(a=>a.d===1&&a.day===day)
        if(at(start).start!==start||at(start).late||at(start+dayMs-1).late||!at(start+dayMs).late)throw Error('review boundary')
      }
      Date.now=()=>first+dayMs
      home()
    })
    await click('Ôn ngay · 1 từ')
    await click('Gợi ý')
    await page.waitForFunction(()=>!writingBook)
    await page.fill('#latin','U-E')
    await click('Kiểm tra')
    await page.waitForSelector('.kana-grid')
    assert.match(await page.innerText('main'),/Đúng sau gợi ý/)
    await page.evaluate(()=>{
      Date.now=()=>book.events.find(a=>a.mode==='read').at+dayMs*7
      if(!reviewList()[0].answer.hint||!starterErrors().length)throw Error('lost hints')
      home()
    })
    assert.match(await page.innerText('main'),/Ôn ngay · 6 từ/)
    await click('Lộ trình')
    await click('N5 · Hẹn ở thư viện')
    await click('図書館')
    await click('Lưu vào sổ')
    await page.waitForFunction(()=>!writingBook)
    await click('Đóng')
    await click('Thử phân biệt')
    await click('に')
    await click('Ở công viên')
    await page.fill('#reply','図書館に読みます')
    await click('Kiểm tra câu')
    assert.match(await page.innerText('#cue'),/đổi trợ từ/)
    await page.fill('#reply','図書館で本を読みます。')
    await click('Kiểm tra câu')
    await page.waitForFunction(()=>book.library?.length===4)
    await page.evaluate(()=>unitStage(35,3,()=>{}))
    await page.evaluate(()=>editBook(b=>b.kana={20:true},()=>{}))
    await page.evaluate(()=>editBook(b=>b.drills=Object.fromEntries([...trail.keys()].map(k=>[k,1])),()=>{}))
    await checkWidth()
    if(process.env.MUGI_TEST_BACKUP){
      await page.context().setOffline(false)
      await page.evaluate(()=>openStarter(1))
      await page.waitForSelector('.guided')
      await click('Tiếp tục →')
      await page.waitForFunction(()=>!writingBook)
      page.on('dialog',d=>d.accept())
      await click('Tiến độ')
      await click('Sao lưu')
      await page.waitForFunction(()=>localStorage.mugiKey)
      const token=await page.evaluate(()=>localStorage.mugiKey)
      const restored=await browser.newPage()
      restored.on('dialog',d=>d.accept())
      await restored.goto(process.env.MUGI_URL)
      await restored.waitForSelector('.begin')
      await restored.getByText('Tiến độ',{exact:true}).click()
      await restored.fill('#token',token)
      await restored.getByText('Khôi phục',{exact:true}).click()
      await restored.waitForFunction(()=>Object.keys(book.completed).length===7,null,{timeout:4000})
      assert.equal(await restored.evaluate(()=>book.runs[1].index),1)
      assert.deepEqual(await restored.evaluate(()=>book.words['basic-いえ']),['Buổi 1'])
      assert.deepEqual(await restored.evaluate(()=>book.library),[0,0,1,1])
      assert.equal(await restored.evaluate(()=>book.units[35]),3)
      assert.equal(await restored.evaluate(()=>book.kana[20]),true)
      assert.ok(await restored.evaluate(()=>Object.keys(book.drills).length===trail.size))
      assert.equal(await restored.evaluate(()=>book.events.length),await page.evaluate(()=>book.events.length))
      await restored.getByText('Khôi phục',{exact:true}).click()
      await restored.waitForFunction(()=>book.revision===2,null,{timeout:4000})
      assert.equal(await restored.evaluate(()=>book.events.length),await page.evaluate(()=>book.events.length))
      console.log('OK restore to a clean profile')
    }
    assert.deepEqual(errors,[])
    console.log('OK week, audio fallback, retry, hint, writing, offline resume')
  }finally{await browser.close()}
})()
