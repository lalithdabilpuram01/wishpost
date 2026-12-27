import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookHeart, Cake, Check, ChevronDown, CircleHelp, Copy, ExternalLink, Flower2, GraduationCap, Heart, HeartHandshake, Link2, PartyPopper, Pencil, Share2, Sparkles, Trash2, WandSparkles, Wine, X } from 'lucide-react'
import { decodeCard, decorations, emptyCard, encodeCard, limits, loadHistory, occasions, themes, parseShortLink, slugify } from './cards'
import { createShortLink, fetchGreeting } from './links'
import { chinese } from './language'
import { Player } from './Greeting'
import './style.css'

const icons = { birthday: Cake, anniversary: Heart, congrats: PartyPopper, wedding: Wine, thanks: HeartHandshake, graduation: GraduationCap, newyear: Sparkles, love: Heart }
const decorationIcons = {heart: Heart, cake: Cake, flowers: Flower2}
const base = location.origin + '/'

function Modal({title, children, close, full=false}) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog ref={dialog} aria-label={title} className={full ? 'fullscreen' : 'modal'}
    onCancel={close} onClick={e => { if(e.target === dialog.current) close() }}>
    {!full && <div className="modalTitle"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>}
    {children}
  </dialog>
}

function Share({item, stored, rename, retry, creating}) {
  const short = parseShortLink(item.path)
  const url = short ? location.origin + item.path : base + item.hash
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(short?.label || '')
  const slug = slugify(label)
  const [status, setStatus] = useState('')
  const field = useRef(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Copied!')
    } catch {
      field.current.select()
      setStatus('Select Copy on your device to copy the highlighted link.')
    }
  }
  async function send() {
    try { await navigator.share({title: 'A greeting for you', url}) }
    catch(error) { if (error.name !== 'AbortError') setStatus('Use Copy link and paste it into your message.') }
  }
  return <>
    <p>Send this link to your friend. Anyone with the link can read your greeting.</p>
    {!short && <div className="fallback" role="status">
      Short links are unavailable. This longer link still works.
      <button disabled={creating} onClick={retry}>{creating ? 'Trying…' : 'Try again'}</button>
    </div>}
    {editing && short ? <form className="rename" onSubmit={event=>{
      event.preventDefault()
      if (!slug) return
      rename('/g/' + slug + '-' + short.id)
      setEditing(false)
      setStatus('')
    }}>
      <label htmlFor="link-label">Link name</label>
      <input id="link-label" maxLength={32} aria-describedby="label-preview" value={label} onChange={e=>setLabel(e.target.value)} autoFocus/>
      <small id="label-preview">{slug ? '/g/' + slug + '-' + short.id : 'Use English letters or numbers.'}</small>
      <div><button type="button" onClick={()=>setEditing(false)}>Cancel</button>
      <button type="submit" className="outline" disabled={!slug}>Save name</button></div>
    </form> : <>
    {short && <button className="editLink" onClick={()=>{setLabel(short.label); setEditing(true)}}><Pencil/>Edit link name</button>}
    <input aria-label="Greeting link" ref={field} readOnly value={url} onFocus={e=>e.target.select()} />
    <div className="shareActions">
      <button className="primary btn" onClick={copy}>{status === 'Copied!' ? <Check/> : <Copy/>} {status === 'Copied!' ? status : 'Copy link'}</button>
      {navigator.share && <button className="outline" onClick={send}><Share2/> Share</button>}
    </div>
    </>}
    <div role="status">{status !== 'Copied!' && status}</div>
    {!stored && <p>Browser storage is unavailable. Copy the link now to keep it.</p>}
    {['localhost','127.0.0.1'].includes(location.hostname) && <p className="warning">This link only works on this device. Create it on your deployed site to share it.</p>}
    {!editing && <a className="open" target="_blank" rel="noreferrer" href={url}>Open greeting <ExternalLink size={16}/></a>}
  </>
}

function Editor() {
  const [card,setCard] = useState(emptyCard)
  const [modal,setModal] = useState(null)
  const [history,setHistory] = useState(loadHistory)
  const [stored,setStored] = useState(true)
  const [creating,setCreating] = useState(false)
  const [shared,setShared] = useState(null)
  const zh = card.language === 'zh'
  const inputLang = zh ? 'zh-Hans' : 'en'
  const OccasionIcon = icons[card.occasion]
  const change = key => e => setCard({...card, [key]: e.target.value})
  const close = () => setModal(null)
  function save(items) {
    setHistory(items)
    try {
      localStorage.setItem('wishpost.history', JSON.stringify(items))
      setStored(true)
    } catch { setStored(false) }
  }
  function remember(item) {
    setShared(item)
    save([item, ...history.filter(entry=>entry.hash !== item.hash)].slice(0,30))
  }
  async function create(event) {
    event?.preventDefault()
    if (creating) return
    const hash = encodeCard(card)
    const saved = history.find(item => item.hash === hash)
    let path = saved?.path
    if (!parseShortLink(path)) {
      setCreating(true)
      try { path = await createShortLink(hash) }
      catch { path = null } // Portable links still work on purely static hosts.
      finally { setCreating(false) }
    }
    remember({hash, path, date: Date.now()})
    setModal('share')
  }
  function toggleDecoration(key) {
    const selected = card.decorations || []
    const next = selected.includes(key) ? selected.filter(id=>id !== key) : [...selected,key]
    setCard({...card, decorations:next})
  }
  function inspire() {
    const options = (zh ? chinese : occasions)[card.occasion].wishes
    const index = options.indexOf(card.message)
    setCard({...card,message: options[(index+1)%options.length]})
  }
  return <>
    <a className="skip" href="#editor">Skip to editor</a>
    <header className="nav"><div className="bar wrap">
      <div className="logo"><img src="/stamp.svg" alt=""/>Wishpost</div>
      <nav>
        <button className="help" onClick={() => setModal('help')} aria-label="How it works"><CircleHelp/><span>How it works</span></button>
        <button className="outline" onClick={() => setModal('history')}><BookHeart/>My greetings</button>
      </nav>
    </div></header>
    <main><section className="hero" data-enter=""><div className="wrap workspace">
      <form id="editor" onSubmit={create} aria-busy={creating}>
        <h1>Create a greeting<svg aria-hidden="true" viewBox="0 0 35 36"><path d="M6 16Q8 8 8 4M14 20L25 9M18 28L31 26"/></svg></h1>
        <div className="settings">
        <div className="field">
          <label htmlFor="occasion">Occasion</label>
          <div className="select"><OccasionIcon/><select id="occasion" value={card.occasion} onChange={change('occasion')}>
            {Object.entries(occasions).map(([id,item])=><option key={id} value={id}>{item.label}</option>)}
          </select><ChevronDown/></div>
        </div>
        <div className="field">
          <label htmlFor="language">Card language</label>
          <div className="select language">
            <select id="language" value={card.language || 'en'} onChange={change('language')}>
              <option value="en">English</option>
              <option value="zh" lang="zh-Hans">中文</option>
            </select><ChevronDown/>
          </div>
        </div>
        </div>
        <div className="names">
        <div className="field">
          <label htmlFor="to">Recipient’s name</label>
          <input id="to" type="text" maxLength={limits.to} lang={inputLang} placeholder={zh ? "收件人姓名" : "Who’s it for?"} value={card.to} onChange={change('to')} autoComplete="off"/>
        </div>
        <div className="field">
          <label htmlFor="from">Your name <small>(optional)</small></label>
          <input id="from" type="text" lang={inputLang} placeholder={zh ? "你的名字" : "Who’s it from?"} maxLength={limits.from} value={card.from} onChange={change('from')}/>
        </div>
        </div>
        <fieldset className="field">
          <legend>Theme</legend>
          <button className="quick" type="button" onClick={() => setModal('preview')}>Preview greeting</button>
          <div className="themes">{Object.entries(themes).map(([id,label]) =>
            <button type="button" key={id} aria-pressed={card.theme === id} className={'swatch '+id} onClick={() => setCard({...card,theme:id})}>
              <span className="thumb"><img alt="" src={'/art/'+id+'.webp'}/></span>
              {card.theme === id && <span className="tick"><Check size={12} strokeWidth={3.5}/></span>}
              {label}
            </button>
          )}</div>
        </fieldset>
        <fieldset className="field">
          <legend>Decorations <small>(optional)</small></legend>
          <div className="decoration-options">
            {Object.entries(decorations).map(([key,label]) => {
              const Icon = decorationIcons[key]
              const selected = card.decorations?.includes(key) ?? false
              return <button type="button" key={key} aria-pressed={selected} onClick={()=>toggleDecoration(key)}>
                <Icon aria-hidden="true"/>{label}
                {selected && <span className="tick"><Check/></span>}
              </button>
            })}
          </div>
        </fieldset>
        <div className="field">
          <div className="row"><label htmlFor="message">Message <small>(optional)</small></label>
            <button type="button" onClick={inspire} className="inspire"><WandSparkles size={16}/>Inspire me</button>
          </div>
          <div className="message"><textarea id="message" lang={inputLang} placeholder={zh ? "写下你的祝福…" : "Write something from the heart…"} maxLength={limits.message} value={card.message} onChange={change('message')}/><span>{card.message.length}/{limits.message}</span></div>
        </div>
        <button type="submit" disabled={creating} className="primary btn"><Link2 size={21}/>{creating ? 'Creating link…' : 'Create greeting link'}</button>
      </form>
      <Player value={card} onExpand={() => setModal('preview')} background={!!modal}/>
    </div></section></main>
    {modal === 'preview' && <Modal full title="Full screen preview" close={close}><Player value={card} onClose={close}/></Modal>}
    {modal === 'share' && <Modal title="Your greeting is ready!" close={close}><Share item={shared} stored={stored} rename={path=>remember({...shared,path})}
        retry={()=>create()} creating={creating}/></Modal>}
    {modal === 'help' && <Modal title="How it works" close={close}>
      <ol>
        <li>Choose an occasion, language and theme. Tap any decorations to combine them, or tap again to remove them.</li>
        <li>Add a name, a message, or both. Tap <b>Inspire me</b> to cycle through suggested messages.</li>
        <li>Choose <b>Create greeting link</b> and send it to your friend. The animation starts when they open it.</li>
      </ol>
      <p>Short links save your greeting on the server. You can edit the name in the link before sharing. Later edits make a new link. Your last 30 links stay in this browser under My greetings.</p>
      <button className="primary btn" onClick={close}>Back to editor</button>
    </Modal>}
    {modal === 'history' && <Modal title="My greetings" close={close}>
      {history.length ? <><p>Saved in this browser. Removing a greeting here leaves shared links working.</p>
        <ul className="history">{history.map(item=>{
          const saved = decodeCard(item.hash)
          return <li key={item.hash}>
            <button className="saved" onClick={()=>{ setCard(saved); close() }} title="Edit greeting">
              <img src={'/art/'+saved.theme+'.webp'} alt=""/><span>{occasions[saved.occasion].label}{saved.to && ' · '+saved.to}<small>{themes[saved.theme]} · {new Date(item.date).toLocaleDateString()}{saved.decorations && ' · ' + saved.decorations.map(key=>decorations[key]).join(' + ')}</small></span>
            </button>
            <button aria-label="Share greeting" title="Share greeting" onClick={()=>{setCard(saved); setShared(item); setModal('share')}}><Link2/></button>
            <button aria-label="Remove from history" title="Remove from history" onClick={()=>save(history.filter(h=>h.hash !== item.hash))}><Trash2/></button>
          </li>
        })}</ul></> : <p>Once you create a link, you can find it here in this browser and reuse the greeting.</p>}
      <button className="primary btn" onClick={()=>{setCard(emptyCard); close()}}>Start a new greeting</button>
    </Modal>}
  </>
}

function SharedGreeting() {
  const [state,setState] = useState('loading')
  const [attempt,setAttempt] = useState(0)
  const link = parseShortLink(location.pathname)
  useEffect(()=>{
    if (!link) { setState('missing'); return }
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(), 15000)
    let active = true
    fetchGreeting(link.id, controller.signal)
      .then(card=>{ if(active) setState(card || 'missing') })
      .catch(()=>{ if(active) setState('error') })
      .finally(()=>clearTimeout(timer))
    return ()=>{ active=false; clearTimeout(timer); controller.abort() }
  },[attempt,link?.id])
  if (state === 'loading') return <main className="broken" role="status">Opening your greeting…</main>
  if (state === 'missing') return <main className="broken"><h1>Greeting not found</h1><p>Ask the sender to check the link.</p><a href={base}>Create a greeting</a></main>
  if (state === 'error') return <main className="broken"><h1>Couldn’t load your greeting</h1><button className="outline" onClick={()=>{setState('loading'); setAttempt(n=>n+1)}}>Try again</button></main>
  return <main><Player value={state}/></main>
}

function App(){
  const [hash,setHash] = useState(location.hash)
  useEffect(()=>{
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange',update)
  },[])
  const short = location.pathname.startsWith('/g/')
  const value = decodeCard(hash)
  useEffect(()=>{
    document.title = value || short ? 'A greeting for you • Wishpost' : 'Wishpost • Create an animated greeting'
  },[hash])
  if (short) return <SharedGreeting/>
  if (!hash || hash === '#editor') return <Editor/>
  if (!value) return <main className="broken"><h1>This link looks incomplete</h1><p>Ask the sender for the full greeting link.</p><a href={base}>Create a greeting</a></main>
  return <main><Player key={hash} value={value}/></main>
}

createRoot(document.getElementById('root')).render(<App/>)
