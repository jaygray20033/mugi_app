// Keep guided lessons separate from the old card deck.
let bookDB, book = {revision:0, runs:{}, events:[], completed:{}}
let writingBook = false
async function loadBook() {
  try {
    bookDB = await new Promise((resolve,reject)=>{
      const req = indexedDB.open('mugi-study',1)
      req.onupgradeneeded = () => req.result.createObjectStore('notes')
      req.onerror = () => reject(req.error)
      req.onsuccess = () => resolve(req.result)
    })
    await new Promise((resolve,reject)=>{
      const tx=bookDB.transaction('notes','readwrite')
      const store=tx.objectStore('notes')
      const current=store.get('week')
      current.onsuccess=()=>{
        if(current.result) book=current.result
        else {
          store.put({state,session:localStorage.mugiSession},'before-week')
          store.put(book,'week')
        }
      }
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error)
    })
  } catch {
    bookDB=null
  }
}
async function editBook(update,render,restore=false) {
  if(writingBook)return
  writingBook=true
  const page=$('main').firstElementChild
  try {
    const next=structuredClone(book)
    update(next)
    next.revision++
    await new Promise((resolve,reject)=>{
      const tx=bookDB.transaction('notes','readwrite')
      const store=tx.objectStore('notes')
      const read=store.get('week')
      read.onsuccess=()=>{
        if(read.result?.revision!==book.revision)return tx.abort()
        if(restore)store.put({book,state},'before-restore')
        store.put(next,'week')
      }
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error)
    })
    book=next
  } catch {
    msg('Chưa lưu được. Kiểm tra bộ nhớ hoặc tải lại nếu đang học ở tab khác.')
    return
  } finally {
    writingBook=false
  }
  if(page?.isConnected) render()
  return true
}
