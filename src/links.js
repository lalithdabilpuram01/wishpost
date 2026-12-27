import { decodeCard, parseShortLink } from './cards'

export async function createShortLink(hash) {
  const response = await fetch('/api/greetings', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({hash}),
    signal:AbortSignal.timeout(12000)
  })
  if (!response.ok) throw new Error('Unable to create link')
  const {path} = await response.json()
  if (!parseShortLink(path)) throw new Error('Invalid link')
  return path
}

export async function fetchGreeting(id, signal) {
  const response = await fetch('/api/greetings?id='+id, {signal})
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Unable to load greeting')
  const {hash} = await response.json()
  return decodeCard(hash)
}
