// Keep one entry per meaning and remember where it appeared.
const dictionary = new Map()
function indexWords(){
  for(const lesson of practice){
    for(const item of lesson.slice(0,3)){
      const [word,meaning]=item.split('=')
      dictionary.set('unit-'+word,[word,guideReading(word),meaning])
    }
  }
  for(const [key,row] of Object.entries(all)){
    if(key.includes('-vocab-')||key.includes('-kanji-'))dictionary.set(key,row)
  }
  for(const lesson of starter.slice(0,6)){
    for(const pair of lesson.slice(3,8)){
      const [word,meaning]=splitWord(pair)
      dictionary.set('basic-'+word,[word,spell(word),meaning])
    }
  }
}
function wordDialog(source,keys){
  const box=document.createElement('dialog')
  box.className='dictionary'
  box.onclose=()=>box.remove()
  document.body.append(box)
  const saved=()=>Object.keys(book.words||{}).filter(k=>dictionary.has(k))
  const render=(list)=>{
    const content=box.querySelector('.entries')
    content.replaceChildren()
    if(!list.length)content.textContent='Chưa có từ phù hợp.'
    for(const key of list.slice(0,30)){
      const [word,reading,meaning,note,example,vi,,,ruby,origin]=dictionary.get(key)
      const item=document.createElement('div')
      item.className='soft'
      const labels=book.words?.[key]||[]
      item.innerHTML=`<strong lang="ja" class="jp">${esc(word)}</strong>　${esc(reading)}<p>${esc(meaning)}</p>
        ${note?'<p>'+esc(note)+'</p>':''}
        ${example?'<p>'+rubyText(ruby||example)+'<br>'+esc(vi)+'</p>':''}
        ${origin==='mt'?'<small>Dịch máy · chưa duyệt</small><br>':''}
        <small>${labels.map(esc).join(' · ')}</small>`
      const add=(label,fn)=>{
        const el=document.createElement('button')
        el.textContent=label
        el.onclick=fn
        item.append(el)
      }
      add('▶ Nghe',()=>say(word))
      if(!labels.includes(source))add('Lưu vào sổ',()=>editBook(b=>{
        b.words??={}
        b.words[key]=[...new Set([...(b.words[key]||[]),source])]
      },()=>render(list)))
      if(labels.length)add('Bỏ khỏi sổ',()=>editBook(b=>delete b.words[key],()=>render(source==='Sổ tay'?saved():list)))
      if(all[key]&&!state.cards[key])add('Đưa vào lịch ôn',()=>{
        state.cards[key]={step:0,due:Date.now()}
        save()
        render(list)
      })
      content.append(item)
    }
  }
  box.innerHTML='<div class="row"><strong>Tra cứu · Sổ tay</strong><button>Đóng</button></div><input placeholder="Nhật, kana hoặc tiếng Việt" aria-label="Tra từ"><div class="entries"></div>'
  box.querySelector('button').onclick=()=>box.close()
  box.querySelector('input').oninput=e=>{
    const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replaceAll('đ','d')
    const term=fold(e.target.value.trim())
    if(!term)return render(keys||saved())
    const match=[...dictionary.keys()].filter(k=>fold(dictionary.get(k).slice(0,3).join(' ')).includes(term))
    const rank=k=>dictionary.get(k).slice(0,3).some(v=>fold(v)===term)?0:1
    render(match.sort((a,b)=>rank(a)-rank(b)))
  }
  render(keys||saved())
  box.showModal()
}
function glossaryButton(){
  return button('Tra từ và sổ tay', "wordDialog('Sổ tay')",'wide')
}
