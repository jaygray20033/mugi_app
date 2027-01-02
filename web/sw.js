const version = 'mugi-27'
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          '/',
          '/app.js',
          '/notebook.js',
          '/starter.js',
          '/weekly.js',
          '/glossary.js',
          '/topics.js','/topics.json',
          '/library.js',
          '/intro.txt',
          '/intro.js',
          '/lessons.js','/pace.js','/retention.js',
          '/cards.js',
          '/speech.js',
          '/writing.js',
          '/exam.js',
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
  if (
    e.request.method === 'GET' &&
    !new URL(e.request.url).pathname.startsWith('/api/')
  )
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request)),
    )
}
