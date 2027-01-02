// Only sync when the learner asks.
function account() {
  view(
    -1,
    `<h2>Tiến độ của bạn</h2><article>${Object.keys(book.completed).length}/7 buổi nhập môn · ${Object.values(state.done).filter(Boolean).length} ngày đã đánh dấu · ${Object.keys(state.cards).length} thẻ đã tự chấm · ${due().length} đến hạn<p>${state.history.length} bài đã nộp</p>${due().length ? button('Ôn ngay', 'study(due(),account)') : ''}</article>${welcomeReview()}
 <article><h2>Đúng lần đầu</h2>${reviewStats()}${recallPanel()}<small>Tính lần gõ hoặc chọn đầu tiên trong khoảng 24–48 giờ và 168–192 giờ sau lần trả lời hoặc tự chấm đầu. Bỏ qua thẻ chưa kiểm tra. Tự chấm không cộng điểm.</small></article><article><h2>Sao lưu trên máy chủ Go</h2><p>Tiến độ mặc định lưu trong trình duyệt. Sao lưu gửi ngày học, lịch ôn và 100 lượt thi gần nhất đến máy chủ này. Ai có mã đều có thể đọc hoặc ghi đè bản lưu. Giữ mã ở nơi riêng tư.</p>
 <input id="token" type="password" autocomplete="off" placeholder="Mã của bạn hoặc để trống để tạo mới" value="${esc(localStorage.mugiKey || '')}">
 ${button('Ẩn/hiện mã', `$('#token').type=$('#token').type==='text'?'password':'text'`)}
 <div class="row">${button('Sao lưu', 'sync(true)', 'primary')}${button('Khôi phục', 'sync(false)')}</div></article>${button('← Hôm nay', 'home()')}`,
  )
}
async function sync(upload) {
  if(!bookDB||writingBook)return msg('Chờ lưu buổi học hoặc kiểm tra bộ nhớ trước khi đồng bộ.')
  let token = $('#token').value.trim()
  if (!token && upload)
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
      x.toString(16).padStart(2, '0'),
    ).join('')
  if (!/^[a-f0-9]{64}$/.test(token)) return msg('Cần mã 64 ký tự hex.')
  if (
    !confirm(
      upload
        ? 'Ghi bản lưu lên máy chủ, thay bản cũ nếu có?'
        : 'Thay toàn bộ tiến độ trên máy này bằng bản sao lưu?',
    )
  )
    return
  try {
    const res = await fetch('/api/progress', {
      method: upload ? 'PUT' : 'GET',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: upload ? JSON.stringify({...state,week:book}) : undefined,
    })
    if (!res.ok) return msg('Không thể đồng bộ. Kiểm tra mã và máy chủ.')
    if (!upload) {
      const {week,...restored}=await res.json()
      if(week){
        const saved=await editBook(b=>{
          b.runs=week.runs
          b.completed=week.completed
          b.events=week.events
          b.hints=week.hints||{}
          b.words=week.words||{}
          b.library=week.library||[]
          b.units=week.units||{}
          b.kana=week.kana||{}
          b.drills=week.drills||{}
        },()=>{},true)
        if(!saved)return
      }
      state = restored
      localStorage.removeItem('mugiSession')
      migrateCards()
    }
    localStorage.mugiKey = token
    account()
    msg(upload ? 'Đã sao lưu. Hãy lưu lại mã.' : 'Đã khôi phục.')
  } catch {
    msg('Cần kết nối với máy chủ Go.')
  }
}
