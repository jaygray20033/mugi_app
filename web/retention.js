// Store only the first graded attempt within each review window.
const dayMs=86400000
function trackAnswer(k,ok,now=Date.now()){
 const saved=state.cards[k]??={step:0,due:now}
 if(!saved.first){saved.first=now;return}
 const age=Math.floor((now-saved.first)/dayMs)
 if(age===1||age===7)saved['d'+age]??=ok
}
function reviewStats(){
 return [1,7].map(day=>{
   const scored=Object.values(state.cards).map(c=>c['d'+day]).filter(x=>typeof x==='boolean')
   const n=scored.filter(Boolean).length
   return '<p>Sau '+day+' ngày · '+(scored.length?Math.round(100*n/scored.length)+'% ('+n+'/'+scored.length+')':'Chưa có lượt kiểm tra')+'</p>'
 }).join('')
}
function recallDue(now=Date.now()){
 return Object.keys(state.cards).filter(k=>{
  const c=state.cards[k]
  const day=Math.floor((now-c.first)/dayMs)
  return Object.hasOwn(all,k)&&(day===1||day===7)&&c['d'+day]===undefined
 })
}
function recallPanel(){
 const keys=recallDue()
 return keys.length?button('Kiểm tra trí nhớ · '+keys.length+' thẻ','study(recallDue(),home)','wide primary'):''
}