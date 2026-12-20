import { useRef } from 'react'
import { ArrowUpRight, Keyboard, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { features } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'

export const shortcuts = [
  ['←  →', 'Switch between service logs and the NetReact tab.'],
  ['Ctrl + U', 'Show services, diagnostics, and listening addresses.'],
  ['/', 'Search the current log. Press Esc to clear the filter.'],
  ['End', 'Return to live output after scrolling.'],
  ['Ctrl + D', 'Stop or start the selected service.'],
  ['Ctrl + B', 'Build the selected service, or all buildable services from the NetReact tab.'],
  ['Ctrl + R', 'Restart the watcher on a .NET Watch tab, or all services on other tabs.'],
  ['Ctrl + C', 'Stop all services and exit NetReact.'],
  ['?', 'Show shortcuts for the current tab.'],
]
export function Features() {
  const guide = useRef<HTMLDialogElement>(null)
  return <section className="section page-width" id="features" aria-labelledby="features-title">
    <div className="section-intro">
      <SectionHeading id="features-title" eyebrow="Features" title={<>Stay in the <span>terminal.</span></>} />
      <button className="text-link shortcut-guide" aria-haspopup="dialog" onClick={()=>guide.current?.showModal()}>
        <Keyboard size={18}/> Keyboard shortcuts
      </button>
    </div>
    <dialog className="key-guide" ref={guide} aria-label="CLI keyboard shortcuts">
      <div className="flex items-center justify-between"><h3>CLI keyboard shortcuts</h3>
        <button aria-label="Close guide" onClick={()=>guide.current?.close()}><X/></button>
      </div>
      <dl>{shortcuts.map(([key,action])=><div key={key}>
        <dt><kbd>{key}</kbd></dt><dd>{action}</dd>
      </div>)}</dl>
    </dialog>
    <div className="features-grid grid md:grid-cols-2 lg:grid-cols-3">
      {features.map(({icon:Icon,title,description,shortcut,docs})=><article key={title}
        onPointerMove={({currentTarget:tile,clientX,clientY,pointerType})=>{
          if(pointerType==='touch') return
          const rect=tile.getBoundingClientRect()
          tile.style.setProperty('--spot-x',clientX-rect.left+'px')
          tile.style.setProperty('--spot-y',clientY-rect.top+'px')
        }}>
        <div className="flex items-center justify-between">
          <span className="feature-icon"><Icon size={22} aria-hidden="true"/></span>
          <kbd>{shortcut}</kbd>
        </div>
        <h3><Link to={docs}>{title}<ArrowUpRight size={17} aria-hidden="true"/></Link></h3>
        <p>{description}</p>
      </article>)}
    </div>
  </section>
}
