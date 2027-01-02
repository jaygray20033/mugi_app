const {chromium}=require(process.env.PLAYWRIGHT_PATH||process.env.TEMP+'/jp-browser-test/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:780},isMobile:true})
  const errors=[]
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
  assert.deepEqual(errors,[])
  console.log('OK learning resources')
 }finally{await browser.close()}
})()
