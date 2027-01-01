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
// Prefer a short compound over the isolated character.
function addKanjiWords(db) {
 const extra=[
  ['諸国','しょこく','các nước'],['翌日','よくじつ','ngày hôm sau'],
  ['一兆','いっちょう','một nghìn tỷ'],['宮殿','きゅうでん','cung điện'],
  ['一冊','いっさつ','một quyển'],['一匹','いっぴき','một con vật nhỏ'],
  ['一隻','いっせき','một chiếc tàu'],['伺う','うかがう','hỏi, ghé thăm (khiêm nhường)']
 ]
 const words=Object.values(db).flatMap(s=>s.vocab).concat(extra)
 for(const {kanji} of Object.values(db)){
  for(const row of kanji){
   const candidates=words.filter(x=>x[0].includes(row[0]))
   const word=candidates.find(x=>x[0].length===2)||candidates.find(x=>x[0].length>1)||candidates[0]
   assert.ok(word,row[0])
   row[4]=word[0]
   row[5]=word[2]
   row[8]='{'+word[0]+'|'+word[1]+'}'
  }
 }
}
function addSentences(db) {
 const examples=require('../content/examples.json')
 for(const [level,groups] of Object.entries(db)){
  for(const type of ['vocab','grammar']){
   for(const row of groups[type]){
    const [furigana,vi,source]=examples[level+'-'+type+'-'+row[7]]
    const ja=furigana.replace(/\{([^{}|]+)\|[^{}|]+\}/g,'$1')
    if(source!=='mugi')assert.equal(row[4],ja)
    else row[6]=''
    assert.ok(ja&&vi)
    assert.doesNotMatch(furigana.replace(/\{[^{}]+\}/g,''),/[一-龯]/)
    row[4]=ja
    row[5]=vi
    row[8]=furigana
    row[9]=source
   }
  }
 }
}
module.exports=(db)=>{translateDeck(db);addKanjiWords(db);addSentences(db)}
