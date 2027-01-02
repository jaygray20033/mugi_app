const {chromium}=require(process.env.PLAYWRIGHT_PATH||process.env.TEMP+'/jp-browser-test/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:780},isMobile:true})
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(process.env.MUGI_URL||'http://127.0.0.1:8787')
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  await click('16 chủ đề từ vựng')
  await p.evaluate(()=>{
    if(topicTitles.length!==Object.keys(topics).length)throw Error('titles')
    for(const [i,t] of Object.values(topics).entries()){
      if(t.keys.length<4||!t.keys.every(k=>all[k]))throw Error(t.url)
      topicPage(i)
      if(document.body.scrollWidth>innerWidth)throw Error('overflow')
    }
  })
  await click('Tự kiểm tra nhóm này')
  for(let i=0;i<5;i++){
    await p.locator('#options button').first().click()
    await click('Tiếp tục')
  }
  assert.match(await p.innerText('main'),/5 từ đúng/)
  await click('Lộ trình')
  await click('Nói nhại · 16 câu mẫu')
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await p.reload()
  await click('Nói nhại · 16 câu mẫu')
  await click('▶ Nghe câu mẫu')
  await p.waitForSelector('#record:enabled')
  await p.context().setOffline(true)
  await p.reload()
  await click('Nói nhại · 16 câu mẫu')
  const count=await p.evaluate(async()=>{
    let valid=0
    for(const item of voicesJP.slice(0,1)){
      const {pcmWav}=await fetch('/samples/'+item.aid).then(r=>r.json())
      const data=Uint8Array.from(atob(pcmWav),c=>c.charCodeAt(0)).buffer
      const audio=readReference(data)
      const curve=pitchCurve(audio)
      if(!curve)throw Error('No pitch '+item.aid)
      if(compareVoice(curve,curve).pitch!==100)throw Error('identity')
      valid++
    }
    if(pitchCurve({sampleRate:44100,getChannelData:()=>new Float32Array(44100)}))throw Error('silence')
    return valid
  })
  assert.equal(count,1)
  await click('▶ Nghe câu mẫu')
  await p.waitForSelector('#record:enabled')
  await p.evaluate(()=>Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{throw Error('denied')}}}))
  await p.click('#record')
  assert.match(await p.innerText('#voiceResult'),/Không mở/)
  await p.evaluate(async()=>{
    const ctx=new AudioContext()
    await ctx.resume()
    const osc=ctx.createOscillator(),out=ctx.createMediaStreamDestination()
    osc.frequency.value=180
    osc.connect(out)
    osc.start()
    Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>out.stream}})
  })
  await p.click('#record')
  await p.waitForTimeout(1050)
  await p.click('#record')
  await p.waitForSelector('#record:enabled')
  assert.match(await p.innerText('#voiceResult'),/cao độ/)
  await click('Hôm nay')
  assert.deepEqual(errors,[])
  console.log('OK learning resources')
 }finally{await browser.close()}
})()
