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
  assert.deepEqual(errors,[])
  console.log('OK production flows')
 }finally{await browser.close()}
})()
