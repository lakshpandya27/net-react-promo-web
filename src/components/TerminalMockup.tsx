import { useHref } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ChevronDown, ChevronRight, Code2, Download, FileCode2, FileJson, Folder, FolderOpen, FolderTree, Maximize2, Minimize2, RotateCcw, Settings2, Terminal, X } from 'lucide-react'
import { releases } from '../data/releases'
import { frontendDemos, frontendStackNames } from '../data/content'
import { config, createWorkspace, endpoint, examples, submitCommand, advanceStartup, projectName } from '../playground'
import type { Service, Workspace } from '../playground'
import type { StackControl, FrontendStackName } from '../types'
import { Mark } from '../sections/Stacks'
import { CopyButton } from './CopyButton'

const fresh=(name:FrontendStackName)=>createWorkspace(name,frontendDemos[name])
const label=(id:Service,w:Workspace)=>id==='backend'?'.NET':w.name

function Explorer({w,file,open}:{w:Workspace;file:string;open:(path:string)=>void}){
  const [closed,setClosed]=useState<string[]>([])
  function item(path:string,name:string){
    const Icon=path.endsWith('.yaml')?Settings2:path.endsWith('json')?FileJson:FileCode2
    return <button key={path} className="file-entry" aria-pressed={file===path} onClick={()=>open(path)}>
      <Icon size={16}/>{name}
    </button>
  }
  const paths=Object.keys(w.files)
  return <div className="file-list">
    <div className="file-heading"><FolderTree size={16}/> Project files</div>
    {w.files[config] && <div className="yaml-entry">{item(config,config)}</div>}
    {['src/Store.Api','src/Orders.Api',w.name==='Expo'?'mobile':'web','configs'].map(folder=>{
      const isOpen=!closed.includes(folder)
      const Toggle=isOpen?ChevronDown:ChevronRight
      const Dir=isOpen?FolderOpen:Folder
      return <div className="file-folder" key={folder}>
        <button className={w.api.startsWith(folder+'/')?'selected-api':''} aria-expanded={isOpen} onClick={()=>setClosed(isOpen?[...closed,folder]:closed.filter(f=>f!==folder))}>
          <Toggle size={14}/><Dir size={17}/>{folder}
        </button>
        {isOpen && paths.filter(p=>p.startsWith(folder+'/')).map(p=>item(p,p.slice(folder.length+1)))}
      </div>
    })}
  </div>
}

type Samples = Record<FrontendStackName,Workspace>

// Each sample owns its timer, even when another frontend is selected.
function useStartup(w:Workspace,setStates:React.Dispatch<React.SetStateAction<Samples>>){
  useEffect(()=>{
    if(!w.startup) return
    const timer=window.setTimeout(()=>{
      setStates(current=>current[w.name]===w ? {...current,[w.name]:advanceStartup(w)} : current)
    },w.startup==='building'?1600:850)
    return ()=>window.clearTimeout(timer)
  },[w,setStates])
}

export function Playground({stackName,setStackName}:StackControl){
  const icon=useHref('/favicon.svg')
  const [states,setStates]=useState(()=>({React:fresh('React'),Angular:fresh('Angular'),Expo:fresh('Expo')}))
  useStartup(states.React,setStates)
  useStartup(states.Angular,setStates)
  useStartup(states.Expo,setStates)
  const [input,setInput]=useState('')
  const [index,setIndex]=useState(0)
  const [file,setFile]=useState('')
  const [tab,setTab]=useState<Service|null>(null)
  const [showFiles,setShowFiles]=useState(false)
  const [expanded,setExpanded]=useState(false)
  const expandButton=useRef<HTMLButtonElement>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const prompt=useRef<HTMLInputElement>(null)
  const transcript=useRef<HTMLDivElement>(null)
  const w=states[stackName]
  const active=w.targets.length>0 && !w.plain && !w.startup
  const choices=examples(w)
  const choosing=w.candidates.length>0
  const [highlight,setHighlight]=useState(0)
  const focus=()=>prompt.current?.focus({preventScroll:true})
  const view=w.files[file]?file:''
  const log=active && tab && w.targets.includes(tab)?tab:null
  function consoleView(id:Service|null=null){
    setTab(id);setFile('');setShowFiles(false)
    requestAnimationFrame(focus)
  }
  function replace(next:Workspace){
    setStates(current=>({...current,[stackName]:next}))
    setInput('');setIndex(0);setHighlight(0);consoleView()
  }
  function submit(command:string){replace(submitCommand(w,command))}
  useEffect(()=>{
    setInput('');setIndex(0);setHighlight(0);setFile('');setTab(null);setShowFiles(false)
  },[stackName])
  useEffect(()=>{
    const el=transcript.current
    if(el) el.scrollTop=el.scrollHeight
  },[w,log,view,expanded])
  function keydown(e:React.KeyboardEvent<HTMLInputElement>){
    const key=e.key.toLowerCase()
    if(choosing){
      if(key==='escape'){
        e.preventDefault();e.stopPropagation();submit('cancel');return
      }
      if(key==='arrowup'||key==='arrowdown'){
        e.preventDefault();setInput('')
        setHighlight(i=>(i+(key==='arrowdown'?1:-1)+choices.length)%choices.length)
        return
      }
    }
    if(e.ctrlKey){
      if(key==='c' && !window.getSelection()?.toString() && e.currentTarget.selectionStart===e.currentTarget.selectionEnd){
        e.preventDefault();submit('ctrl+c')
      }else if(active && !w.pending.length && ['b','d','u','r'].includes(key)){
        e.preventDefault()
        if(key==='b')submit('build '+(log||'all'))
        if(key==='r')submit('restart all')
        if(key==='u')consoleView()
        if(key==='d' && log)submit((w.running[log]?'stop ':'start ')+log)
      }
      return
    }
    if(w.startup) return
    if(active && !input && !w.pending.length && (key==='arrowleft'||key==='arrowright')){
      e.preventDefault()
      const tabs=[null,...w.targets]
      consoleView(tabs[(tabs.indexOf(log)+(key==='arrowleft'?-1:1)+tabs.length)%tabs.length])
    } else if(key==='arrowup'||key==='arrowdown'){
      e.preventDefault()
      const next=Math.max(0,Math.min(w.history.length,index+(key==='arrowup'?1:-1)))
      setIndex(next);setInput(w.history[w.history.length-next]||'')
    } else if(key==='tab' && input && !e.shiftKey){
      const match=choices.find(c=>c.startsWith(input.toLowerCase()))
      if(match && match!==input){e.preventDefault();setInput(match)}
    }
  }
  function fullscreen(){
    if(expanded) modal.current?.close()
    else {modal.current?.showModal();setExpanded(true)}
  }
  const panel=<div className="lab">
    <div className="lab-title">
      <div><h1 id="demo-title">Playground</h1><p>Choose a frontend, then run <code>netreact init</code> to select an API.</p></div>
      <div className="lab-options">
        <div className="lab-stacks" role="group" aria-label="Sample frontend">
          {frontendStackNames.map(name=><button key={name} aria-pressed={stackName===name} onClick={()=>setStackName(name)}>
            <Mark name={name.toLowerCase()}/>{name}
          </button>)}
        </div>
        <button className="lab-icon" title="Reset sample" aria-label="Reset sample" onClick={()=>replace(fresh(stackName))}><RotateCcw/></button>
        <button ref={expandButton} className="lab-icon" aria-label={expanded?'Exit fullscreen':'Full screen playground'} title={expanded?'Exit fullscreen':'Full screen playground'} onClick={fullscreen}>{expanded?<Minimize2/>:<Maximize2/>}</button>
      </div>
    </div>
    <div className="workbench">
      <aside className={showFiles?'files-visible':''}>
        <Explorer key={stackName} w={w} file={view} open={path=>{setFile(path);setShowFiles(false)}}/>
        <div className="lab-services">
          <h3>Services</h3>
          {(['backend','frontend'] as const).map(id=><div key={id} className={w.running[id]?'live':w.startup && w.targets.includes(id)?'warming':''}>
            <strong>{id==='backend' && w.api ? projectName(w.api) : label(id,w)}</strong><span>{w.running[id]?'Running':!w.targets.includes(id)?'Idle':w.startup==='building'?(id==='backend'?'Building':'Waiting'):w.startup?'Starting':'Stopped'}</span>
            {w.running[id] && <code>{endpoint(w,id)}</code>}
          </div>)}
        </div>
      </aside>
      <div className="lab-main">
        <div className="lab-tabs">
          <button className="lab-files" aria-expanded={showFiles} onClick={()=>setShowFiles(!showFiles)}><FolderTree size={16}/>Files</button>
          <button aria-pressed={!view&&!log} onClick={()=>consoleView()}><Terminal size={17}/>Terminal</button>
          {active && w.targets.map(id=><button aria-pressed={!view&&log===id} key={id} onClick={()=>consoleView(id)}>
            <i className={w.running[id]?'online':''}/>{label(id,w)}
          </button>)}
          <span className="lab-badge">{w.plain?'Plain output':'Simulated services'}</span>
        </div>
        {view?<div className="lab-preview">
          <div><Code2 size={16}/><span>{view}</span>
            {view.endsWith('.yaml') && <a download={view.split('/').pop()} href={'data:text/yaml;charset=utf-8,'+encodeURIComponent(w.files[view]+'\n')} aria-label={'Download '+view}><Download size={17}/></a>}
            <CopyButton text={w.files[view]} label="Copy file" compact/>
            <button aria-label="Close file" onClick={()=>consoleView()}><X size={17}/></button>
          </div>
          <pre>{w.files[view]}</pre>
        </div>:<>
          <div ref={transcript} className="lab-output" role="log" aria-label={log?label(log,w)+' logs':'Console output'} tabIndex={0}
            onClick={()=>{if(!window.getSelection()?.toString())focus()}}>
            {!log && w.lines.length>0 && !w.history.length && <div className="lab-banner">
              <img src={icon} alt=""/>NetReact DevRunner <span>v{releases[0].version}</span>
            </div>}
            {log?w.logs[log].map((line,i)=><div key={i} className={line.startsWith('>')?'input':'plain'}>{line}</div>):
              w.lines.map(({tone,text},i)=><div className={tone} key={i}>{text}</div>)}
          </div>
          <div className={choosing?'lab-actions backend-picker':'lab-actions'}>
            {w.startup?<div className="startup-progress">
              <span role="status">{w.startup==='building'?'Building '+projectName(w.api):'Starting services'}</span>
              <button type="button" onClick={()=>submit('ctrl+c')}>Cancel startup</button>
            </div>:choosing?choices.map((name,i)=><button key={name} aria-pressed={highlight===i} onClick={()=>submit(name)}>
              <kbd>{i+1}</kbd>{name}<small>{w.candidates[i]}</small>
            </button>):log && !w.pending.length?<><button onClick={()=>submit((w.running[log]?'stop ':'start ')+log)}>{w.running[log]?'Stop':'Start'} {label(log,w)}</button>
            <button onClick={()=>submit('restart '+log)}>Restart {label(log,w)}</button>
            <button onClick={()=>consoleView()}>Back to terminal</button></>:choices.map(c=><button key={c} onClick={()=>submit(c)}>{c}</button>)}
          </div>
          <form className="lab-prompt" onSubmit={e=>{e.preventDefault();submit(choosing&&!input.trim()?choices[highlight]:input)}}>
            <label htmlFor="lab-input">{w.plain?'plain ›':choosing||w.pending.length?'?':active?'netreact ›':'~/Store $'}</label>
            <input id="lab-input" aria-label="Console command" ref={prompt} value={input} readOnly={!!w.startup} maxLength={500} autoCapitalize="off" spellCheck={false} autoComplete="off" autoCorrect="off"
              onChange={e=>{setInput(e.target.value);setIndex(0)}} onKeyDown={keydown} placeholder={w.startup?'Ctrl+C to cancel':w.plain?'Ctrl+C to stop':choosing?choices[highlight]:w.pending.length?'y / N':'Type a command…'}/>
            <button type="submit" aria-label="Run command" title="Run command" disabled={!choosing&&!w.pending.length&&!input.trim()}><ArrowUp size={18}/></button>
          </form>
        </>}
      </div>
      <div className="lab-foot">
        <span>Browser sandbox<span className="lab-small"> · Simulated services</span></span>
        <span className="lab-keys">{w.startup?'Ctrl+C Cancel startup':w.plain?'Ctrl+C Stop services':choosing?'↑ ↓ Choose　 Enter Confirm　 Esc Cancel':active?'← → Tabs　 ↑ ↓ History　 Ctrl+C Exit':'↑ ↓ History　 Tab Complete　 Enter Run'}</span>
        {!w.startup && !w.plain && <button onClick={()=>submit(choosing?'cancel':w.pending.length?'n':'help')}>{choosing?'Cancel setup':w.pending.length?'Cancel build':'Help'}</button>}
      </div>
    </div>
  </div>
  return <section id="demo" aria-labelledby="demo-title" className="playground">
    {!expanded && panel}
    <dialog ref={modal} className="lab-full" aria-label="Fullscreen playground" onClose={()=>{
        setExpanded(false)
        requestAnimationFrame(()=>{
          expandButton.current?.focus({preventScroll:true})
          document.getElementById('demo')?.scrollIntoView({behavior:'instant'})
        })
      }}>
      {expanded && panel}
    </dialog>
  </section>
}
