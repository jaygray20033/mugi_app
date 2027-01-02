function todayQueue(){
  const wrong=Object.values(book.drills||{}).filter(v=>v===1).length
  const dueWords=reviewList().filter(q=>!q.answer&&q.start<=Date.now()).length
  const part=Object.keys(book.units||{}).find(k=>book.units[k]!==3)
  const first=units.findIndex((_,i)=>book.units?.[i]!==3)
  const i=part!==undefined?+part:Math.max(first,0)
  const exam=examDraft()
  return `<div class="focus">
    <button onclick="${dueWords?'reviewWord()':due().length?'study(studyPlan().review,home)':'openUnit('+i+')'}">
    <span aria-hidden="true">あ</span><strong>${dueWords||due().length?'Đến hạn':'Giao tiếp'}</strong><small>${dueWords?dueWords+' từ':due().length?due().length+' thẻ':'Bài '+(i+1)}</small></button>
    <button onclick="startDrill('audio')"><span aria-hidden="true">耳</span><strong>Luyện nghe</strong><small>8 câu</small></button>
    <button onclick="${exam?'resumeExam()':'tests()'}"><span aria-hidden="true">試</span><strong>${exam?'Thi tiếp':wrong?'Sửa lỗi':'Ôn thi'}</strong><small>${exam?exam.l+' · câu '+(exam.cursor+1):wrong?wrong+' mục':'N5 – N2'}</small></button></div>
    ${part!==undefined?button('Học tiếp bài '+(i+1)+' · '+units[i][0],'openUnit('+i+')','wide primary'):''}`
}
function setupTabs(){
  const icons=[
    'M3 10 12 3 21 10V21H15V14H9V21H3Z',
    'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
    'M4 5H20V17H4ZM7 21H17M8 9H16M8 13H12',
    'M8 5H4V21H20V5H16M9 3H15V7H9ZM8 14L11 17L16 11'
  ]
  document.querySelectorAll('nav button').forEach((el,i)=>{
    el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>')
  })
}
function offerUpdate(reg){
  function check(){
    if(!reg.waiting||!navigator.serviceWorker.controller||$('#updateApp'))return
    const el=document.createElement('button')
    el.id='updateApp'
    el.textContent='Có bản mới · Lưu xong rồi nhấn để cập nhật'
    el.onclick=()=>{
      if(writingBook)return msg('Đang lưu bài, vui lòng chờ.')
      navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
      reg.waiting?.postMessage('activate')
    }
    $('header').after(el)
  }
  check()
  reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',check))
}
