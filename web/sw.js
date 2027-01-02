const version = 'mugi-39'
self.onmessage=e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())}
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          '/',
          '/app.js',
          '/dashboard.js','/dashboard.css','/fuji.svg',
          '/notebook.js',
          '/starter.js',
          '/weekly.js',
          '/glossary.js',
          '/topics.js','/topics.json',
          '/units.js','/units.txt',
          '/practice.txt',
          '/kana.js','/kana.txt',
          '/library.js',
          '/intro.txt',
          '/intro.js',
          '/lessons.js','/pace.js','/retention.js',
          '/cards.js',
          '/speech.js',
          '/recordings.js',
          '/voices.js','/pitchy.js','/pronunciation.js','/PITCH-LICENSE.txt',
          '/writing.js',
          '/exam.js',
          '/drill.js',
          '/reading.js','/passages.txt',
          '/backup.js',
          '/start.js',
          '/style.css',
          '/db.json',
          '/legacy.json',
          '/strokes.json',
          '/course.txt',
          '/exams.txt',
          '/NOTICE.txt',
          '/192.png',
          '/512.png',
          '/app.webmanifest',
        ]),
      ),
  )
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('mugi-') && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  )
self.onfetch = (e) => {
  const url=new URL(e.request.url)
  if(url.origin===location.origin&&url.pathname.startsWith('/samples/')){
    e.respondWith(caches.open(version).then(async cache=>{
      const hit=await cache.match(e.request)
      if(hit)return hit
      const res=await fetch(e.request)
      if(res.status===200)await cache.put(e.request,res.clone())
      return res
    }))
    return
  }
  if (
    e.request.method === 'GET' &&
    !new URL(e.request.url).pathname.startsWith('/api/')
  )
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request)),
    )
}
