import { useRef, useState, type PointerEvent } from 'react'
import { useInView } from 'framer-motion'
import { Link, useHref } from 'react-router-dom'
import { ArrowRight, Logs, SlidersHorizontal } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { frontendDemos, frontendStackNames } from '../data/content'
import type { StackControl } from '../types'
import { Mark } from './Stacks'
import '../diagram.css'

const routes = {
  api: ['M0 100 H130 C300 100 255 186 417 186 H500', 'M100 0 V60 C100 141 185 95 185 191 V200'],
  app: ['M0 300 H130 C300 300 255 214 417 214 H500', 'M300 0 V60 C300 141 215 95 215 191 V200'],
  logs: ['M500 186 H583 C745 186 700 100 870 100 H1000', 'M185 200 V209 C185 305 100 259 100 340 V400'],
  controls: ['M1000 300 H870 C700 300 745 214 583 214 H500', 'M300 400 V340 C300 259 215 305 215 209 V200'],
}

type Branch = keyof typeof routes
type Node = Branch | 'runner'

function Connections({ active, vertical = false }: { active:Node; vertical?: boolean }) {
  return <svg aria-hidden="true" className={vertical ? 'flow-vertical' : 'flow-horizontal'}
    viewBox={vertical ? '0 0 400 400' : '0 0 1000 400'} preserveAspectRatio="none">
    {Object.entries(routes).map(([id, path]) => (
      <g key={id} className={'flow-' + id} data-highlight={active==='runner' ? undefined : active===id}
        stroke="currentColor" fill="none" strokeLinecap="round">
        <path d={path[vertical ? 1 : 0]} strokeWidth="2" opacity=".45"/>
        <path className="flow-packet" d={path[vertical ? 1 : 0]} pathLength="100" strokeWidth="6" strokeDasharray="7 43"/>
      </g>
    ))}
  </svg>
}

export function WorkflowDiagram({ stackName, setStackName }: StackControl) {
  const [selected, select] = useState<Node>('runner')
  const [hovered,hover] = useState<Node>()
  const [focused,focus] = useState<Node>()
  const active=hovered??focused??selected
  const board=useRef<HTMLDivElement>(null)
  const visible=useInView(board)
  const frontend = frontendDemos[stackName]
  const frontends = {
    React: <>Vite serves the React app at <code>{frontend.url}</code>. The React tab shows reloads and compile errors.</>,
    Angular: <>Angular CLI serves the app at <code>{frontend.url}</code>. Follow rebuilds in the Angular tab.</>,
    Expo: <>Metro bundles the mobile app. The Expo tab shows a development URL such as <code>{frontend.url}</code> for Expo Go.</>,
  }
  const names = { api:'ASP.NET Core', app:stackName, logs:'Live logs', controls:'Service controls', runner:'NetReact' }
  const details = {
    runner: <>NetReact reads <code>devrunner.yaml</code> and launches each service in its own working directory.</>,
    api: <>The Store API starts on <code>http://localhost:5083</code>. Switch to the .NET tab to follow requests and exceptions.</>,
    app: frontends[stackName],
    logs: <>Switch tabs with the arrow keys. Press <code>/</code> to filter the active log by a message or request path.</>,
    controls: <>Run <code>restart backend</code> in the NetReact tab. The API restarts while your {stackName} development server stays up.</>,
  }
  const commands = { api:'dotnet run', app:frontend.logs[0].replace(/^> /,''), logs:'← →  Switch tabs', controls:'restart backend' }
  const sample = {
    runner:'$ netreact start',
    api:'[backend] Now listening on: http://localhost:5083',
    app:'[frontend] '+frontend.logs[2],
    logs:'[backend] GET /api/products 200 OK',
    controls:'> restart backend',
  }
  function selection(id:Node) {
    return {
      'aria-pressed':selected===id, 'aria-controls':'flow-explanation',
      onPointerEnter:(event:PointerEvent)=>{if(event.pointerType!=='touch')hover(id)},
      onPointerLeave:()=>hover(undefined),
      onFocus:()=>focus(id), onBlur:()=>focus(undefined),
      onClick:()=>select(id)
    }
  }
  function node(id:Branch) {
    return <button type="button" className={'flow-node flow-' + id} {...selection(id)}>
      <span className="flow-symbol" aria-hidden="true">
        {id==='api' ? <Mark name="dotnet"/> : id==='app' ? <Mark name={stackName.toLowerCase()}/> :
          id==='logs' ? <Logs/> : <SlidersHorizontal/>}
      </span>
      <span>{names[id]}<code>{commands[id]}</code></span>
    </button>
  }
  return <section id="architecture" className="section page-width flow-section" aria-labelledby="architecture-title">
    <div className="section-intro">
      <SectionHeading id="architecture-title" eyebrow="How it works" title={<>Two services. <span>One session.</span></>}/>
      <div className="flow-picker" role="group" aria-label="Choose a frontend">
        {frontendStackNames.map(name=><button key={name} type="button" className={name.toLowerCase()}
          aria-pressed={stackName===name} onClick={()=>{setStackName(name);select('app')}}>
          <Mark name={name.toLowerCase()}/>{name}
        </button>)}
      </div>
    </div>
    <div className="flow-board" ref={board} data-stack={stackName} data-visible={visible}>
      <div className="flow-map" role="group" aria-label="Select a part of the development session to inspect it">
        <Connections active={active}/><Connections active={active} vertical/>
        {node('api')}
        {node('app')}
        <button type="button" className="flow-node flow-runner" {...selection('runner')}>
          <img src={useHref('/favicon.svg')} width="40" height="38" alt=""/>
          <span>NetReact<code>netreact start</code></span>
        </button>
        {node('logs')}
        {node('controls')}
      </div>
      <div className="flow-caption">
        <div id="flow-explanation" aria-live="polite" aria-atomic="true">
          <strong>{names[selected]}</strong>
          <samp>{sample[selected]}</samp>
          <p>{details[selected]}</p>
        </div>
        <div className="flow-links">
          <Link className="text-link" to="/docs/internals/">Under the hood <ArrowRight size={16}/></Link>
          <Link className="text-link" to={'/playground/?stack='+stackName.toLowerCase()}>Try {stackName} in the playground <ArrowRight size={16}/></Link>
        </div>
      </div>
    </div>
  </section>
}
