import { randomInt } from 'node:crypto'
import { pinyin } from 'pinyin-pro'
import { decodeCard, encodeCard, slugify } from '../src/cards.js'

// Letter/digit endings survive chat apps that trim punctuation from pasted URLs.
function newId() {
  const alphabet = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({length:12}, () => alphabet[randomInt(alphabet.length)]).join('')
}

export function labelFor(card) {
  const name = card.to.trim().split(/\s+/)[0]
  const phonetic = /\p{Script=Han}/u.test(name)
    ? pinyin(name, {toneType: 'none', separator: ''}) : name
  const first = slugify(phonetic).slice(0, 14).replace(/-$/, '')
  return first ? card.occasion + '-' + first : card.occasion
}

// Only validated card data is stored. No URLs, HTML, or arbitrary file uploads.
export function greetingHandler(store) {
  return async function handle(req, res) {
    const reply = (status, data) => {
      res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'})
      res.end(JSON.stringify(data))
    }
    try {
      if (req.method === 'GET') {
        const id = new URL(req.url,'http://localhost').searchParams.get('id')
        if (!/^[A-Za-z0-9_-]{12}$/.test(id || '')) return reply(400, {error:'invalid_id'})
        const hash = await store.read(id)
        if (!decodeCard(hash)) return reply(404, {error:'missing'})
        return reply(200, {hash})
      }
      if (req.method !== 'POST') return reply(405, {error:'method'})
      if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return reply(415, {error:'type'})
      if (req.headers['sec-fetch-site'] === 'cross-site') return reply(403, {error:'origin'})
      if (Number(req.headers['content-length']) > 5000) return reply(413, {error:'size'})
      let body = req.body
      if (body === undefined) {
        let raw = ''
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 5000) return reply(413, {error:'size'})
        }
        try { body = JSON.parse(raw) } catch { return reply(400, {error:'json'}) }
      }
      const card = decodeCard(body?.hash)
      if (!card) return reply(400, {error:'invalid_card'})
      const id = newId()
      const label = labelFor(card)
      await store.write(id,encodeCard(card))
      return reply(201, {path:'/g/' + label + '-' + id})
    } catch {
      return reply(503, {error:'storage_unavailable'})
    }
  }
}
