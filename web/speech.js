let currentClip, soundRequest=0
const speed=()=>[0.75,0.9,1,1.1].includes(+localStorage.mugiRate)?+localStorage.mugiRate:1
function stopSound(){
  soundRequest++
  window.speechSynthesis?.cancel()
  if(currentClip){
    currentClip.onended=currentClip.onerror=null
    currentClip.pause()
    currentClip=null
  }
}
function voiceSettings(){
  const panel=document.createElement('dialog')
  panel.className='dictionary'
  panel.innerHTML=`<div class="row"><strong>Giọng đọc</strong><button>Đóng</button></div>
  <p>Trong tiếng Nhật, hãy nghe chỗ cao độ hạ xuống và cách người nói kết thúc câu. Thử nghe cả câu trước khi tách từng âm.</p>
  <label><input type="checkbox" style="width:auto;vertical-align:middle" id="useClips"> Ưu tiên bản thu khi có</label>
  <p><small>Chỉ khi bấm nghe, một số âm và từ được phát từ Wikimedia Commons qua mạng. Nếu không có bản thu, Mugi dùng giọng thiết bị.</small></p>
  <label>Giọng Nhật trên máy<select id="speaker" style="width:100%"></select></label>
  <label>Vai B trong hội thoại<select id="speakerB" style="width:100%"></select></label>
  <label>Tốc độ <select id="rate">${[.75,.9,1,1.1].map(n=>`<option value="${n}">${n}×</option>`).join('')}</select></label>
  <div class="row"><button id="tryVoice">Nghe thử</button><button id="realVoice">Nghe bản thu</button></div>
  <small id="soundInfo"></small><p><a href="https://commons.wikimedia.org/wiki/Category:Audio_files_of_hiragana_(set_by_Hakatanoshio117117)">Hakatanoshio117117</a> · <a href="https://commons.wikimedia.org/wiki/Category:Japanese_vocabulary_pronunciation_from_WaniKani_and_Tofugu">WaniKani và Tofugu</a></p>`
  document.body.append(panel)
  const fill=()=>{
    const voices=window.speechSynthesis?.getVoices().filter(v=>/^ja\b/i.test(v.lang))||[]
    $('#speaker').replaceChildren(new Option('Tự chọn',''))
    for(const v of voices)$('#speaker').add(new Option(v.name+(v.localService?'':' · trực tuyến'),v.name))
    $('#speaker').value=localStorage.mugiSpeaker||''
    $('#speakerB').replaceChildren(new Option('Tự chọn giọng thứ hai',''))
    for(const v of voices)$('#speakerB').add(new Option(v.name+(v.localService?'':' · trực tuyến'),v.name))
    $('#speakerB').value=localStorage.mugiSpeakerB||''
  }
  fill()
  window.speechSynthesis?.addEventListener('voiceschanged',fill)
  panel.onclose=()=>{
    window.speechSynthesis?.removeEventListener('voiceschanged',fill)
    stopSound()
    panel.remove()
  }
  panel.querySelector('button').onclick=()=>panel.close()
  $('#speaker').onchange=e=>localStorage.mugiSpeaker=e.target.value
  $('#speakerB').onchange=e=>localStorage.mugiSpeakerB=e.target.value
  $('#rate').value=speed()
  $('#rate').onchange=e=>localStorage.mugiRate=e.target.value
  $('#useClips').checked=localStorage.mugiClips!=='off'
  $('#useClips').onchange=e=>localStorage.mugiClips=e.target.checked?'on':'off'
  $('#tryVoice').onclick=()=>say('彼女は先生です。',null,true)
  $('#realVoice').onclick=()=>say('彼女は先生です。',null,false,true)
  panel.showModal()
}
function audioStatus(text){
  if($('#soundInfo'))$('#soundInfo').textContent=text
  else msg(text)
}
function hearPrompt(text) {
  const group = $('#sounds')
  say(text, () => { group.disabled = false })
}
function dialogue(i){
  const lines=units[i].slice(2,4).map(line=>line.split('/')[0])
  const parts=document.querySelectorAll('.dialogue-line')
  const play=n=>{
    parts.forEach((el,j)=>el.classList.toggle('playing',j===n))
    say(lines[n],()=>{
      parts[n]?.classList.remove('playing')
      const request=soundRequest
      if(!n)setTimeout(()=>{if(request===soundRequest)play(1)},380)
    },false,false,n)
  }
  play(0)
}
async function say(text, ended, machine=false, force=false,role=0) {
  stopSound()
  const ticket=soundRequest
  const clean=text.replace(/\s/g,'')
  const item=voicesJP.find(v=>v.ja===clean||v.kana.replace(/\s/g,'')===clean)
  const clip=commonsClips[clean.replace(/[ァ-ヶ]/g,c=>String.fromCodePoint(c.codePointAt(0)-96))]
  if(!machine&&(force||localStorage.mugiClips!=='off')&&(item||clip)){
    const audio=currentClip=new Audio()
    let timeout
    const fallback=()=>{
      clearTimeout(timeout)
      if(ticket!==soundRequest)return
      if(force){stopSound();return audioStatus('Chưa tải được bản thu.')}
      say(text,ended,true,false,role)
    }
    audio.onerror=fallback
    audio.onplaying=()=>clearTimeout(timeout)
    audio.onended=()=>{if(ticket===soundRequest)ended?.()}
    timeout=setTimeout(fallback,4500)
    try{
      let src
      if(item){
        const res=await fetch('/samples/'+item.aid)
        src='data:audio/wav;base64,'+(await res.json()).pcmWav
      }else src='https://upload.wikimedia.org/wikipedia/commons/'+clip
      if(ticket!==soundRequest)return
      audio.src=src
      audio.playbackRate=speed()
      audio.preservesPitch=true
      audioStatus(item?'Bản thu · fal / Tatoeba':'Bản thu · Wikimedia Commons')
      await audio.play()
    }catch{fallback()}
    return
  }
  if (!window.speechSynthesis) return audioStatus('Thiết bị chưa có dịch vụ đọc.')
  const u = new SpeechSynthesisUtterance(clean)
  u.lang = 'ja-JP'
  const voices = speechSynthesis.getVoices()
  const japanese = voices.filter(v => /^ja([-_]|$)/i.test(v.lang))
  if (voices.length && !japanese.length)
    return audioStatus('Chưa có giọng Nhật. Cài giọng tiếng Nhật hoặc chọn học bằng mắt.')
  const first = japanese.find(v=>v.name===localStorage.mugiSpeaker)||japanese.find(v=>v.localService&&/natural|neural|enhanced/i.test(v.name))||japanese.find(v=>v.localService)||japanese[0]
  const voice=role===1?(japanese.find(v=>v.name===localStorage.mugiSpeakerB)||japanese.find(v=>v!==first&&v.localService)||first):first
  if (voice) u.voice = voice
  if (ended) u.onend = ()=>{if(ticket===soundRequest)ended()}
  u.rate = speed()
  audioStatus('Giọng máy · '+(voice?.name||'ja-JP')+' · '+u.rate+'×')
  u.onerror = (e) => {
    if (!['canceled', 'interrupted'].includes(e.error))
      msg('Kiểm tra giọng đọc tiếng Nhật trên thiết bị.')
  }
  speechSynthesis.speak(u)
}
function speak(text) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!R)
    return msg('Thiết bị chưa hỗ trợ nhận giọng. Thử Chrome và cho phép micro.')
  if (mic) mic.abort()
  window.speechSynthesis?.cancel()
  const r = (mic = new R())
  r.lang = 'ja-JP'
  r.onerror = () => {
    if (mic === r)
      msg('Chưa nghe được. Kiểm tra quyền micro, dịch vụ giọng nói và mạng.')
  }
  r.onresult = (e) => {
    if (mic !== r) return
    const heard = e.results[0][0].transcript
    const norm = (s) =>
      s
        .normalize('NFKC')
        .replace(/[\s、。！？,.!?]/g, '')
        .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    const x = norm(text),
      y = norm(heard)
    let row = Array.from({ length: y.length + 1 }, (_, i) => i)
    for (let i = 0; i < x.length; i++) {
      const next = [i + 1]
      for (let j = 0; j < y.length; j++)
        next.push(
          Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(x[i] !== y[j])),
        )
      row = next
    }
    const same =
      deck &&
      all[deck[pos]] &&
      text === target() &&
      deck[pos].includes('vocab') &&
      norm(all[deck[pos]][0]) === y
    msg(
      'Nghe được “' +
        heard +
        '” · Khớp văn bản ' +
        (same
          ? 100
          : Math.round(
              100 * (1 - row.at(-1) / Math.max(x.length, y.length, 1)),
            )) +
        '%. Kanji và từ đồng âm có thể làm lệch điểm. Chưa đo cao độ hay âm vị.',
    )
  }
  msg('Đang nghe…')
  try {
    r.start()
  } catch {
    msg('Không mở được micro.')
  }
}
