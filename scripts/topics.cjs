// Match Japanese headwords only. Keep definitions from the local deck.
const fs=require('node:fs')
const cheerio=require('cheerio')
const db=require('../web/db.json')
const root='https://en.wikibooks.org/wiki/Japanese/Vocabulary/'
const names=['Animals','Colors','Body_parts','Clothes_and_accessories','Family_and_people','Food_and_Drink','Health','Direction','Numbers','Time','Dates','Weather_and_seasons','Academic_Subjects','Banking','Computing','Countries,_languages_and_nationalities']
const vocab=[5,4,3,2].flatMap(n=>db['N'+n].vocab.map(row=>({key:'N'+n+'-vocab-'+row[7],word:row[0]})))
async function main(){
  const topics={}
  for(const name of names){
    const url=root+name
    const res=await fetch(url,{headers:{'User-Agent':'MugiStudy/1.0 (https://github.com/jaygray20033/mugi_app)'}})
    if(!res.ok)throw Error(url+' '+res.status)
    const $=cheerio.load(await res.text())
    if(!$('#footer-info-copyright a').first().attr('href')?.includes('by-sa/4.0'))throw Error('Check license: '+url)
    $('rt,rp,sup,style,script').remove()
    const words=new Set()
    $('.mw-parser-output td,.mw-parser-output li,.mw-parser-output dd').each((i,e)=>{
      for(const part of $(e).text().match(/[一-鿿々ぁ-んァ-ヶー]+/gu)||[])words.add(part)
    })
    const keys=selectTopic(name,vocab.filter(v=>words.has(v.word)).map(v=>v.key))
    console.log(name,keys.length,vocab.filter(v=>words.has(v.word)).slice(0,6).map(v=>v.word).join(' '))
    topics[name]={url,keys}
    await new Promise(resolve=>setTimeout(resolve,900))
  }
  fs.writeFileSync('web/topics.json',JSON.stringify(topics,null,2)+'\n')
}
function selectTopic(name,keys){
  const omit={
    Animals:'洗う 家 海 水 山 かっこう 雲 子 金 河 袋 縞 墨 北極',
    Colors:'忘れる 悲しい 汗 悲しむ',Body_parts:'どう',Numbers:'いつ いち',
    Direction:'たて',Time:'十分 一時',Dates:'はく 金 よる いつか',
    Computing:'落ちる ケース テーマ 固まる','Countries,_languages_and_nationalities':'せい'
  }
  const seen=new Set()
  return keys.filter(k=>{
    const word=vocab.find(v=>v.key===k).word
    if((omit[name]||'').split(' ').includes(word)||seen.has(word))return false
    seen.add(word)
    return true
  })
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports=selectTopic
