export const themes = { party: 'Party', bloom: 'Bloom', cosmic: 'Cosmic', sunset: 'Sunset', hearts: 'Hearts', lantern:'Lantern', pond:'Pond', peaks:'Peaks' }

export const occasions = {
  birthday: {
    label: 'Birthday', lines: ['Happy', 'Birthday'],
    wishes: ['I hope this year brings you more of the things that make you lose track of time.', 'Here’s to more late nights, inside jokes and cake for breakfast!', 'So glad you were born. Life is a lot more fun with you in it.']
  },
  anniversary: {
    label: 'Anniversary', lines: ['Happy', 'Anniversary'],
    wishes: ['Here’s to all the little moments that make the years together so special.', 'May the next chapter be your favorite yet.', 'Another year of making ordinary days feel like magic.']
  },
  congrats: {
    label: 'Congratulations', lines: ['Congrats'],
    wishes: ['I know how hard you worked for this. I’m so proud of you!', 'What a joy to see this dream come true for you.', 'You did it! I can’t wait to see what you do next.']
  },
  wedding: {
    label: 'Wedding', lines: ['Just', 'Married'],
    wishes: ['Wishing you a lifetime of adventures and quiet mornings together.', 'So happy you found each other. Here’s to forever!']
  },
  thanks: {
    label: 'Thank you', lines: ['Thank', 'You'],
    wishes: ['You made a hard day easier. I’ll remember that.', 'Thank you for showing up for me when it mattered most.']
  },
  graduation: {
    label: 'Graduation', lines: ['Congrats,', 'Grad'],
    wishes: ['All those late nights paid off. So proud of you!', 'I’m cheering for you wherever this next chapter takes you.']
  },
  newyear: {
    label: 'New Year', lines: ['Happy', 'New Year'],
    wishes: ['Wishing you good company and plenty of reasons to celebrate this year.', 'Here’s to another year of making memories together.']
  },
  love: {
    label: 'Love', lines: ['I Love', 'You'],
    wishes: ['You’re still my favorite person to tell everything to.', 'Even the quietest days feel special with you.']
  }
}

export const decorations = {heart:'Heart', cake:'Cake', flowers:'Flowers'}

export const emptyCard = { occasion: 'birthday', theme: 'party', to: '', message: '', from: '' }
export const limits = { to: 40, message: 300, from: 40 }

export function clean(card) {
  return { ...card, to: card.to.trim(), message: card.message.trim(), from: card.from.trim() }
}

// Legacy links and local history use the same portable representation.
// Undecorated cards retain the original English (v1) or Chinese (v2) format.
// v3 adds a validated list of decorations after the language.
export function encodeCard(card) {
  const {occasion, theme, to, message, from} = clean(card)
  const data = [occasion, theme, to, message, from]
  const selected = Object.keys(decorations).filter(key => card.decorations?.includes(key))
  if (selected.length) data.push(card.language || 'en', selected)
  else if (card.language === 'zh') data.push('zh')
  const version = data.length - 4
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  return ('#v' + version + '.') + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export function decodeCard(hash) {
  if (typeof hash !== 'string' || hash.length > 4096 || !/^#v[123]\.[\w-]+$/.test(hash)) return null
  try {
    const binary = atob(hash.slice(4).replaceAll('-', '+').replaceAll('_', '/'))
    const data = JSON.parse(new TextDecoder('utf-8',{fatal: true}).decode(Uint8Array.from(binary, c => c.charCodeAt(0))))
    const version = Number(hash[2])
    if (!Array.isArray(data) || data.length !== 4 + version || data.slice(0,5).some(v => typeof v !== 'string')) return null
    const [occasion, theme, to, message, from, language, selected] = data
    const card = {occasion, theme, to, message, from}
    if (version === 2 && language !== 'zh') return null
    if (version === 3) {
      if (!['en','zh'].includes(language) || !Array.isArray(selected) || !selected.length) return null
      if (selected.some(key => typeof key !== 'string' || !Object.hasOwn(decorations,key))) return null
      if (new Set(selected).size !== selected.length) return null
      card.decorations = selected
    }
    if (language === 'zh') card.language = language
    if (!Object.hasOwn(occasions, occasion) || !Object.hasOwn(themes, theme)) return null
    if (Object.keys(limits).some(key => card[key].length > limits[key])) return null
    return clean(card)
  } catch {
    return null
  }
}

export function loadHistory() {
  try {
    const history = JSON.parse(localStorage.getItem('wishpost.history'))
    return history.filter(item => item && decodeCard(item.hash) && Number.isFinite(item.date)).slice(0, 30)
  } catch {
    return []
  }
}

// The last 12 characters identify the card. Its readable label is editable.
export const shortPath = /^\/g\/([a-z0-9]+(?:-[a-z0-9]+)*)-([A-Za-z0-9_-]{12})$/
export function parseShortLink(path) {
  if (typeof path !== 'string' || path.length > 48) return null
  const match = path.match(shortPath)
  return match ? {label: match[1], id: match[2]} : null
}

export function slugify(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').slice(0, 32).replace(/^-|-$/g, '')
}
