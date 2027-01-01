// Show a message if the lesson files fail to load.
start().catch((e) => {
  console.error(e)
  $('main').textContent = 'Không mở được học liệu. Kiểm tra kết nối và tải lại.'
})
