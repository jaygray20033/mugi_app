// Build practice sets from words with a single reading in our deck.
const trail = new Map()
function indexDrills(){
  const readings=new Map()
  for(const [key,[word,kana]] of Object.entries(all)){
    if(!key.includes('-vocab-'))continue
    if(!readings.has(word))readings.set(word,new Set())
    readings.get(word).add(kana)
  }
  for(const [key,[word,kana,vi]] of Object.entries(all)){
    if(!key.includes('-vocab-')||!/[一-龯]/.test(word)||!/^[ぁ-ゖー]+$/.test(kana)||readings.get(word).size!==1)continue
    trail.set(key,{level:key.slice(0,2),word,kana,vi})
  }
  for(const v of voicesJP)trail.set('audio-'+v.aid,{level:'audio',word:v.ja,kana:v.kana,vi:v.vi})
}
function drillKeys(level){
  return [...trail.keys()].filter(key=>trail.get(key).level===level)
}
function drillName(level){
  return level==='audio'?'Nghe bản thu':'Đọc Kanji · '+level
}
function drillMenu(){
  const list=['audio','N5','N4','N3','N2']
  return `<article class="drill-list"><h2>Luyện theo kỹ năng</h2>
    <p>Ưu tiên mục chưa gặp. Chọn một lượt ngắn để xem lời giải sau từng câu.</p>
    ${list.map(level=>{
      const keys=drillKeys(level)
      const seen=keys.filter(k=>book.drills?.[k])
      const wrong=seen.filter(k=>book.drills[k]===1)
      return `<div class="drill-choice"><div><strong>${drillName(level)}</strong><small>Đã thử ${seen.length}/${keys.length} · ${wrong.length} cần ôn</small>
        <progress value="${seen.length}" max="${keys.length}"></progress></div>
        ${button('Luyện '+(level==='audio'?8:10)+' câu',`startDrill('${level}')`)}
        ${wrong.length?button('Sửa lỗi',`startDrill('${level}',true)`):''}</div>`
    }).join('')}</article>`
}
function startDrill(level,review=false){
  const pool=drillKeys(level)
  const group=[0,1,2].flatMap(n=>shuffle(pool.filter(k=>(book.drills?.[k]||0)===n)))
  const keys=(review?group.filter(k=>book.drills?.[k]===1):group).slice(0,level==='audio'?8:10)
  if(!keys.length)return tests()
  const run={level,index:0,keys,score:0}
  makeDrill(run)
}
function drillChoices(key){
  const item=trail.get(key)
  const audio=item.level==='audio'
  const candidates=shuffle(drillKeys(item.level)).filter(k=>trail.get(k).kana!==item.kana)
  const rank=k=>{
    const v=trail.get(k)
    return Math.abs(v.kana.length-item.kana.length)+(v.kana[0]===item.kana[0]?0:2)
  }
  if(!audio)candidates.sort((a,b)=>rank(a)-rank(b))
  const choices=[key]
  for(const other of candidates){
    if(!choices.some(k=>trail.get(k).kana===trail.get(other).kana))choices.push(other)
    if(choices.length===4)break
  }
  return shuffle(choices)
}
function makeDrill(run){
  const {level,index,keys,score}=run
  if(index===keys.length){
    return view(3,`<section class="begin"><small>${drillName(level)}</small><h1>${score}/${keys.length} đúng</h1>
    ${button('Luyện lượt mới',`startDrill('${level}')`)}</section>
    ${score<keys.length?button('Ôn lại mục sai',`startDrill('${level}',true)`,'wide'):''}
    ${button('← Phòng luyện','tests()','wide')}`)
  }
  const key=keys[index], item=trail.get(key), audio=level==='audio'
  const options=drillChoices(key)
  view(3,`<article class="guided"><small>${drillName(level)} · ${index+1}/${keys.length}</small>
    <progress value="${index}" max="${keys.length}"></progress>
    <h2>${audio?'Bạn vừa nghe câu nào?':'Chọn cách đọc của từ'}</h2>
    ${audio?'<button class="wide primary" id="playDrill">▶ Nghe bản thu</button>':'<div class="glyph" lang="ja">'+esc(item.word)+'</div>'}
    <div id="drillOptions">${options.map(k=>`<button lang="ja" class="wide jp" ${audio?'disabled':''}>${esc(audio?trail.get(k).word:trail.get(k).kana)}</button>`).join('')}</div>
    <div id="drillWhy" role="status"></div></article>${button('← Phòng luyện','tests()')}`)
  const choices=[...document.querySelectorAll('#drillOptions button')]
  let answered=false
  if(audio)$('#playDrill').onclick=()=>say(item.word,()=>{
    if(!answered)choices.forEach(b=>b.disabled=false)
  },false,true)
  choices.forEach((btn,n)=>btn.onclick=()=>{
    if(answered)return
    const ok=options[n]===key
    editBook(b=>{
      b.drills??={}
      b.drills[key]=ok?2:1
    },()=>{
      answered=true
      if(ok)run.score++
      choices.forEach((node,j)=>{
        node.disabled=true
        if(options[j]===key)node.classList.add('primary')
        else if(j===n)node.classList.add('bad')
      })
      const other=trail.get(options[n])
      $('#drillWhy').innerHTML=`<div class="feedback ${ok?'':'bad'}">
        <b>${ok?'Đúng rồi':'Cùng phân biệt'}</b>
        <p>${esc(item.word)} · ${esc(item.kana)} · ${esc(item.vi)}</p>
        ${ok?'':'<p>Bạn chọn '+esc(other.word)+' · '+esc(other.kana)+' · '+esc(other.vi)+'</p>'}
        ${audio?'':'<button id="hearWord">▶ Nghe từ</button>'}</div>
        <button id="nextDrill" class="wide primary">${index===keys.length-1?'Xem kết quả':'Câu tiếp theo →'}</button>`
      if(!audio)$('#hearWord').onclick=()=>say(item.kana)
      $('#nextDrill').onclick=()=>{run.index++;makeDrill(run)}
      $('#drillWhy').scrollIntoView({block:'nearest'})
    })
  })
}
