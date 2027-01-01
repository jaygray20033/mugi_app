$ErrorActionPreference='Stop'
$base='https://raw.githubusercontent.com/evanclan/OpenJLPT/cc55e75f14e911fa2ad6eb4d6fdfdf93e8779c40'
function Save-Source($url,$file){
 curl.exe -fsSL --retry 3 $url -o $file
 if($LASTEXITCODE){throw $url}
}
Save-Source "$base/NOTICE.md" web/NOTICE.txt
foreach($n in 5,4,3,2){foreach($type in 'vocab','kanji','grammar'){Save-Source "$base/data/json/$type/n$n.json" ".tools/$type$n.json"}}
Save-Source 'https://github.com/KanjiVG/kanjivg/releases/download/r20260714/kanjivg-20260714.xml.gz' .tools/strokes.gz
node scripts/import.cjs
