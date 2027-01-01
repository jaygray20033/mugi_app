// Keep the unstudied cards available for the next session.
const timeChoices = [15,30,60,90,120,180]
function minutes(){
  return timeChoices.includes(state.minutes) ? state.minutes : 180
}
function setMinutes(value){
  if(!timeChoices.includes(+value))return
  state.minutes=+value
  save()
  home()
}
function studyPlan(){
  const budget=minutes()
  const pending=due().sort((a,b)=>state.cards[a].due-state.cards[b].due)
  const pool=batch()
  const weekly=state.day%7===0
  const queue=weekly?[...new Set([...pending,...pool])]:pending
  const review=queue.slice(0,Math.min(weekly?20:Infinity,Math.ceil(budget/3)))
  const fresh=weekly?[]:pool.filter(k=>!state.cards[k])
  const count=Math.max(0,Math.ceil(pool.length*budget/180)-Math.ceil(review.length/3))
  const newCards=pending.length>30?[]:state.day<=6?(budget-review.length*3>=15?fresh:[]):fresh.slice(0,count)
  return {review,newCards,fresh,pending}
}
function planPanel(){
  const {review,newCards,fresh,pending}=studyPlan()
  const budget=minutes()
  const blocks=[20,40,30,30,40,20].map(n=>Math.floor(n*budget/180))
  blocks[1]+=budget-blocks.reduce((s,x)=>s+x,0)
  return `<article><label for="minutes"><strong>Thời gian buổi này</strong></label>
  <select id="minutes" onchange="setMinutes(this.value)">${timeChoices.map(n=>'<option '+(n===budget?'selected':'')+' value="'+n+'">'+n+' phút</option>').join('')}</select>
  <p>${review.length} thẻ ôn · ${newCards.length} thẻ mới</p>
  <small>${pending.length>30?'Tạm dừng bài mới đến khi còn tối đa 30 thẻ cần ôn.':fresh.length>newCards.length?'Còn '+(fresh.length-newCards.length)+' thẻ mới cho buổi sau. Giữ nguyên ngày học để học tiếp.':'Có thể mở lại cả bộ trong bài tuần.'}</small>
  <details><summary>Chia thời gian</summary>${['Ôn','Từ và chữ','Ngữ pháp','Đọc','Nghe và nói','Chữa lỗi'].map((s,i)=>s+' '+blocks[i]+'′').join(' · ')}<p><a href="https://hn.jpf.go.jp/irodori" target="_blank">Irodori tiếng Việt</a></p></details></article>`
}
function openPlan(){
  const {review,newCards}=studyPlan()
  const keys=[...review,...newCards]
  if(keys.length)study(keys,home)
  else if(week()>=23&&week()<26)tests()
  else view(0,'<article><h2>Đã ôn xong</h2>Không còn mục cần học trong lượt này.</article>'+button('Về hôm nay','home()'))
}
