import { Heart } from 'lucide-react'

function BirthdayCake() {
  return <svg className="birthday-cake" viewBox="0 0 100 100">
    <ellipse cx="50" cy="85" rx="48" ry="10" fill="#cc7192"/>
    <ellipse cx="50" cy="82" rx="48" ry="10" fill="#fff3da"/>
    <path fill="#e95577" d="M10 44h80v34c0 12-80 12-80 0Z"/>
    <path fill="#ffadad" d="M10 44h80v26c-14 11-66 11-80 0Z"/>
    <path fill="#fff2d8" d="M10 61c14 11 66 11 80 0v6c-14 11-66 11-80 0Z"/>
    <path fill="#fff6ec" d="M8 43v12a5 5 0 0 0 10 0v-2q0-6 6-2v8a6 6 0 0 0 12 0v-3q3-6 7 0v1a6 6 0 0 0 12 0v-2q3-6 7-1v6a6 6 0 0 0 12 0v-7q3-6 7-1a5.5 5.5 0 0 0 11 0v-9Z"/>
    <ellipse cx="50" cy="43" rx="42" ry="11" fill="#ffdbcd" stroke="#fff6ec" strokeWidth="3"/>
    {['#3aabb8','#eb396d','#3aabb8'].map((color,i) =>
      <g key={color+i} transform={'translate('+(30+i*20)+' '+(i===1?0:5)+')'}>
        <rect x="-4" y="19" width="8" height="23" rx="2" fill={color}/>
        <path d="M-4 28l8-5m-8 13 8-5" stroke="#fff9df" strokeWidth="3"/>
        <g className="candlelight" style={{animationDelay:-i*.24+'s'}}>
          <path fill="#ff971c" d="M0 19C-10 16-3 7 1 1 2 9 13 16 0 19Z"/>
          <path fill="#fff5a4" d="M0 19Q-5 17 0 10 6 17 0 19Z"/>
        </g>
      </g>)}
  </svg>
}

function Blossom({x,y,color,size}) {
  return <g transform={'translate('+x+' '+y+') scale('+size+')'}>
    {[0,60,120,180,240,300].map(angle=>
      <ellipse key={angle} cy="-10" rx="7" ry="11" transform={'rotate('+angle+')'} fill={color}/>)}
    <circle r="7" fill="#e77919"/>
    <circle cy="-1" r="5.7" fill="#ffda45"/>
  </g>
}

function Flowers() {
  return <svg className="flowers" viewBox="0 0 100 100">
    <path d="M26 38 58 95M76 35 42 95M50 24V95" stroke="#338565" fill="none" strokeWidth="5" strokeLinecap="round"/>
    <path fill="#319f6c" d="M47 76Q8 71 5 48 32 48 47 76M53 75Q89 73 97 45 67 47 53 75M53 41Q53 12 79 6 79 32 53 41"/>
    <path fill="#80c757" d="M42 46Q18 42 14 9 41 14 42 46M58 68Q54 39 84 44 78 64 58 68"/>
    <Blossom x={74} y={34} color="#fff7ea" size={1}/>
    <Blossom x={49} y={23} color="#ff80a4" size={1.05}/>
    <Blossom x={23} y={40} color="#ffb62b" size={.91}/>
    <Blossom x={49} y={48} color="#ed3266" size={1.1}/>
    <path fill="#e53560" d="M48 75 35 96l-3-8-8 1 21-18M52 75l13 21 3-8 8 1-21-18"/>
    <path fill="#ff6f89" d="M50 73Q23 50 28 74 32 86 50 73 68 86 72 74 77 50 50 73"/>
    <circle cx="50" cy="73" r="6" fill="#f5375a"/>
  </svg>
}

export function Decorations({selected}) {
  if (!selected?.length) return null
  return <div className="flourish" aria-hidden="true">
    {selected.includes('heart') && <Heart className="beating-heart" fill="currentColor" strokeWidth={1}/>}
    {selected.includes('cake') && <BirthdayCake/>}
    {selected.includes('flowers') && <Flowers/>}
  </div>
}
