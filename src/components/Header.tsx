import { useState, useEffect, useRef } from 'react'
import { BookOpen, ArrowUpRight, Menu, X, Github, SquareTerminal, House, Layers, Zap, Command, CircleHelp, Users, Columns2 } from 'lucide-react'
import { Brand } from './Brand'
import { ThemeToggle } from './ThemeToggle'
import type { Theme } from '../hooks/useTheme'

const docs = location.pathname.endsWith('/docs.html')
const lab = location.pathname.endsWith('/playground.html')
const landing = !docs && !lab
const links = [
  ['top','Overview',House], ['problem','Why NetReact',Columns2],
  ['features','Features',Layers], ['workflow','Quick start',Zap], ['commands','Commands',Command],
  ['faq','FAQ',CircleHelp], ['contributors','Contributors',Users]
] as const
const github = 'https://github.com/Tanish15-gif/netreact-devrunner'

export function Header({ theme, onToggleTheme }: {theme: Theme; onToggleTheme: () => void}) {
  const [current, setCurrent] = useState('top')
  const drawer = useRef<HTMLDialogElement>(null)
  const [open,setOpen] = useState(false)
  useEffect(() => {
    if (!landing) return
    const sections = links.map(([id]) => document.getElementById(id))
    function update() {
      const active = sections.filter(el => el && el.getBoundingClientRect().top <= 145).pop()
      setCurrent(active?.id ?? 'top')
    }
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
    update()
    window.addEventListener('scroll',update,{passive:true})
    return () => window.removeEventListener('scroll',update)
  }, [])
  const home = landing ? '#' : './#'
  const close = () => drawer.current?.close()
  return <header className="mast">
    <button className="mast-menu" aria-label="Open navigation" aria-controls="navigation" aria-expanded={open}
      onClick={()=>{drawer.current?.showModal();setOpen(true)}}><Menu size={22}/></button>
    <Brand/>
    <div className="mast-tools">
      <a href="./playground.html" aria-current={lab?'page':undefined} className="mast-play"><SquareTerminal size={17}/>Playground</a>
      <a href="./docs.html" aria-current={docs?'page':undefined} className="mast-docs"><BookOpen size={17}/>Docs</a>
      <ThemeToggle theme={theme} onToggle={onToggleTheme}/>
      <a className="github-link" aria-label="GitHub" href={github} target="_blank" rel="noreferrer">
        <Github size={17} fill="currentColor"/> GitHub <ArrowUpRight size={14}/>
      </a>
    </div>
    <dialog ref={drawer} className="drawer" id="navigation" aria-label="Site navigation"
      onClose={()=>setOpen(false)} onClick={e=>{if(e.target===drawer.current)close()}}>
      <div>
        <div className="drawer-head"><button className="mast-menu" aria-label="Close navigation" onClick={close}><X/></button><span onClick={close}><Brand/></span></div>
        <nav onClick={close} aria-label="Main navigation">
          {links.map(([id,label,Icon])=><a key={id} href={home+id} aria-current={landing && current===id?'location':undefined}><Icon/>{label}</a>)}
          <hr/>
          <a href="./playground.html" aria-current={lab?'page':undefined}><SquareTerminal/>Playground</a>
          <a href="./docs.html" aria-current={docs?'page':undefined}><BookOpen/>Documentation</a>
          <a href={github} target="_blank" rel="noreferrer"><Github/>GitHub <ArrowUpRight/></a>
        </nav>
        <ThemeToggle theme={theme} onToggle={onToggleTheme}/>
      </div>
    </dialog>
  </header>
}
