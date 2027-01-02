// The bundled references are PCM16 mono WAV files.
function readReference(bytes){
  const view=new DataView(bytes)
  if(view.getUint32(0)!==0x52494646||view.getUint16(22,true)!==1||view.getUint16(34,true)!==16||view.getUint32(36)!==0x64617461)throw Error('Invalid WAV')
  const pcm=Float32Array.from(new Int16Array(bytes,44),x=>x/32768)
  return {sampleRate:view.getUint32(24,true),getChannelData:()=>pcm}
}
// Measure voiced frames locally. Silence and unreliable pitch are excluded.
function pitchCurve(buffer){
  const data=buffer.getChannelData(0), rate=buffer.sampleRate
  const size=rate>24000?2048:1024
  const detector=MugiPitch.PitchDetector.forFloat32Array(size)
  const frames=[]
  const hop=Math.round(rate*.01)
  for(let start=0;start+size<=data.length;start+=hop){
    const frame=data.subarray(start,start+size)
    let energy=0
    for(const v of frame)energy+=v*v
    if(energy/size<.00004)continue
    const [hz,clarity]=detector.findPitch(frame,rate)
    if(hz>=65&&hz<=500&&clarity>.83)frames.push([start,12*Math.log2(hz)])
  }
  if(frames.length<9)return null
  const ordered=frames.map(f=>f[1]).sort((a,b)=>a-b)
  const median=ordered[Math.floor(ordered.length/2)]
  const valid=frames.filter(f=>Math.abs(f[1]-median)<9)
  if(valid.length<9||valid.at(-1)[0]-valid[0][0]<rate*.09)return null
  const span=valid.at(-1)[0]-valid[0][0]
  const points=Array.from({length:20},(_,i)=>{
    const t=valid[0][0]+i*span/19
    const j=valid.findIndex(v=>v[0]>=t)
    const k=j<0?valid.length-1:j
    const near=k&&t-valid[k-1][0]<valid[k][0]-t?k-1:k
    return valid[near][1]-median
  })
  return {points,seconds:(span+size)/rate,offset:valid[0][0]/rate,span:span/rate}
}
function pitchGuide(curve,audio){
  const chart=$('#pitchGuide')
  const values=curve.points.map((v,i)=>i*15+','+(72-v*7)).join(' ')
  chart.innerHTML=`<small>Đường cao độ của bản thu</small>
    <svg style="position:static;width:100%;height:auto" viewBox="0 0 286 144" role="img" aria-label="Đường cao độ từ đầu đến cuối đoạn có giọng">
      <line x1="0" y1="72" x2="286" y2="72" stroke="#9ebdb3" stroke-dasharray="4 4"/>
      <polyline points="${values}" stroke="#17675e" stroke-width="3" stroke-linejoin="round" fill="none"/>
      <circle cx="0" cy="72" r="5" fill="#bd5322"/>
    </svg>
    <small>Nghe chỗ đường xanh đổi hướng. Đường này ước tính từ giọng nói, có thể nối qua khoảng nghỉ.</small>
    <div class="row"><button id="slowVoice">Nghe chậm</button><button id="normalVoice">Tốc độ gốc</button></div>`
  const dot=chart.querySelector('circle')
  function sync(){
    const pos=Math.max(0,Math.min(1,(audio.currentTime-curve.offset)/curve.span))*19
    const i=Math.floor(pos),h=curve.points[i],next=curve.points[Math.min(19,i+1)]
    dot.setAttribute('cx',pos*15)
    dot.setAttribute('cy',72-(h+(next-h)*(pos-i))*7)
    if(!audio.paused&&chart.isConnected)requestAnimationFrame(sync)
  }
  audio.onplaying=sync
  for(const [id,rate] of [['#slowVoice',.75],['#normalVoice',1]]){
    $(id).onclick=()=>{
      audio.currentTime=0
      audio.playbackRate=rate
      audio.play().catch(()=>msg('Hãy bấm phát trên thanh âm thanh.'))
    }
  }
}
function pitchAdvice(ref,user){
  const spread=c=>{
    const sorted=[...c.points].sort((a,b)=>a-b)
    return sorted[17]-sorted[2]
  }
  if(spread(ref)>2&&spread(user)<spread(ref)*.5)return 'Giọng bạn lên xuống ít hơn mẫu. Nghe chậm, nhại lại chỗ chuyển từ cao xuống thấp rồi thu lại.'
  const gaps=[0,7,14].map(i=>user.points.slice(i,i+6).reduce((sum,v,j)=>sum+v-ref.points[i+j],0)/6)
  const index=gaps.reduce((best,v,i)=>Math.abs(v)>Math.abs(gaps[best])?i:best,0)
  if(Math.abs(gaps[index])<1.5)return 'Chưa thấy chênh lệch lớn theo từng đoạn. Nghe lại để kiểm tra nguyên âm và phụ âm.'
  return 'Ở '+['đầu','giữa','cuối'][index]+' câu, giọng bạn tương đối '+(gaps[index]>0?'cao':'thấp')+' hơn mẫu. Nghe lại đoạn đó và thử điều chỉnh nhẹ.'
}
function compareVoice(ref,user){
  if(!ref||!user)return null
  const error=ref.points.reduce((total,v,i)=>total+Math.abs(v-user.points[i]),0)/ref.points.length
  const ratio=user.seconds/ref.seconds
  return {pitch:Math.round(100*Math.exp(-error/4)),ratio}
}
function speechLab(i=0){
  const item=voicesJP[i], url='/samples/'+item.aid
  view(1,`<article class="guided"><h2>Nghe và nói nhại</h2>
    <select aria-label="Câu mẫu" style="width:100%" onchange="speechLab(+this.value)">
    ${voicesJP.map((v,n)=>`<option value="${n}" ${i===n?'selected':''}>${n+1} · ${v.ja}</option>`).join('')}</select>
    <div class="soft"><div lang="ja" class="jp">${item.ja}</div>${item.kana}<br>${item.vi}</div>
    <button id="playExample" class="wide">▶ Nghe câu mẫu</button>
    <audio hidden controls style="width:100%"></audio>
    <div id="pitchGuide"></div>
    <p>Nghe mẫu, nhấn ghi rồi đọc một câu trong phòng yên tĩnh. Dừng ngay khi đọc xong.</p>
    <button id="record" disabled class="wide primary">Ghi âm · tối đa 6 giây</button>
    <small>Phân tích tại máy. Âm thanh của bạn chỉ giữ đến khi rời bài hoặc ghi lại.</small>
    <div id="voiceResult" role="status"></div>
    <p><small>Giọng fal · <a href="https://tatoeba.org/en/audio/download/${item.aid}">CC BY 4.0</a> · <a href="https://tatoeba.org/en/sentences/show/${item.sid}">Câu của ${item.author}</a> · Tatoeba</small></p>
    ${button('Câu tiếp theo →','speechLab('+(i+1)%voicesJP.length+')','wide')}</article>
    ${button('← Lộ trình','road()')}`)
  const record=$('#record'), output=$('#voiceResult'), sample=$('main audio')
  let stream, recorder, ctx, timeout, localURL, closed=false
  let reference,exampleURL
  $('#playExample').onclick=async e=>{
    const btn=e.currentTarget
    btn.disabled=true
    try{
      const res=await fetch(url)
      if(!res.ok)throw Error()
      const data=Uint8Array.from(atob((await res.json()).pcmWav),c=>c.charCodeAt(0)).buffer
      if(closed)return
      reference=pitchCurve(readReference(data))
      exampleURL=URL.createObjectURL(new Blob([data],{type:'audio/wav'}))
      sample.src=exampleURL
      sample.preservesPitch=true
      sample.playbackRate=speed()
      if(reference)pitchGuide(reference,sample)
      sample.hidden=false
      btn.hidden=true
      record.disabled=!reference
      if(!reference)output.textContent='Đoạn có giọng quá ngắn để chấm. Dùng câu này để nghe và nhắc lại.'
      sample.play().catch(()=>{})
    }catch{
      btn.disabled=false
      output.textContent='Cần mạng cho lần nghe đầu tiên.'
    }
  }
  function stop(){
    clearTimeout(timeout)
    if(recorder?.state==='recording')recorder.stop()
    stream?.getTracks().forEach(track=>track.stop())
  }
  const reset=()=>{
    stop()
    if(localURL)URL.revokeObjectURL(localURL)
    localURL=null
    ctx?.close().catch(()=>{})
    ctx=null
  }
  closeSpeech=()=>{
    if(exampleURL)URL.revokeObjectURL(exampleURL)
    closed=true
    sample.pause()
    reset()
    document.removeEventListener('visibilitychange',hide)
    closeSpeech=null
  }
  const hide=()=>{if(document.hidden)stop()}
  document.addEventListener('visibilitychange',hide)
  const ready=()=>{record.disabled=false;record.textContent='Ghi âm · tối đa 6 giây'}
  record.onclick=async()=>{
    if(recorder?.state==='recording'){record.disabled=true;stop();return}
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!window.AudioContext){
      output.textContent='Cần trình duyệt hỗ trợ ghi âm và kết nối HTTPS hoặc localhost.'
      return
    }
    reset()
    sample.pause()
    sample.onplay=()=>{if(recorder?.state==='recording')sample.pause()}
    output.textContent='Đang đợi quyền micro…'
    record.disabled=true
    try{
      ctx=new AudioContext()
      stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1}})
      if(closed||document.hidden){stop();ready();return}
      recorder=new MediaRecorder(stream)
      const chunks=[]
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      recorder.onstop=async()=>{
        if(closed)return
        record.disabled=true
        output.textContent='Đang phân tích…'
        try{
          const blob=new Blob(chunks,{type:recorder.mimeType})
          localURL=URL.createObjectURL(blob)
          const b=await blob.arrayBuffer()
          if(closed)return
          const user=await ctx.decodeAudioData(b)
          if(closed)return
          output.innerHTML='<p>Nghe lại giọng của bạn</p><audio style="width:100%" controls src="'+localURL+'"></audio>'+voiceReport(reference,pitchCurve(user))
        }catch{
          output.textContent='Chưa đọc được âm thanh. Kiểm tra tệp mẫu và thử ghi lại.'
        }finally{ready()}
      }
      recorder.start()
      record.disabled=false
      record.textContent='Dừng ghi'
      output.textContent='Đang ghi âm…'
      timeout=setTimeout(stop,6000)
    }catch{
      stop()
      ready()
      output.textContent='Không mở được micro. Bạn vẫn có thể nghe và tự nhắc lại.'
    }
  }
}
function voiceReport(ref,user){
  const match=compareVoice(ref,user)
  if(!match)return '<p>Không đủ đoạn có cao độ rõ để so. Hãy nói gần micro hơn và tránh tiếng nền.</p>'
  const line=(curve,color)=>`<polyline points="${curve.points.map((v,i)=>i*15+','+(72-v*7)).join(' ')}" stroke="${color}" stroke-width="3" fill="none"/>`
  return `<div class="soft"><strong>Độ giống đường cao độ · ${match.pitch}/100</strong>
    <svg style="position:static;width:100%;height:auto" viewBox="0 0 286 144" role="img" aria-label="So sánh cao độ tương đối">
      ${line(ref,'#17675e')}${line(user,'#bd5322')}</svg>
    <small>Mẫu màu xanh · Bạn màu cam</small>
    <p>${pitchAdvice(ref,user)}</p>
    <p>Khoảng có giọng · bạn ${user.seconds.toFixed(2)} giây, mẫu ${ref.seconds.toFixed(2)} giây.</p>
    <p>${match.ratio>1.25?'Thử rút ngắn khoảng nghỉ và đọc liền hơn.':match.ratio<.8?'Đọc chậm lại và chú ý các âm kéo dài.':'Thời lượng gần mẫu. Thử nhại chỗ lên và xuống giọng.'}</p>
    <small>Điểm thử nghiệm chỉ so mức lên xuống tương đối. Câu khác có thể được điểm cao. Chưa xác định đúng âm vị, từ hay giọng chuẩn.</small></div>`
}
