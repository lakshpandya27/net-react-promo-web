import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Check, Copy, FlaskConical, Search, SquareTerminal, X } from 'lucide-react'
import { useDocSearch } from '../docs'
import { docsPath } from '../routes'
import { searchTopics } from '../docSearch'
import { scenarios } from '../playground'
import { examples, hints } from '../sections/Commands'

type Entry = { title:string; detail:string; to?:string; kind:'Docs'|'Page'|'Copy'|'Simulate' }
const pages:Entry[]=[
  ['Playground','Run NetReact in a simulated terminal','/playground/'],
  ['Service orbit','Restart a simulated service in the 3D preview','/#orbit'],
  ['Workflow diagram','Follow the API and frontend through NetReact','/docs/internals/#architecture'],
  ['Config generator','Download a devrunner.yaml for your project','/#config'],
  ['YAML validator','Check devrunner.yaml for configuration errors','/#validate'],
  ['API crash walkthrough','Compare separate terminals with a NetReact session','/why/'],
  ['Overview','NetReact DevRunner home','/'],
  ['Features','Services, logs and hot reload','/#features'],
  ['Quick start','Install and launch the tool','/#workflow'],
  ['Commands','CLI and session examples','/#commands'],
  ['FAQ','Common questions','/#faq'],
  ['Project stats','Downloads, stars and releases','/#stats'],
  ['Contributors','People behind NetReact','/#contributors']
].map(([title,detail,to])=>({title,detail,to,kind:'Page'}))
const labs:Entry[]=Object.entries(scenarios).map(([id,title])=>({
  kind:'Simulate',title,detail:'Practice recovery in the Playground',to:'/playground/?scenario='+id
}))
const commands:Entry[]=examples.flatMap(example=>example.code.split('\n')
  .filter(line=>line && !line.startsWith('#'))
  .map((title,i):Entry=>({kind:'Copy',title,detail:hints[example.id][i]+' · '+(example.id==='session'?'NetReact tab':'Terminal')})))
  .filter((row,i,all)=>all.findIndex(x=>x.title===row.title)===i)
const entries=[...pages,...labs,...commands]
const index=entries.map(({title,kind,detail},i)=>({id:String(i),title,lines:[kind,detail]}))
const icons={Docs:BookOpen,Page:ArrowUpRight,Copy:SquareTerminal,Simulate:FlaskConical}

export function CommandPalette(){
  const ref=useRef<HTMLDialogElement>(null)
  const [query,setQuery]=useState('')
  const [active,setActive]=useState(0)
  const [notice,setNotice]=useState('')
  const navigate=useNavigate()
  const {key}=useLocation()
  const {results,content,indexing}=useDocSearch(query)
  const matches:Entry[]=query.trim()?[
    ...searchTopics(index,query).map(row=>({...entries[Number(row.id)],score:row.score})),
    ...results.map(({id,title,snippet,score,anchor})=>({
      title,detail:snippet,score,kind:'Docs' as const,to:docsPath(id)+(anchor?'#'+anchor:'')
    }))
  ].sort((a,b)=>b.score-a.score):[pages[0],labs[0],pages[1],pages[2],commands[0],
    {kind:'Docs',title:'Errors & fixes',detail:'Match log messages to recovery steps',to:docsPath('errors')},
    {kind:'Docs',title:'Troubleshooting',detail:'Paths, ports and startup problems',to:docsPath('troubleshooting')}]
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase()!=='k') return
      e.preventDefault()
      if(ref.current?.open) ref.current.close()
      else if(!document.querySelector('dialog[open]')) ref.current?.showModal()
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])
  useEffect(()=>{ref.current?.close()},[key])
  useEffect(()=>{
    if(ref.current?.open) document.getElementById('match-'+active)?.scrollIntoView({block:'nearest',behavior:'instant'})
  },[active,query])
  function reset(value:string){
    setQuery(value)
    setActive(0)
    setNotice('')
  }
  async function choose(row:Entry){
    if(row.to){
      ref.current?.close()
      navigate(row.to)
    }else{
      try{
        await navigator.clipboard.writeText(row.title)
        setNotice('Copied '+row.title)
      }catch{
        setNotice('Copy manually from the search field')
        setQuery(row.title)
        requestAnimationFrame(()=>ref.current?.querySelector('input')?.select())
      }
    }
  }
  const copied = notice.startsWith('Copied ')
  return <dialog id="site-search" ref={ref} aria-label="Site search" onClose={()=>reset('')}
    onClick={e=>{if(e.target===ref.current) ref.current.close()}}>
    {content}
    <div className="palette-box">
      <div className="palette-input">
        <Search size={20}/>
        <input role="combobox" aria-expanded="true" aria-label="Search pages, commands and docs" aria-controls="site-results"
          aria-activedescendant={matches.length?'match-'+active:undefined} autoComplete="off" spellCheck={false}
          placeholder="Search pages, commands and docs…" value={query} onChange={e=>reset(e.target.value)}
          onKeyDown={e=>{
            if(!matches.length || e.nativeEvent.isComposing) return
            if(e.key==='ArrowDown'||e.key==='ArrowUp'){
              e.preventDefault()
              setActive((active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length)
            }
            if(e.key==='Enter' && matches[active]){e.preventDefault();void choose(matches[active])}
          }}/>
        <button aria-label="Close search" onClick={()=>ref.current?.close()}><X size={18}/></button>
      </div>
      <div className="palette-label">{query.trim()?'Results':'Quick actions'}</div>
      <div role="listbox" id="site-results" aria-label="Search results">
        {matches.map((row,i)=>{
          const Icon=icons[row.kind]
          return <button role="option" type="button" tabIndex={-1} key={row.to??row.title} id={'match-'+i}
            aria-selected={active===i} onPointerMove={()=>setActive(i)} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(row)}>
            <Icon size={18}/>
            <span><strong className={row.to?'':'mono'}>{row.title}</strong><small>{row.detail}</small></span>
            <span className="palette-action">{!row.to && (notice==='Copied '+row.title?<Check size={14}/>:<Copy size={14}/>)}{row.kind}</span>
          </button>
        })}
      </div>
      {!matches.length && <p className="palette-empty">{indexing?'Searching…':'No matches. Try “restart”, “port” or “install”.'}</p>}
      <div className="palette-status">
        <span role="status" className={copied || !notice ? 'sr-only' : undefined}>{notice}</span>
        {(!notice || copied) && <><span>↑ ↓ &nbsp; Navigate</span><span>Enter &nbsp; {matches[active]?.kind==='Copy'?'Copy':'Open'}</span><span>Esc &nbsp; Close</span></>}
      </div>
    </div>
  </dialog>
}
