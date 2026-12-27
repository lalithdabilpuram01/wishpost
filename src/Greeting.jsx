import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Landscape, LandscapeVideo } from "./Landscape"
import { Eye, EyeOff, ArrowLeft, Maximize, Pause, Play, RotateCcw, X } from 'lucide-react'
import { Decorations } from './Decorations'
import { clean, occasions } from './cards'
import { chinese, textWidth } from './language'
import '@fontsource/ma-shan-zheng/chinese-simplified-400.css'
import './greeting.css'

const isLandscape = theme => theme === 'peaks' || theme === 'pond'
const petals = ['#ffc1d8','#ff87aa','#ffedf1','#f0679a','#ffbac5']
const palettes = {
  pond: petals, peaks: petals, lantern:['#fff6b9','#ffca49','#ffac50'],
  party: ['#ff397c','#ffba06','#26bdd2','#ff824c','#fff','#ff83bb'],
  bloom: ['#fe849b','#fff8ec','#f2537c','#ffa092'],
  cosmic: ['#fff9de','#ffc86d','#fff'],
  sunset: ['#fff8a0','#fff5d3','#fff'],
  hearts: ['#ff7298','#e7274a','#ff93af','#fff2ee']
}

function Particles({theme, paused}) {
  const canvas = useRef(null)
  const clock = useRef(0)
  useEffect(() => {
    if (paused) return
    const node = canvas.current
    const ctx = node.getContext('2d')
    const colors = palettes[theme]
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2)
      node.width = node.clientWidth * ratio
      node.height = node.clientHeight * ratio
    })
    resize.observe(node)
    let frame, last = 0
    const pieces = Array.from({length: theme === 'cosmic' ? 80 : 46}, (_, i) => ({
      x: Math.random(), y: Math.random(), speed: 0.06 + Math.random() * 0.09,
      size: 3 + Math.random() * 6, phase: i * 2.4, color: colors[i % colors.length]
    }))
    function tick(now) {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(40, now - last) / 1000
      last = now
      const time = clock.current += dt
      const w = node.width, h = node.height
      ctx.clearRect(0,0,w,h)
      for (const p of pieces) {
        const a = p.phase + time * 1.9
        const up = theme === 'hearts' || theme === 'sunset' || theme === 'lantern'
        const star = theme === 'cosmic'
        const travel = time * p.speed * (up ? .5 : 1)
        const y = star ? p.y : ((p.y + travel) % 1) * 1.1 - .05
        const x = isLandscape(theme) ? (p.x + .12 + .08*Math.sin(.72*a) + .24*y)%1 : p.x + (star ? 0 : Math.sin(a * .6) * .05)
        const s = p.size * Math.max(w, h * .8) / 740
        ctx.save()
        ctx.translate(w * x, h * (up ? 1-y : y))
        ctx.fillStyle = p.color
        ctx.globalAlpha = (x > .22 && x < .78 && y > .2 && y < .73) ? .18 : .88
        ctx.beginPath()
        if (theme === 'party') {
          ctx.rotate(a)
          ctx.scale(Math.cos(a * 1.35), 1)
          ctx.rect(-s * .4, -s, s * .8, s * 2)
        } else if (isLandscape(theme)) {
          ctx.globalAlpha = Math.min(1,Math.max(0,(.91-y)*8)) * Math.min(1,.5+s*.06)
          ctx.rotate(p.phase + time * 1.3 + Math.sin(a))
          ctx.scale(s*.86,s*.56*Math.cos(a))
          ctx.moveTo(-1,0)
          ctx.bezierCurveTo(-.62,-1.1,.4,-1.1,1,0)
          ctx.bezierCurveTo(.24,.4,-.2,1.1,-1,0)
        } else if (theme === 'bloom') {
          ctx.rotate(a)
          ctx.ellipse(0,0,s,s*.5,0,0,Math.PI*2)
        } else if (theme === 'hearts') {
          ctx.rotate(Math.sin(a)*.35)
          ctx.scale(s,s)
          ctx.moveTo(0,1)
          ctx.bezierCurveTo(-2,-.6,-.5,-1.4,0,-.55)
          ctx.bezierCurveTo(.5,-1.4,2,-.6,0,1)
        } else {
          ctx.globalAlpha *= .5 + .5 * Math.sin(a)
          const r = s * (star ? .85 : .45)
          ctx.moveTo(-r,0)
          for (let k=0; k<4; k++) {
            ctx.quadraticCurveTo(0,0,0,-r)
            ctx.rotate(Math.PI/2)
          }
        }
        ctx.fill()
        ctx.restore()
      }
      if (theme === 'cosmic') {
        const t = time % 4
        if (t < 1) {
          const x = w * (.82 - t * .7), y = h * (.08 + t * .32)
          const gradient = ctx.createLinearGradient(x,y,x+w*.18,y-h*.082)
          gradient.addColorStop(0,'white')
          gradient.addColorStop(1,'#fff0')
          ctx.globalAlpha = Math.sin(t*Math.PI)
          ctx.strokeStyle = gradient
          ctx.lineWidth = w/460
          ctx.beginPath()
          ctx.moveTo(x,y)
          ctx.lineTo(x+w*.18,y-h*.082)
          ctx.stroke()
          ctx.globalAlpha = 1
        }
      }
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); resize.disconnect() }
  }, [theme, paused])
  return <canvas aria-hidden="true" ref={canvas} />
}

function FitLine({children, className}) {
  const line = useRef(null)
  useLayoutEffect(() => {
    const el = line.current
    function fit() {
      el.style.fontSize = ''
      const base = parseFloat(getComputedStyle(el).fontSize)
      if (el.scrollWidth > el.clientWidth)
        el.style.fontSize = (base * (el.clientWidth - 2) / el.scrollWidth) + 'px'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(el.parentElement)
    document.fonts.addEventListener('loadingdone',fit)
    fit()
    return () => {observer.disconnect(); document.fonts.removeEventListener('loadingdone',fit)}
  }, [children])
  return <span ref={line} className={className}>{children}</span>
}

function NoteButton({zh, onOpen, buttonRef}) {
  return <button ref={buttonRef} type="button" className="read" onClick={onOpen}>
    <svg aria-hidden="true" className="envelope" viewBox="0 0 40 40">
      <path fill="var(--mail-shade)" d="M2 16 18 4q2-1.6 4 0l16 12v17H2Z"/>
      <g className="notepaper">
        <rect x="6" y="10" width="28" height="22" rx="2" fill="#fffdf3"/>
        <path stroke="var(--mail-ink)" strokeWidth="1.8" strokeLinecap="round" opacity=".52" d="M12 15h16m-16 4h11"/>
      </g>
      <path fill="var(--mail-fold)" d="M2 16 20 27 38 16v17q0 3-3 3H5q-3 0-3-3Z"/>
      <path fill="var(--mail-paper)" d="M3 35 18 24q2-1.5 4 0l15 11q-1 1-3 1H6q-2 0-3-1Z"/>
      <circle fill="var(--mail-seal)" cx="20" cy="26" r="4.8"/>
      <path fill="#ffefba" d="m20 22.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z"/>
    </svg>
    <span>{zh ? '阅读祝福' : 'Open your note'}</span>
  </button>
}

function Greeting({value, paused, full, scenery}) {
  const {theme, occasion, to, message, from} = clean(value)
  const [note, setNote] = useState(null)
  const zh = value.language === 'zh'
  const lines = occasions[occasion].lines
  const landscape = isLandscape(theme)
  const [fallback, setFallback] = useState(false)
  const long = textWidth(message) > 75 || message.includes('\n') || (textWidth(message) > 52 && (!!from || textWidth(to) > 16)) || textWidth(to) > 23 || textWidth(from) > 22
  const showNote = note && long
  const noteButton = useRef(null)
  const transferFocus = useRef(false)
  function flipNote(open) {
    transferFocus.current = document.activeElement === noteButton.current
    setNote(open)
  }
  useLayoutEffect(() => {
    if (transferFocus.current) noteButton.current?.focus({preventScroll:true})
    transferFocus.current = false
  }, [showNote])
  useEffect(() => {
    if (scenery || !long || !full || note !== null || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => flipNote(true),4200)
    return () => clearTimeout(timer)
  }, [long,full,paused,note,scenery])
  return <div lang={zh ? 'zh-Hans' : 'en'} className={'scene ' + theme + (paused ? ' paused' : '') + (landscape ? ' scenic' : '') + (scenery ? ' clear' : '')}>
    {landscape ? (
      fallback ? <LandscapeVideo theme={theme} paused={paused}/> :
        <Landscape theme={theme} paused={paused} onUnavailable={setFallback}/>
    ) : <picture>
      {full && <source media="(orientation:portrait)" srcSet={'/art/'+theme+'-tall.webp'}/>}
      <img className="art" src={'/art/'+theme+'.webp'} alt="" draggable="false"/>
    </picture>}
    {!fallback && <Particles theme={theme} paused={paused} />}
    {!scenery && (showNote ? <div className="note">
      <button ref={noteButton} className="back" onClick={() => flipNote(false)}><ArrowLeft size={16}/> {zh ? '返回贺卡' : 'Back to card'}</button>
      <div className="letter" tabIndex={0}>
        {to && <strong dir="auto">{to}{message && (zh ? '，' : ',')}</strong>}
        {message && <p dir="auto">{message}</p>}
        {from && <div className="sign" dir="auto">{zh ? '——' : '— '}{from}</div>}
      </div>
    </div> :
    <div className={'words' + (to || from || message ? ' personal' : '') + (long || message || (to && from) ? ' compact' : '')}>
      <div className="heading" role="heading" aria-level={full ? 1 : 2}>
        {zh ? <>
          {to && <FitLine className="first">{to}</FitLine>}
          <FitLine className="last">{chinese[occasion].title}</FitLine>
        </> : <>
          {lines.length > 1 && <FitLine className="first">{lines[0]}</FitLine>}
          <FitLine className="last">{lines.at(-1) + (to ? ',' : '!')}</FitLine>
        </>}
      </div>
      {!zh && to && <FitLine className="recipient">{to + '!'}</FitLine>}
      <Decorations selected={value.decorations}/>
      {long ? <NoteButton zh={zh} onOpen={() => flipNote(true)} buttonRef={noteButton}/> :
        <>
          {message && <p dir="auto" className="wish">{message}</p>}
          {from && <FitLine className="signature">{(zh ? '——' : '— ') + from}</FitLine>}
        </>}
    </div>)}
  </div>
}

export function Player({value, onExpand, onClose, background=false}) {
  const [paused, setPaused] = useState(false)
  const [bareTheme, setBareTheme] = useState(null)
  const scenery = bareTheme === value.theme
  useEffect(()=>setBareTheme(null),[value.theme])
  const [replay, setReplay] = useState(0)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    function update() { setReduced(media.matches) }
    media.addEventListener('change',update)
    return () => media.removeEventListener('change',update)
  }, [])
  const full = !onExpand
  const zh = value.language === 'zh'
  const playLabel = paused ? (zh ? '播放动画' : 'Play animation') : (zh ? '暂停动画' : 'Pause animation')
  const sceneryLabel = scenery ? (zh ? '显示祝福' : 'Show greeting') : (zh ? '欣赏风景' : 'View scenery')
  function restart() { setBareTheme(null); setPaused(false); setReplay(r => r+1) }
  return <section aria-label={full ? (zh ? '动态贺卡' : 'Animated greeting') : 'Greeting preview'} className={full ? 'viewer' : 'preview'}>
    <Greeting scenery={scenery} value={value} full={full} paused={paused || reduced || background} key={value.occasion + value.theme + value.language + replay}/>
    <div className="toolbar">
      {!full && <span className="live"><i className={paused || reduced ? 'still' : ''}/>{paused ? 'Paused' : reduced ? 'Preview' : 'Live preview'}</span>}
      {isLandscape(value.theme) && <button className="control" title={sceneryLabel} aria-label={sceneryLabel} onClick={()=>setBareTheme(scenery ? null : value.theme)}>{scenery ? <EyeOff/> : <Eye/>}</button>}
      {!reduced && <button className="control" title={playLabel} aria-label={playLabel} onClick={() => setPaused(!paused)}>{paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}</button>}
      <button className="control" title={zh ? '重播' : 'Replay'} aria-label={zh ? '重播' : 'Replay'} onClick={restart}><RotateCcw/></button>
      {!full && <><span className="divider"/><button className="expand" onClick={onExpand}><Maximize/>Full screen</button></>}
      {onClose && <button className="control" aria-label="Close preview" onClick={onClose}><X/></button>}
    </div>
  </section>
}
