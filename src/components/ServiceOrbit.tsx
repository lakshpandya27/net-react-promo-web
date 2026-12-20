import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Power, Terminal } from 'lucide-react'
import { Mark } from '../sections/Stacks'
import { services, message, sequence, type Action, type Phase, type Update } from './orbitSession'

// Keep the DOM controls and signals usable without downloading Three.js on small screens.
function useOrbitScene() {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = stage.current!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const wide = matchMedia('(min-width: 821px)')
    let visible = false
    let disposed = false
    let loading = false
    let scene: ReturnType<typeof import('./orbitScene').createOrbit> | undefined
    async function sync() {
      const active = visible && !document.hidden && motion.matches
      root.classList.toggle('orbit-active', active)
      if (scene) {
        scene.setActive(active && wide.matches)
        return
      }
      if (!active || !wide.matches || loading || disposed) return
      loading = true
      try {
        const { createOrbit } = await import('./orbitScene')
        if (!disposed && wide.matches && motion.matches) {
          scene = createOrbit(root)
          sync()
        } else loading = false
      } catch {
        // The CSS rendering remains interactive if WebGL or the lazy chunk is unavailable.
        root.classList.remove('orbit-3d')
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    io.observe(root)
    motion.addEventListener('change', sync)
    wide.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      disposed = true
      io.disconnect()
      motion.removeEventListener('change', sync)
      wide.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      scene?.dispose()
    }
  }, [])
  return stage
}

function Signals({ phases }: { phases: Phase[] }) {
  return <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="orbit-signals" aria-hidden="true">
    {services.map(({mark,color}, index) => {
      const x = index % 2 ? -1 : 1
      const y = index < 2 ? 1 : -1
      return <g key={mark} stroke={color} data-phase={phases[index]}
        transform={`translate(${x<0?1000:0} ${y<0?1000:0}) scale(${x} ${y})`}>
        {['M160 260 C300 260 260 375 410 375', 'M250 128 C250 215 360 185 360 285'].map((path,i) =>
          <g key={path} className={i?'signal-mobile':'signal-wide'}>
            <path d={path} vectorEffect="non-scaling-stroke" opacity=".37" strokeWidth="1.5"/>
            <path d={path} className="signal-pulse" pathLength="100" vectorEffect="non-scaling-stroke"
              strokeWidth="3" strokeLinecap="round" style={{animationDelay: -index*.53+'s'}}/>
          </g>)}
      </g>
    })}
  </svg>
}

export default function ServiceOrbit() {
  const stage = useOrbitScene()
  const [phases, setPhases] = useState<Phase[]>(() => services.map(()=>'Running'))
  const [log, setLog] = useState<Update[]>([])
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(id => window.clearTimeout(id))
  }, [])

  function run(index: number, action: Action) {
    function update(phase: Phase) {
      setPhases(list => list.map((current,i) => i===index ? phase : current))
      setLog(list => [...list.slice(-1), {service:services[index], phase}])
    }
    for (const [delay, phase] of sequence(action)) {
      if (!delay) update(phase)
      else {
        const id = window.setTimeout(() => {
          timers.current.delete(id)
          update(phase)
        },delay)
        timers.current.add(id)
      }
    }
  }
  const count = phases.filter(p => p==='Running').length
  const busy = (i:number) => !['Running','Stopped'].includes(phases[i])
  const last = log.at(-1)
  return <div className="orbit-board">
    <div className="orbit-stage" ref={stage}>
      <div className="orbit-sky" aria-hidden="true"/>
      <div className="orbit-rings" aria-hidden="true"/>
      <Signals phases={phases}/>
      {services.map((s,i) => {
        const stopped = phases[i]==='Stopped'
        const action = stopped?'Start':'Restart'
        return <button type="button" key={s.mark} className="orbit-node" data-phase={phases[i]}
          style={{'--tint':s.color} as CSSProperties} data-mark={s.mark}
          aria-label={action+' '+s.name} title={action+' '+s.name} disabled={busy(i)}
          onClick={()=>run(i,stopped?'start':'restart')}>
          <span className="orbit-glass"><Mark name={s.mark}/></span>
          <span className="orbit-name">{s.name}</span>
        </button>
      })}
      <div className="orbit-terminal">
        <div className="orbit-bar">
          <span className="orbit-dots" aria-hidden="true"><i/><i/><i/></span>
          <span><Terminal size={16}/> NetReact</span>
          <span>Simulation</span>
        </div>
        <div className="orbit-content">
          <div className="orbit-prompt"><span>$</span> netreact start<i aria-hidden="true"/></div>
          <div className="orbit-services" role="group" aria-label="Service controls">
            {services.map((s,i) => {
              const stopped = phases[i]==='Stopped'
              const action = stopped?'Start':'Stop'
              return <div className="orbit-row" key={s.mark} data-phase={phases[i]}>
                <strong>{s.name}</strong><span>:{s.port}</span>
                <span className="orbit-status"><i/>{phases[i]}</span>
                <button type="button" title={action+' '+s.name} aria-label={action+' '+s.name+' service'}
                  disabled={busy(i)} onClick={()=>run(i,stopped?'start':'stop')}><Power size={16}/></button>
              </div>
            })}
          </div>
          <div className="orbit-log">
            {log.length<2 && <div><b>[runner]</b> {log.length?'Session started':'Started 4 services'}</div>}
            {!log.length && <div><b>[api]</b> GET /api/products <em>200 OK</em></div>}
            {log.map((item,i)=><div key={i}><b>[{item.service.mark==='dotnet'?'api':item.service.mark}]</b> {message(item)}</div>)}
          </div>
          <span className="sr-only" role="status">{last && last.service.name+' '+last.phase+'. '}{count} of 4 services running</span>
        </div>
      </div>
    </div>
  </div>
}
