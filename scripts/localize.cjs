const fs = require('node:fs')
const assert = require('node:assert/strict')
const terms = {
 'Verb-nai stem':'gốc trước ない','Verb-nai':'động từ thể ない',
 'Verb-plain':'động từ dạng thông thường','Verb-dict':'động từ thể từ điển',
 'Verb-volitional':'động từ thể ý chí','Verb-stem':'gốc trước ます',
 'Verb-te':'động từ thể て','Verb-ba':'động từ thể ば','Verb-ta':'động từ thể た',
 'i-Adj-ku':'tính từ い đổi い thành く','i-Adj stem':'tính từ い bỏ い',
 'i-Adj':'tính từ い','na-Adj':'gốc tính từ な',
 Noun:'danh từ',Sentence:'câu',receiver:'người nhận',giver:'người cho',
 'Question word':'từ để hỏi',Group:'nhóm',final:'âm cuối','short form':'dạng rút gọn',
 'potential form':'thể khả năng','ichidan verbs':'động từ nhóm II',
 plain:'thông thường',quantity:'số lượng', number:'số',counter:'từ đếm'
}
function translateDeck(db){
 for(const [level,groups] of Object.entries(db)){
  for(const [type,rows] of Object.entries(groups)){
   const file='content/'+type[0]+level[1]+'.json'
   if(!fs.existsSync(file))continue
   const data=JSON.parse(fs.readFileSync(file))
   assert.equal(Object.keys(data).length,rows.length)
   for(const row of rows){
    const [word,meaning]=data[row[7]]
    assert.equal(word,row[0].replace(/（[a-z /]+）/g,''))
    assert.ok(meaning.trim())
    row[0]=word
    row[2]=meaning
    if(type==='grammar'){
     for(const [key,value] of Object.entries(terms))row[3]=row[3].replaceAll(key,value)
     assert.doesNotMatch(row[3],/Verb|Noun|Adj|stem|plain|Sentence/)
    }
   }
   console.log(level,type,rows.length,'OK')
  }
 }
}
module.exports=translateDeck
