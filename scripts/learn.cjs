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
  await click('Học tiếp kana · 0/21')
  await p.evaluate(()=>{
    const keys=new Set(kanaKeys(firstRows.join('')))
    if(kanaCourse.length!==21)throw Error('missing lessons')
    for(const [i,row] of kanaCourse.entries()){
      if(row.length!==9||row.some(v=>!v.trim()))throw Error(row[0])
      for(const k of kanaCodes(i))keys.add(k)
      kanaPage(i)
      if(document.body.scrollWidth>innerWidth||$('main').textContent.includes('undefined'))throw Error(row[0])
      const [a,b]=document.querySelectorAll('#contrast button')
      if(a.textContent===row[7])a.click()
      else b.click()
      for(const btn of document.querySelectorAll('#wordTest button'))if(!btn.disabled)btn.click()
      if($('#passKana').hidden)throw Error(row[0])
    }
    if(keys.size!==208)throw Error('covered '+keys.size)
    kanaPage(0)
  })
  await p.locator('.kana-grid button').first().click()
  await p.waitForSelector('canvas')
  await p.locator('#contrast button').filter({hasText:'も'}).click()
  await p.locator('#wordTest button').first().click()
  if(await p.locator('#passKana').isHidden())await p.locator('#wordTest button').last().click()
  await click('Sang bài tiếp theo →')
  await p.waitForFunction(()=>book.kana?.[0])
  await click('Hôm nay')
  await click('Mở giáo trình · 0/36')
  assert.equal(await p.locator('.route').count(),36)
  await p.evaluate(()=>{
    for(const [i,row] of units.entries()){
      if(practice[i].length!==6||practice[i].slice(0,3).some(v=>v.split('=').length!==2))throw Error('practice '+i)
      if(row.length!==10||row.some(v=>!v.trim())||new Set(row[6].split('/')).size!==3)throw Error(row[0])
      for(const pair of row.slice(2,4))if(pair.split('/').length!==2)throw Error(pair)
      openUnit(i)
      if([...document.querySelectorAll('#chunks button')].map(b=>b.textContent).sort().join(' ')!==practice[i][4].split(' ').sort().join(' '))throw Error('chunks')
      if(document.body.scrollWidth>innerWidth||document.querySelectorAll('#testUnit button').length!==3)throw Error(row[0])
    }
    for(const l of ['N5','N4','N3','N2']){
      grammarList(l)
      if(document.querySelectorAll('#grammarRows > details').length!==db[l].grammar.length)throw Error(l)
    }
    openUnit(0)
  })
  await click('こんばんは。')
  assert.ok(await p.locator('#applyUnit').isHidden())
  await click('おはようございます。')
  await p.waitForSelector('#chunks button')
  await p.locator('#chunks button').filter({hasText:'ね'}).click()
  await click('Lùi một bước')
  for(const chunk of ['いい','てんき','です','ね'])await click(chunk)
  await click('Đối chiếu bài mẫu')
  await click('Tôi đã tự làm được')
  await p.waitForFunction(()=>book.units[0]===3)
  await p.reload()
  await click('Mở giáo trình · 1/36')
  await click('Học bài 2 →')
  await p.evaluate(async()=>{
    for(let i=1;i<units.length;i++){
      openUnit(i)
      const right=units[i][6].split('/')[0]
      const wait=async()=>{while(writingBook)await new Promise(resolve=>setTimeout(resolve,5))}
      const choose=(selector,str)=>[...document.querySelectorAll(selector)].find(b=>!b.disabled&&b.textContent===str).click()
      choose('#testUnit button',right)
      await wait()
      for(const part of practice[i][4].split(' '))choose('#chunks button',part)
      await wait()
      if($('#applyUnit').hidden||book.units[i]!==2)throw Error('order '+i)
      showModel(i)
      if(!$('#unitModel').textContent.includes(units[i][9]))throw Error('model '+i)
    }
  })
  await click('Hôm nay')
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
  await click('Nghe chậm')
  assert.equal(await p.evaluate(()=>$('main audio').playbackRate),.75)
  await click('Tốc độ gốc')
  assert.equal(await p.evaluate(()=>$('main audio').playbackRate),1)
  assert.match(await p.evaluate(()=>pitchAdvice({points:Array.from({length:20},(_,i)=>i/3)},{points:Array(20).fill(1)})),/ít hơn mẫu/)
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
