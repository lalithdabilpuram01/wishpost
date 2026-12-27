import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeCard, encodeCard, emptyCard, occasions, themes, slugify, parseShortLink } from '../src/cards.js'
import { chinese } from '../src/language.js'
import { greetingHandler, labelFor } from '../server/greetings.js'

const sample = {...emptyCard, to:'小明', from:'佳怡', language:'zh', message:'生日快乐！\n永远开心 🥳'}

test('Simplified Chinese titles, examples and links work in every theme and occasion', () => {
  for (const occasion of Object.keys(occasions)) {
    assert.ok(chinese[occasion].title && chinese[occasion].wishes.length)
    for (const theme of Object.keys(themes)) {
      const card = {...sample, theme, occasion}
      assert.deepEqual(decodeCard(encodeCard(card)),card)
    }
  }
  assert.equal(decodeCard('#v1.WyJiaXJ0aGRheSIsImxhbnRlcm4iLCIiLCIiLCIiXQ').theme,'lantern')
  assert.equal(decodeCard(encodeCard(sample).replace('#v2.', '#v1.')),null)
})

test('Pinyin, first names and custom labels produce readable paths',()=>{
  assert.equal(labelFor(sample),'birthday-xiaoming')
  assert.equal(labelFor({...sample, to:'Élodie Smith'}),'birthday-elodie')
  assert.equal(labelFor(emptyCard),'birthday')
  assert.equal(slugify(' For Mei & Li!!!'),'for-mei-li')
  assert.equal(parseShortLink('/g/../abcdefghijkl'),null)
  assert.equal(parseShortLink('/g/birthday-mei-abcdefghijkl').id,'abcdefghijkl')
})

function request(handler, method, url, body) {
  let status
  let data
  const req = {method,url,body,headers:{'content-type':'application/json'}}
  const res = {
    writeHead(code) { status = code },
    end(raw) { data = JSON.parse(raw) }
  }
  return handler(req,res).then(()=>({status,data}))
}

test('Short paths stay the same length and edits preserve previously shared versions', async()=>{
  const store = new Map()
  const handler = greetingHandler({write:(key,value)=>store.set(key,value),read:key=>store.get(key)})
  const create = card=>request(handler,'POST','/api/greetings',{hash:encodeCard(card)})
  const a = await create(sample)
  const b = await create({...sample,message:'爱'.repeat(300)})
  assert.equal(a.status,201)
  assert.match(a.data.path,/^\/g\/birthday-xiaoming-[A-Za-z0-9]{12}$/)
  assert.equal(a.data.path.length,b.data.path.length)
  assert.notEqual(a.data.path,b.data.path)
  const {id} = parseShortLink(a.data.path.replace('birthday-xiaoming','best-wishes'))
  const result = await request(handler,'GET','/api/greetings?id='+id)
  assert.deepEqual(decodeCard(result.data.hash),sample)
  assert.equal((await request(handler,'GET','/api/greetings?id=ZZZZZZZZZZZZ')).status,404)
  assert.equal((await request(handler,'GET','/api/greetings?id=../../test')).status,400)
  assert.equal((await request(handler,'POST','/api/greetings',{hash:'#v2.invalid'})).status,400)
  assert.equal(store.size,2)
})

test('Unavailable storage does not return a broken short link', async()=>{
  const handler = greetingHandler({write:()=>{throw new Error('missing credentials')}})
  const res = await request(handler,'POST','/api/greetings',{hash:encodeCard(sample)})
  assert.equal(res.status,503)
  assert.equal(res.data.path,undefined)
})
