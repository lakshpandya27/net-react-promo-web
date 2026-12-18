import { useEffect, useRef } from 'react'

// Two bundles of light represent the API and frontend converging on a single CLI.
// Paint once per size, with a seeded scatter so resizing doesn't reshuffle the stars.
function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const {clientWidth: w, clientHeight: h} = canvas
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = w*ratio
  canvas.height = h*ratio
  ctx.scale(ratio,ratio)
  let seed = 5083
  function rand() {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i=0;i<w*.42;i++) {
    const x = rand()*w, y = rand()*h, r = rand()**3 * 1.2 + .25
    ctx.fillStyle = x < w/2 ? '#89bcff' : '#d3a7ff'
    ctx.globalAlpha = rand()*.7+.13
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
    if (r>1.36) {
      ctx.fillRect(x-4,y-.3,8,.6)
      ctx.fillRect(x-.3,y-4,.6,8)
    }
  }

  for (const right of [false,true]) {
    ctx.save()
    if (right) {ctx.translate(w,0);ctx.scale(-1,1)}
    ctx.scale(w/1440,h/800)
    ctx.globalCompositeOperation = 'lighter'
    const hues = right ? ['#ff59de','#ae4aff','#703bff'] : ['#1acedf','#2162ff','#6651ff']
    for (let k=0;k<3;k++) {
      // A cubic fan, with two crossing layers and a faint outer veil.
      const path = (t:number) => {
        const lift = right ? -54 : 20
        const y = 355 + lift + t*200 - k*76
        const wave = new Path2D()
        wave.moveTo(-50,y)
        const join = 546 + k*13 + t*73
        const tangent = 70 - k*16 + t*40
        wave.bezierCurveTo(115,y-97+t*40,246,join-tangent,390,join)
        wave.bezierCurveTo(534,join+tangent,650,631-t*25+k*7,858,601-t*12+k*6)
        return wave
      }
      const g = ctx.createLinearGradient(0,0,858,0)
      g.addColorStop(0,hues[k]);g.addColorStop(.45,hues[1]);g.addColorStop(.7,hues[2]);g.addColorStop(1,hues[2]+'00')
      ctx.strokeStyle = g
      for (let i=0;i<88;i++) {
        const t=i/87
        ctx.globalAlpha = (.12+.62*(1-t)**4)*[.95,.62,.25][k]
        ctx.lineWidth = i===0 ? 1.6 : .65
        ctx.stroke(path(t))
      }
      for (const width of [6,16,40,90]) {
        ctx.globalAlpha = .09/(k+1)
        ctx.lineWidth = width
        ctx.stroke(path(.01))
      }
    }
    ctx.restore()
  }
}

export function Waves() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el=ref.current!
    const observer = new ResizeObserver(() => draw(el))
    observer.observe(el)
    return () => observer.disconnect()
  },[])
  return <canvas ref={ref} className="waves" aria-hidden="true" />
}
