import { useEffect, useRef } from 'react'
import fragment from './landscape.frag?raw'

const vertex = `
  attribute vec2 corner;
  varying vec2 uv;
  void main() {
    uv = corner * vec2(.5, -.5) + .5;
    gl_Position = vec4(corner, 0., 1.);
  }`

function setup(gl, src, peaks) {
  const program = gl.createProgram()
  for (const [type,code] of [[gl.VERTEX_SHADER, vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    console.warn('Landscape shader unavailable',gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program,'corner')
  gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0)
  gl.enableVertexAttribArray(corner)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
  gl.uniform1i(gl.getUniformLocation(program,'peaks'), peaks ? 1 : 0)
  const time = gl.getUniformLocation(program,'t')
  const crop = gl.getUniformLocation(program,'crop')
  return {
    paint(seconds) {
      const {width,height} = gl.canvas
      const ratio = width / height * src.naturalHeight / src.naturalWidth
      gl.viewport(0,0,width,height)
      gl.uniform2f(crop, Math.min(ratio,1), Math.min(1/ratio,1))
      gl.uniform1f(time,seconds)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }
}

export function Landscape({theme, paused, onUnavailable}) {
  const canvas = useRef(null)
  const art = useRef(null)
  const running = useRef(!paused)
  const resume = useRef(null)
  useEffect(() => {
    running.current = !paused
    resume.current?.()
  }, [paused])

  useEffect(() => {
    const image = art.current
    const node = canvas.current
    let seconds=0, last=0, frame, render, visible=true, disposed=false
    function draw(now) {
      if (disposed || !render) return
      if (last && now-last < 30 && running.current && visible) {
        frame=requestAnimationFrame(draw)
        return
      }
      if (running.current) seconds += Math.min(66,now-last)/1000
      last=now
      render.paint(seconds)
      if (running.current && visible) frame=requestAnimationFrame(draw)
    }
    function start() {
      cancelAnimationFrame(frame)
      last=0
      frame=requestAnimationFrame(draw)
    }
    resume.current=start
    const size = new ResizeObserver(()=>{
      const ratio=Math.min(devicePixelRatio, 1.75, 1600/node.clientWidth)
      node.width=Math.round(node.clientWidth*ratio)
      node.height=Math.round(node.clientHeight*ratio)
      start()
    })
    const view = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()})
    function init() {
      if (disposed) return
      const gl=node.getContext('webgl',{alpha:true, antialias:false, depth:false, powerPreference:'low-power'})
      if (!gl) return onUnavailable(true)
      render=setup(gl,image,theme==='peaks')
      if (!render) return onUnavailable(true)
      size.observe(node)
      view.observe(node)
      start()
    }
    function lost(e) { e.preventDefault(); cancelAnimationFrame(frame); render=null; onUnavailable(true) }
    node.addEventListener('webglcontextlost',lost)
    node.addEventListener('webglcontextrestored',init)
    if (image.complete && image.naturalWidth) init()
    else image.addEventListener('load',init)
    return () => {
      disposed=true
      resume.current=null
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      image.removeEventListener('load',init)
      node.removeEventListener('webglcontextlost',lost)
      node.removeEventListener('webglcontextrestored',init)
      render?.dispose()
    }
  }, [theme, onUnavailable])

  return <>
    <img className="art landscape-base" ref={art} src={'/art/'+theme+'.webp'} alt=""/>
    <canvas aria-hidden="true" className="landscape" ref={canvas}/>
  </>
}

export function LandscapeVideo({theme,paused}) {
  const video = useRef(null)
  useEffect(()=>{
    const element=video.current
    if (paused) element.pause()
    else element.play().catch(()=>{}) // Keep the poster if autoplay is blocked.
  }, [paused])
  return <video className="art landscape-video" ref={video} muted playsInline loop
    preload={paused ? 'none' : 'auto'} aria-hidden="true" poster={'/art/'+theme+'.webp'} src={'/art/'+theme+'.mp4'}/>
}
