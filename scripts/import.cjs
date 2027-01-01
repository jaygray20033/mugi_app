const fs=require('fs'),read=p=>fs.readFileSync('.tools/'+p)
const db={}, chars=new Set()
for(const n of [5,4,3,2]){
 const level=db['N'+n]={}
 for(const type of ['vocab','kanji','grammar']){
  const rows=JSON.parse(read(type+n+'.json'))
  level[type]=rows.map(x=>{
   if(x.character)chars.add(x.character)
   const e=x.examples?.[0]
   return [x.word||x.pattern||x.character,x.reading||[...x.onyomi||[],...x.kunyomi||[]].join(' ・ '),
    x.meaning||x.meanings.join(', '),x.formation||x.words?.join('、')||'',e?.ja||'',e?.en||'',e?.tatoeba_id||'','id:'+ (x.id||x.character)]
  })
  console.log(n,type,rows.length)
 }
}
require('./localize.cjs')(db)
const xml=require('zlib').gunzipSync(read('strokes.gz')).toString()
const strokes={}
for(const [,id,body] of xml.matchAll(/<kanji id="kvg:kanji_([a-f0-9]+)">([\s\S]*?)<\/kanji>/g)){
 const c=String.fromCodePoint(parseInt(id,16))
 if(chars.has(c)||/[ぁ-ヿ]/.test(c))strokes[c]=Array.from(body.matchAll(/ d="([^"]+)"/g),m=>m[1])
}
console.log('strokes',Object.keys(strokes).length)
for(const [file,obj] of Object.entries({db,strokes}))fs.writeFileSync('web/'+file+'.json',JSON.stringify(obj))

