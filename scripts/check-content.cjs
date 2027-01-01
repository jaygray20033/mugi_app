const assert = require('node:assert/strict')
const examples = require('../content/examples.json')
const decks = require('../web/db.json')
const legacy = require('../web/legacy.json')
const pending = []
const seen = new Set()
for (const [level, groups] of Object.entries(decks)) {
  for (const [type, cards] of Object.entries(groups)) {
    const glossary = require('../content/' + type[0] + level[1] + '.json')
    const original = new Set(legacy[level + '-' + type])
    for (const [word, reading, meaning, , jp, vi, , id, ruby, source] of cards) {
      const key = level + '-' + type + '-' + id
      assert(!seen.has(key), key)
      seen.add(key)
      original.delete(id)
      assert.deepEqual(glossary[id], [word, meaning], key)
      assert(meaning && jp && vi && ruby, key)
      assert.equal(ruby.replace(/\{([^{}|]+)\|[^{}|]+\}/g, '$1'), jp, key)
      if (type === 'kanji') {
        assert(jp.includes(word), key)
        continue
      }
      assert.deepEqual(examples[key], [ruby, vi, source], key)
      if (type === 'grammar') assert.notEqual(source, 'mt', key)
      if (source === 'mt') pending.push({level, key, word, reading, jp, vi})
    }
    assert.equal(original.size, 0)
  }
  console.log(level, pending.filter(x => x.level === level).length, 'pending')
}
assert.equal(seen.size, 6179)
assert.equal(Object.keys(examples).length, 5141)
console.log(seen.size, 'cards checked,', pending.length, 'machine translations')
if (process.argv.includes('--pending')) {
  const fs = require('node:fs')
  fs.mkdirSync('.tools', {recursive:true})
  fs.writeFileSync('.tools/pending.json', JSON.stringify(pending,null,2))
}
