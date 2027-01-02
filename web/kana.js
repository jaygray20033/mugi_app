let kanaCourse
function kanaCodes(i){
  return kanaCourse[i][1].split(' ').map(c=>'Kana-kana-id:'+c).filter(k=>all[k])
}
function kanaList(){
  view(1,`<h2>Học tiếp sau tuần đầu</h2>
    <p>Chạm chữ để nghe và xem nét. Làm hai câu kiểm tra trước khi chuyển nhóm.</p>
    ${button('← Bảy buổi đầu','change(1)')}
    ${[0,11].map((start,n)=>`<article class="steps"><h2>${n?'Katakana':'Hiragana'}</h2>
    ${kanaCourse.slice(start,n?21:11).map(([title,letters],j)=>{
      const i=start+j
      return `<button class="route" onclick="kanaPage(${i})"><span>${book.kana?.[i]?'✓':i+1}</span><div>${title}<small lang="ja">${letters}</small></div>›</button>`
    }).join('')}</article>`).join('')}`)
}
function kanaPage(i){
  const [name,letters,rule,a,vi,b,meaning,right,wrong]=kanaCourse[i]
  const read=c=>({'ー':'kéo dài','っ':'ngắt','ッ':'ngắt'}[c]||soundOf(c))
  const examples=[[a,vi],[b,meaning]]
  const chosen=shuffle(examples)[0]
  view(1,`${button('← Danh sách kana','kanaList()')}
    <article class="guided"><small>CHỮ VÀ NHỊP　·　${i+1}/21</small><h2>${name}</h2>
    <p>${rule}</p>
    <div class="kana-grid">${letters.split(' ').map((c,j)=>button(`<span lang="ja">${c}</span><small>${read(c)}</small>`,'selectKana('+i+','+j+')')).join('')}</div>
    <div id="strokeLinks"></div><div id="ink"></div>
    <h3>Đọc theo từng nhịp</h3>${examples.map(([word,gloss])=>`<div class="soft">
    <strong class="jp" lang="ja">${word}</strong> · ${gloss}<p>${guideReading(word)}</p>${listenButton(word)}</div>`).join('')}
    <h3>Tự kiểm tra</h3>
    <p>Chọn chữ tương ứng với “${read(right)}”.</p><div class="row" id="contrast"></div>
    <p>Chọn từ có nghĩa là “${chosen[1]}”.</p><div class="row" id="wordTest"></div>
    <div id="hintKana" role="status"></div>
    <div id="passKana" hidden>${button(i===20?'Mở giáo trình giao tiếp →':'Sang bài tiếp theo →','completeKana('+i+')','wide primary')}</div>
    ${kanaCodes(i).length?button('Ôn bằng thẻ','study(kanaCodes('+i+'),()=>kanaPage('+i+'))','wide'):''}</article>`)
  const solved=new Set()
  function quiz(id,choices,target,hint){
    const row=$(id)
    for(const option of shuffle(choices)){
      const btn=document.createElement('button')
      btn.lang='ja'
      btn.textContent=option
      btn.onclick=()=>{
        const ok=option===target
        if(ok){
          solved.add(id)
          for(const other of row.children)other.disabled=true
          btn.classList.add('primary')
        }
        $('#hintKana').textContent=ok?'Đúng · '+target:hint(option)
        $('#passKana').hidden=solved.size!==2
      }
      row.append(btn)
    }
  }
  quiz('#contrast',[right,wrong],right,c=>c+' đọc là '+read(c)+'. '+rule)
  quiz('#wordTest',[a,b],chosen[0],c=>c+' nghĩa là '+examples.find(v=>v[0]===c)[1]+'. Hãy đọc lại cả hai từ.')
}
function selectKana(i,j){
  const c=kanaCourse[i][1].split(' ')[j]
  if(!['っ','ッ','ー'].includes(c))say(c)
  const chars=[...c].filter(x=>paths[x])
  $('#strokeLinks').innerHTML=chars.length>1?chars.map(x=>button('Viết '+x,`pad('${x}')`)).join(' '):''
  $('#ink').innerHTML=''
  if(chars.length)pad(chars[0])
}
function completeKana(i){
  editBook(b=>{
    b.kana??={}
    b.kana[i]=true
  },()=>i===20?unitList():kanaPage(i+1))
}
