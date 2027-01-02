let topics
const topicTitles=['Động vật','Màu sắc','Cơ thể','Quần áo và phụ kiện','Gia đình và con người','Đồ ăn và thức uống','Sức khỏe','Phương hướng','Số đếm','Thời gian','Ngày tháng','Thời tiết và mùa','Môn học','Ngân hàng','Thiết bị và máy tính','Quốc gia và ngôn ngữ']
function topicIndex(){
  const sections=Object.values(topics)
  view(1,`<h2>Từ vựng theo chủ đề</h2>
    <p>Chọn một nhóm, nghe từ rồi mở nghĩa. Tự kiểm tra bằng thẻ sau mỗi nhóm nhỏ.</p>
    <article>${sections.map(({keys},i)=>button(topicTitles[i]+' · '+keys.length+' từ','topicPage('+i+')','wide')).join('')}</article>
    <small>Danh mục chọn từ Japanese/Vocabulary của cộng đồng Wikibooks, đã lọc và ghép với OpenJLPT. <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</small>`)
}
function topicPage(i,start=0){
  const {keys,url}=Object.values(topics)[i]
  const group=keys.slice(start,start+6)
  const label=topicTitles[i]
  const rows=group.map(k=>{
    const [ja,reading,vi]=all[k]
    return `<div class="soft"><small>${k.slice(0,2)}</small>　<strong class="jp" lang="ja">${esc(ja)}</strong>
      <details><summary>Đọc và hiểu</summary>${esc(reading)} · ${esc(vi)}</details>
      ${button('▶ Nghe',`say(all['${k}'][1])`)}
      ${button('Tra và lưu',`wordDialog('${label}',['${k}'])`)}</div>`
  }).join('')
  view(1,`${button('← Chủ đề','topicIndex()')}<article><h2>${label}</h2>
    <small>Từ ${start+1}–${start+group.length} / ${keys.length}</small>
    ${rows}<div id="topic-quiz"></div>
    ${button('Tự kiểm tra nhóm này','topicQuiz('+i+','+start+')','primary wide')}
    <div class="row">${start?button('← Nhóm trước',`topicPage(${i},${start-6})`):''}
    ${start+6<keys.length?button('Nhóm sau →',`topicPage(${i},${start+6})`):''}</div>
    <a href="${url}">Wikibooks · Bài gốc và tác giả</a></article>`)
}
function topicQuiz(i,start){
  const keys=Object.values(topics)[i].keys
  const group=shuffle(keys.slice(start,start+6))
  let index=0,score=0
  function ask(){
    if(index>=group.length)return view(1,`<article><h2>${score}/${group.length} từ đúng</h2>${button('Về nhóm từ',`topicPage(${i},${start})`)}</article>`)
    const [ja,reading,vi]=all[group[index]]
    const options=shuffle([vi,...shuffle([...new Set(keys.map(k=>all[k][2]))].filter(x=>x!==vi)).slice(0,3)])
    view(1,`<article><small>${topicTitles[i]} · ${index+1}/${group.length}</small><h2 class="term" lang="ja">${esc(ja)}</h2>
      <div id="options">${options.map(x=>button(esc(x),'','wide')).join('')}</div></article>`)
    document.querySelectorAll('#options button').forEach((b,n)=>b.onclick=()=>{
      const ok=options[n]===vi
      if(ok)score++
      $('#options').innerHTML=`<div class="feedback ${ok?'':'bad'}">${ok?'Đúng':'Cùng nhớ lại'} · ${esc(reading)} · ${esc(vi)}</div>${button('Tiếp tục','','primary')}`
      $('#options button').onclick=()=>{index++;ask()}
    })
  }
  ask()
}
