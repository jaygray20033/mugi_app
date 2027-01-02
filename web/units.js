let units,practice
const modulesJP=['Làm quen và mua sắm','Sinh hoạt và đi lại','Chia động từ và giao tiếp']
function unitLinks(){
  const passed=Object.values(book.units||{}).filter(x=>x===3).length
  return `<article><b>GIÁO TRÌNH NHẬP MÔN</b><h2>Tiếng Nhật trong đời sống</h2>
    <p>36 bài · Từ lời chào đầu tiên đến tự hẹn gặp bạn.</p>
    ${button('Học tiếp kana · '+Object.keys(book.kana||{}).length+'/21','kanaList()','wide')}
    ${button('Mở giáo trình · '+passed+'/36','unitList()','primary wide')}
    ${button('Tra mẫu ngữ pháp N5–N2','grammarList()','wide')}</article>`
}
function unitList(){
  const first=units.findIndex((_,i)=>book.units?.[i]!==3)
  view(1,`<section class="begin"><small>36 BÀI　/　SƠ CẤP</small>
    <h1>Tiếng Nhật trong đời sống</h1><p>Nghe, hiểu rồi tự nói.</p>
    ${first>=0?button('Học bài '+(first+1)+' →','openUnit('+first+')'):button('Ôn từ đầu','openUnit(0)')}</section>
    <p>Chưa biết chữ? ${button('Học Hiragana','change(1)')}</p>
    ${modulesJP.map((name,n)=>`<article><h2>${n+1}. ${name}</h2>${units.slice(n*12,n*12+12).map(([title,goal],j)=>{
      const i=n*12+j
      return `<button class="route ${i===first?'selected':''}" onclick="openUnit(${i})"><span>${book.units?.[i]===3?'✓':i+1}</span><div>${title}<small>${goal}</small></div>›</button>`
    }).join('')}</article>`).join('').replaceAll('<article>','<article class="steps">')}`)
}
function guideReading(text){
  const chars=[...text.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))]
  return chars.map((c,i)=>{
    const pair=c+(chars[i+1]||'')
    if('ゃゅょ'.includes(c))return ''
    if(c==='っ')return '·'
    if(c==='ー')return '–'
    if(c==='は'&&(chars[i+1]===' '||chars[i+1]==='。'||chars[i-1]==='て'&&chars[i+1]==='い'))return 'wa'
    if(c==='へ'&&chars[i+1]===' ')return 'e'
    if(c==='を')return 'o'
    return all['Kana-kana-id:'+pair]?.[1]||all['Kana-kana-id:'+c]?.[1]||c
  }).join(' ').replace(/ {2,}/g,'　')
}
function linePanel(line,i){
  const [ja,vi]=line.split('/')
  return `<div class="soft dialogue-line"><small>${i?'B':'A'}</small><p class="jp" lang="ja">${esc(ja)}</p>
    ${button('▶ Nghe',`say('${ja}',null,false,false,${i})`)}<details><summary>Cách đọc và nghĩa</summary>
    <p>${guideReading(ja)}</p><small>· ngắt một nhịp　– kéo dài âm trước</small><p>${vi}</p></details></div>`
}
function openUnit(i,retry=false){
  const [title,goal,a,b,rule,q,choices,why,task,model]=units[i]
  const prompt=choices.split('/')
  const saved=retry?0:book.units?.[i]||0
  view(1,`${button('← Giáo trình','unitList()')}<article class="guided"><small>BÀI ${i+1}　/　36</small>
    <h2>${title}</h2><p>${goal}</p>
    <h3>1. Ba từ và cụm cần nhớ</h3>
    ${practice[i].slice(0,3).map(item=>{
      const [word,vi]=item.split('=')
      return `<div class="soft"><strong class="jp" lang="ja">${word}</strong> · ${vi}
        <div><small>${guideReading(word)}</small></div>
        ${listenButton(word)} ${button('Lưu từ',`wordDialog('Bài ${i+1}',['unit-${word}'])`)}</div>`
    }).join('')}
    <h3>2. Nghe rồi đoán nghĩa</h3>
    ${button('▶ Nghe cả đoạn','dialogue('+i+')')}
    ${linePanel(a,0)}${linePanel(b,1)}
    <h3>3. Hiểu cách dùng</h3><p>${rule}</p>
    ${button('Tra từ và lưu',`wordDialog('Bài ${i+1}')`)}
    <h3>4. Kiểm tra</h3><p>${q}</p>
    <div id="testUnit">${shuffle([0,1,2]).map(j=>button(prompt[j],'','wide')).join('')}</div>
    <div id="whyUnit" role="status"></div>
    <div id="arrange" ${saved<1?'hidden':''}></div>
    <div id="applyUnit" ${saved<2?'hidden':''}><h3>6. Tự đặt câu</h3><p>${task}</p>
    <p><small>Nói thành tiếng hoặc gõ trước khi xem mẫu. Có thể có nhiều cách trả lời đúng.</small></p>
    <input placeholder="Câu của bạn (tùy chọn)" maxlength="160">
    ${button('Đối chiếu bài mẫu','showModel('+i+')','wide')}
    <div id="unitModel" ${saved<3?'hidden':''}><div class="soft"><p class="jp" lang="ja">${model}</p>
    ${listenButton(model)}<p>${guideReading(model)}</p></div>
    <p>Đọc lại câu của bạn. Kiểm tra trợ từ, đuôi câu và dữ kiện đã đổi.</p>
    ${button('Tôi đã tự làm được','finishUnit('+i+')','primary wide')}
    ${button('Luyện lại bài này','openUnit('+i+',true)','wide')}</div></div></article>`)
  arrangeUnit(i)
  document.querySelectorAll('#testUnit button').forEach(el=>el.onclick=()=>{
    const ok=el.textContent===prompt[0]
    const show=()=>{
      $('#whyUnit').innerHTML=`<div class="feedback ${ok?'':'bad'}"><strong>${ok?'Đúng rồi':'Xem lại và thử lần nữa'}</strong><p>${why}</p></div>`
      if(ok)$('#arrange').hidden=false
    }
    if(ok)unitStage(i,1,show)
    else show()
  })
}
function unitStage(i,stage,render){
  return editBook(b=>{
    b.units??={}
    b.units[i]=Math.max(b.units[i]||0,stage)
  },render)
}
function showModel(i){
  $('#unitModel').hidden=false
}
function arrangeUnit(i){
  const [question,sentence,reason]=practice[i].slice(3)
  const pieces=sentence.split(' ')
  const box=$('#arrange')
  box.innerHTML=`<h3>5. Xếp câu theo mẫu</h3><p>${question}</p>
    <div class="soft jp" id="assembled" lang="ja">…</div>
    <div id="chunks"></div>${button('Lùi một bước','','wide')}
    <div role="status" id="orderFeedback"></div>`
  const stack=[]
  const result=$('#orderFeedback')
  const back=box.querySelector('button')
  const draw=()=>{
    const current=stack.map(el=>el.textContent).join(' ')
    $('#assembled').textContent=current||'…'
    result.textContent=''
    if(stack.length!==pieces.length)return
    if(current!==sentence){
      const mismatch=stack.findIndex((el,n)=>el.textContent!==pieces[n])
      result.textContent='Khác mẫu tại cụm '+(mismatch+1)+'. '+reason
      return
    }
    unitStage(i,2,()=>{
      result.innerHTML='<div class="feedback">Đúng thứ tự. '+reason+'</div>'+listenButton(sentence)
      $('#applyUnit').hidden=false
    })
  }
  back.onclick=()=>{
    if(stack.length&&!writingBook){stack.pop().disabled=false;draw()}
  }
  const order=shuffle(pieces)
  if(order.join(' ')===sentence)order.push(order.shift())
  for(const part of order){
    const el=document.createElement('button')
    el.textContent=part
    el.lang='ja'
    el.onclick=()=>{if(!writingBook){stack.push(el);el.disabled=true;draw()}}
    $('#chunks').append(el)
  }
}
function finishUnit(i){
  unitStage(i,3,()=>i+1<units.length?openUnit(i+1):unitList())
}
function grammarList(level='N5'){
  const rows=db[level].grammar
  view(1,`<h2>Tra mẫu ngữ pháp</h2><div class="row">${['N5','N4','N3','N2'].map(l=>button(l,`grammarList('${l}')`,level===l?'primary':'')).join('')}</div>
    <input placeholder="Tìm mẫu hoặc nghĩa" id="grammarQuery"><p>${rows.length} mẫu · tự đoán trước khi mở</p><article id="grammarRows"></article>`)
  const render=()=>{
    const query=$('#grammarQuery').value.toLowerCase().trim()
    const items=rows.filter(r=>r.slice(0,6).join(' ').toLowerCase().includes(query))
    $('#grammarRows').innerHTML=items.map(([pattern,,meaning,form,ja,vi,,,ruby])=>
      `<details><summary>${esc(pattern)} · ${esc(meaning)}</summary>
      <p>${esc(form)}</p><div class="soft"><div class="jp">${rubyText(ruby||ja)}</div>
      <details><summary>Xem nghĩa ví dụ</summary>${esc(vi)}</details></div></details>`).join('')||'Chưa tìm thấy mẫu phù hợp.'
  }
  $('#grammarQuery').oninput=render
  render()
}
