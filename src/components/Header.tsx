import { Link, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { BookOpen, ArrowUpRight, Menu, X, Github, SquareTerminal, House, Layers, Zap, Command, CircleHelp, Users, FileCheck2,
  Star, Workflow, ChartNoAxesColumn, SlidersHorizontal } from 'lucide-react'
import { Brand } from './Brand'
import { ThemeToggle } from './ThemeToggle'
import { useStars } from '../hooks/useProjectMetrics'
import { repository } from '../githubStars'
import type { Theme } from '../hooks/useTheme'

const links = [
  ['top','Overview',House], ['architecture','How it works',Workflow],
  ['features','Features',Layers], ['workflow','Quick start',Zap], ['config','Config generator',SlidersHorizontal], ['commands','Commands',Command],
  ['faq','FAQ',CircleHelp], ['stats','Project stats',ChartNoAxesColumn], ['contributors','Contributors',Users]
] as const
export const github = 'https://github.com/'+repository

type HeaderProps={theme:Theme;onToggleTheme:()=>void}

function StarProject(){
  const {count,date,saved}=useStars()
  const total=count.toLocaleString('en-US')
  const label=`Star us on GitHub · ${total} ${count===1?'star':'stars'}${saved?' (saved '+date+')':''}`
  return <a className="star-project" href={github} target="_blank" rel="noreferrer" aria-label={label} title={label}>
    <Star size={17}/><span>Star us on GitHub</span><strong>{total}</strong><small>GitHub</small>
  </a>
}

export function HeaderActions({theme,onToggleTheme,docs=false}:HeaderProps & {docs?:boolean}){
  return <nav className="mast-tools" aria-label="Site shortcuts">
    <NavLink to="/playground/" className="mast-play" aria-label="Playground"><SquareTerminal size={17}/><span>Playground</span></NavLink>
    {!docs && <Link to="/docs/" className="mast-docs" aria-label="Docs"><BookOpen size={17}/><span>Docs</span></Link>}
    {docs && <StarProject/>}
    <ThemeToggle theme={theme} onToggle={onToggleTheme}/>
    {!docs && <a className="github-link" aria-label="GitHub" href={github} target="_blank" rel="noreferrer">
      <Github size={17} fill="currentColor"/> GitHub <ArrowUpRight size={14}/>
    </a>}
  </nav>
}

export function Header({theme,onToggleTheme}:HeaderProps) {
  const {pathname,hash}=useLocation()
  const landing=pathname==='/'
  const [current, setCurrent] = useState('top')
  const drawer = useRef<HTMLDialogElement>(null)
  const [hidden,setHidden] = useState(false)
  const [open,setOpen] = useState(false)
  useEffect(() => {
    if(!landing) return
    let previous = window.scrollY
    function onScroll(){
      const y = Math.max(0,window.scrollY)
      if (y <= 64) setHidden(false)
      else if (Math.abs(y-previous)<8) return
      else setHidden(y>previous)
      previous=y
    }
    window.addEventListener('scroll',onScroll,{passive:true})
    return ()=>window.removeEventListener('scroll',onScroll)
  }, [landing])
  useEffect(() => {
    if (!landing) return
    const sections = links.map(([id]) => document.getElementById(id))
    function update() {
      const active = sections.filter(el => el && el.getBoundingClientRect().top <= 145).pop()
      setCurrent(active?.id ?? 'top')
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    return () => window.removeEventListener('scroll',update)
  }, [landing])
  const close = () => drawer.current?.close()
  return <header className={hidden && !open ? 'mast mast-hidden' : 'mast'} onFocus={()=>setHidden(false)}>
    <button className="mast-menu" aria-label="Open navigation" aria-controls="navigation" aria-expanded={open}
      onClick={()=>{drawer.current?.showModal();setOpen(true)}}><Menu size={22}/></button>
    <Brand/>
    <HeaderActions theme={theme} onToggleTheme={onToggleTheme}/>
    <dialog ref={drawer} className="drawer" id="navigation" aria-label="Site navigation"
      onClose={()=>setOpen(false)} onClick={e=>{if(e.target===drawer.current)close()}}>
      <div>
        <div className="drawer-head"><button className="mast-menu" aria-label="Close navigation" onClick={close}><X/></button><span onClick={close}><Brand/></span></div>
        <nav onClick={close} aria-label="Main navigation">
          {links.map(([id,label,Icon])=><Link key={id} to={'/#'+id} aria-current={landing && current===id && !(id==='config' && hash==='#validate')?'location':undefined}><Icon/>{label}</Link>)}
          <hr/>
          <Link to="/#validate" aria-current={landing && current==='config' && hash==='#validate'?'location':undefined}><FileCheck2/>YAML validator</Link>
          <NavLink to="/playground/"><SquareTerminal/>Playground</NavLink>
          <Link to="/docs/"><BookOpen/>Documentation</Link>
          <a href={github} target="_blank" rel="noreferrer"><Github/>GitHub <ArrowUpRight/></a>
        </nav>
      </div>
    </dialog>
  </header>
}
