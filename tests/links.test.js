import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyCard, encodeCard, decodeCard, themes, occasions } from '../src/cards.js'

test('All themes and occasions work with names and multiline Unicode', () => {
  for (const theme of Object.keys(themes)) for (const occasion of Object.keys(occasions)) {
    const card = {theme, occasion, to:'Zoë & మిత్రుడు', from:'宇宙', message:'Enjoy! 🥳\nA + B / C & ? #'}
    const hash = encodeCard(card)
    assert.match(hash, /^#v1\.[\w-]+$/)
    assert.deepEqual(decodeCard(hash),card)
  }
})

test('Optional fields and maximum lengths', () => {
  assert.deepEqual(decodeCard(encodeCard(emptyCard)),emptyCard)
  const card={...emptyCard, message:'界'.repeat(300), to:'x'.repeat(40), from:'y'.repeat(40)}
  assert.deepEqual(decodeCard(encodeCard(card)),card)
})

test('Bad or truncated links return null', () => {
  for (const hash of ['#', '#v1.not-a-card', null, '#v2.test', encodeCard(emptyCard).slice(0,-2), encodeCard({...emptyCard, theme:'__proto__'}), encodeCard({...emptyCard, occasion:'constructor'}), encodeCard({...emptyCard, message:'x'.repeat(301)})])
    assert.equal(decodeCard(hash),null)
})

test('Heart, cake and flowers are independent and absent by default, in both languages', () => {
  const choices = ['heart','cake','flowers']
  for (const language of [undefined,'zh']) {
    for (let mask=0;mask<8;mask++) {
      const card={...emptyCard, to:'小明', message:'Many happy returns!',from:'Sasha'}
      if (language) card.language=language
      const selected = choices.filter((_, i) => mask & (1<<i))
      if (selected.length) card.decorations=selected
      const hash=encodeCard(card)
      assert.deepEqual(decodeCard(hash),card)
      assert.equal(hash.startsWith('#v3.'),selected.length>0)
      assert.equal(encodeCard({...card, decorations:[...selected].reverse()}),hash)
    }
  }
})

test('Malformed decoration options are rejected',()=>{
  for(const invalid of [['heart','heart'],['__proto__'],['star'],[], 'heart', [null]]) {
    const payload=['birthday','party','','','','en',invalid]
    assert.equal(decodeCard('#v3.'+btoa(JSON.stringify(payload))),null)
  }
})
