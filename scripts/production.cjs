const {chromium}=require(process.env.PLAYWRIGHT_PATH||process.env.TEMP+'/jp-browser-test/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(process.env.MUGI_URL||'http://127.0.0.1:8787')
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  await p.waitForSelector('.begin')
  for(const width of [360,412,1180]){
    await p.setViewportSize({width,height:850})
    await p.screenshot({path:'.tools/dashboard'+width+'.png'})
    assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
  }
  await p.setViewportSize({width:360,height:800})
  await click('Âm thanh')
  await p.selectOption('#rate','0.75')
  await click('Nghe bản thu')
  await p.waitForFunction(()=>currentClip?.src.startsWith('data:audio/wav'))
  await click('Đóng')
  await p.waitForFunction(()=>!currentClip)
  await p.evaluate(async()=>{
    window.Audio=class {
      pause(){}
      play(){this.onplaying();this.onended()}
    }
    let done=false
    await say('あ',()=>done=true)
    if(!done||currentClip.playbackRate!==.75||!currentClip.src.includes('Ja-A.oga'))throw Error('kana')
    Audio.prototype.play=()=>Promise.reject(Error('offline'))
    speechSynthesis.getVoices=()=>[]
    speechSynthesis.speak=u=>{if(u.text!=='いえ')throw Error(u.text);u.onend()}
    done=false
    await say('い え',()=>done=true)
    if(!done)throw Error('fallback')
  })
  await p.reload()
  await p.waitForSelector('.begin')
  await p.evaluate(()=>{
    window.played=[]
    window.SpeechSynthesisUtterance=class {constructor(t){this.text=t}}
    speechSynthesis.getVoices=()=>['A','B'].map(name=>({name,localService:true,lang:'ja-JP'}))
    speechSynthesis.speak=u=>{played.push(u.voice.name);u.onend?.()}
    openUnit(0)
    dialogue(0)
  })
  await p.waitForFunction(()=>played.length===2)
  assert.deepEqual(await p.evaluate(()=>played),['A','B'])
  await click('Luyện thi')
  await click('N3')
  await p.locator('article button.wide').first().click()
  await click('Sau →')
  await click('☆ Đánh dấu xem lại')
  const draft=await p.evaluate(()=>examDraft())
  await p.reload()
  await click('Tiếp tục câu 2')
  assert.deepEqual(await p.evaluate(()=>examDraft()),draft)
  await p.evaluate(()=>{session.end=Date.now()-1;selectAnswer(1,0);finish(true)})
  assert.deepEqual(await p.evaluate(()=>[state.history.length,state.history[0].answers[1],!!examDraft()]),[1,-1,false])
  await p.locator('article .primary').first().click()
  await p.locator('#redo button').first().click()
  await click('Tiếp tục')
  assert.equal(await p.evaluate(()=>state.history.length),1)
  await click('Luyện thi')
  console.log(await p.evaluate(()=>{
    for(const level of ['N5','N4','N3','N2','audio']){
      for(const key of drillKeys(level).slice(0,10)){
        const choices=drillChoices(key)
        if(!choices.includes(key)||new Set(choices.map(k=>trail.get(k).kana)).size!==4)throw Error('bad choices')
      }
    }
    startDrill('N3')
    return trail.size
  }))
  await p.evaluate(()=>{
    const word=$('.glyph').textContent
    const answer=[...trail.values()].find(v=>v.word===word)
    ;[...document.querySelectorAll('#drillOptions button')].find(el=>el.textContent!==answer.kana).click()
  })
  await p.waitForSelector('#nextDrill')
  await p.evaluate(async()=>{
    if(passages.length!==12)throw Error('reading count')
    for(const row of passages){
      if(row.length!==8||!row[2].includes(row[5])||new Set(row[4].split('/')).size!==4||row[6].split('/').length!==4)throw Error(row[1])
      showReading(row)
      if($('#proof').textContent||document.body.scrollWidth>innerWidth)throw Error('reading layout')
      $('#passageOptions button').click()
      while(writingBook)await new Promise(r=>setTimeout(r,5))
      if(!$('#passage mark')||document.querySelectorAll('#proof .feedback').length!==4)throw Error('explanation')
    }
  })
  await p.reload()
  await click('Luyện thi')
  await click('Sửa lỗi')
  await p.locator('#drillOptions button').first().click()
  await click('Xem kết quả')
  await click('← Phòng luyện')
  await click('Luyện 8 câu')
  assert.ok(await p.locator('#drillOptions button').first().isDisabled())
  await p.evaluate(()=>{
    window.Audio=class {pause(){}play(){this.onplaying();this.onended()}}
  })
  await click('▶ Nghe bản thu')
  await p.locator('#drillOptions button').first().click()
  await p.waitForSelector('#nextDrill')
  assert.deepEqual(errors,[])
  console.log('OK production flows')
 }finally{await browser.close()}
})()
