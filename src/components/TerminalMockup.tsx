import { useHref } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowUp, Bug, ChevronDown, ChevronRight, Code2, Download, FileCode2, FileJson, Folder, FolderOpen, FolderTree, Maximize2, Minimize2, RotateCcw, Search, Settings2, Terminal, Wrench, X } from 'lucide-react'
import { releases } from '../data/releases'
import { frontendDemos, frontendStackNames } from '../data/content'
import { config, createWorkspace, endpoint, examples, submitCommand, advanceStartup, projectName } from '../playground'
import type { Scenario, Service, Workspace } from '../playground'
import type { StackControl, FrontendStackName } from '../types'
import { Mark } from '../sections/Stacks'
import { CopyButton } from './CopyButton'
import { SourceCode } from './SourceCode'
import { failureStatus, frontendFile, repairSample, restoreSession, scenarios, simulateFailure } from '../playground'

const fresh=(name:FrontendStackName)=>createWorkspace(name,frontendDemos[name])
const label=(id:Service,w:Workspace)=>id==='backend'?'.NET':w.name
const serviceName=(id:Service,w:Workspace)=>id==='backend' && w.api?projectName(w.api):label(id,w)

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

const scenarioInfo:Record<Scenario,string>={
  crash:'A background worker brings down the API.',
  port:'Another process takes the API port during restart.',
  dependencies:'The frontend starts without node_modules.',
  compile:'A mismatched closing tag breaks the app.',
  reload:'A C# edit needs a restart in watch mode.',
}

function Services({w,details=false}:{w:Workspace;details?:boolean}){
  const ids:Service[]=details?w.targets:['backend','frontend']
  return <div className="lab-services">
    {!details && <h3>Services</h3>}
    {ids.map(id=>{
      const issue=failureStatus(w,id)
      const warming=w.targets.includes(id) && w.startup
      const status=issue || (w.running[id]?'Running':!w.targets.includes(id)?'Idle':
        warming==='building'?(id==='backend'?'Building':'Waiting'):warming?'Starting':'Stopped')
      return <div key={id} className={issue?'lab-unhealthy':w.running[id]?'live':warming?'warming':''}>
        <strong>{serviceName(id,w)}</strong><span>{status}</span>
        {w.running[id] && <code>{endpoint(w,id)}</code>}
        {details && issue && w.failure && !w.repaired && <p>{scenarios[w.failure]} · {scenarioInfo[w.failure]}</p>}
      </div>
    })}
  </div>
}

function ScenarioMenu({disabled,onSelect}:{disabled:boolean;onSelect:(id:Scenario)=>void}){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const root=useRef<HTMLDivElement>(null)
  const keys=Object.keys(scenarios) as Scenario[]
  const option=(index:number)=>root.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]')[index]
  useEffect(()=>{
    if(!open) return
    function outside(event:PointerEvent){
      if(event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown',outside,true)
    return ()=>document.removeEventListener('pointerdown',outside,true)
  },[open])
  function show(index=0){
    setOpen(true)
    requestAnimationFrame(()=>option(index)?.focus({preventScroll:true}))
  }
  return <div className="lab-scenarios" ref={root}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)) setOpen(false)}}
    onKeyDown={event=>{
      const key=event.key
      if(key==='Escape' && open){
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        trigger.current?.focus()
      }else if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
        event.preventDefault()
        const last=keys.length-1
        if(!open){show(key==='ArrowUp'||key==='End'?last:0);return}
        const i=Number((event.target as HTMLElement).dataset.index??0)
        option(key==='Home'?0:key==='End'?last:(i+(key==='ArrowDown'?1:-1)+keys.length)%keys.length)?.focus()
      }
    }}>
    <button ref={trigger} className="lab-fault-trigger" aria-label="Error scenarios" title="Error scenarios"
      aria-haspopup="menu" aria-expanded={open} aria-controls={open?'error-options':undefined}
      disabled={disabled} onClick={()=>open?setOpen(false):show()}>
      <Bug size={16}/><span>Error scenarios</span><span className="lab-small">Errors</span><ChevronDown size={14}/>
    </button>
    {open && <div className="scenario-menu" id="error-options" role="menu" aria-label="Error scenarios">
      {keys.map((id,i)=><button role="menuitem" tabIndex={-1} data-index={i} type="button" key={id} onClick={()=>{
        setOpen(false)
        onSelect(id)
      }}>
        <span><strong>{scenarios[id]}</strong><small>{scenarioInfo[id]}</small></span>
        <ChevronRight size={15}/>
      </button>)}
    </div>}
  </div>
}

function Incident({w,repair,showFile,editing}:{w:Workspace;repair:()=>void;showFile:()=>void;editing:boolean}){
  const id=w.failure!
  const fixes={port:'Release port '+new URL(endpoint(w,'backend')).port,dependencies:'Run npm install',compile:'Fix closing tag'}
  const hint=w.repaired?'Run restart '+(id==='port'?'backend':'frontend')+' to retry.':{
    crash:'Run restart backend to bring the API back online.',
    port:'Stop the other sample process before retrying.',
    dependencies:'Install packages in the sample '+(w.name==='Expo'?'mobile':'web')+' folder.',
    compile:'Inspect the source, then save the corrected tag.',
    reload:'Answer y to apply the change or n to keep the previous build.',
  }[id]
  return <div className="lab-incident" role="status">
    <AlertTriangle size={17}/>
    <div><strong>{scenarios[id]}</strong> <span>{hint}</span></div>
    {!w.repaired && id==='compile' && !editing && <button onClick={showFile}>View file</button>}
    {!w.repaired && id!=='crash' && id!=='reload' && <button disabled={!!w.pending.length} onClick={repair}><Wrench size={13}/>{fixes[id]}</button>}
  </div>
}

// Expose only the broken closing tag. Edits never execute code or touch local files.
function TagEditor({source,save}:{source:string;save:()=>void}){
  const [before,wrong,after]=source.split(/<\/(div|View)>/)
  const [tag,setTag]=useState(wrong)
  const [error,showError]=useState(false)
  const expected=before.match(/<(main|Text)>Storefront$/)?.[1]
  return <form className="tag-editor" onSubmit={e=>{
    e.preventDefault()
    if(tag.trim()===expected) save()
    else showError(true)
  }}>
    <pre>{before}{'</'}<input aria-label="Closing tag name" value={tag} maxLength={12}
      spellCheck={false} autoComplete="off" autoCapitalize="off" aria-invalid={error}
      onFocus={e=>e.target.select()} onChange={e=>{setTag(e.target.value);showError(false)}}/>{'>'}{after}</pre>
    <div><span role="status">{error?'The closing tag must match <'+expected+'>.':'Edit the highlighted tag to match the opening tag.'}</span>
      <button type="submit">Save change</button>
    </div>
  </form>
}

export function Playground({stackName,setStackName,search=''}:StackControl & {search?:string}){
  const icon=useHref('/favicon.svg')
  const [states,setStates]=useState(()=>{
    const initial={React:fresh('React'),Angular:fresh('Angular'),Expo:fresh('Expo')}
    initial[stackName]=restoreSession(initial[stackName],search)
    return initial
  })
  useStartup(states.React,setStates)
  useStartup(states.Angular,setStates)
  useStartup(states.Expo,setStates)
  const [input,setInput]=useState('')
  const [index,setIndex]=useState(0)
  const [file,setFile]=useState('')
  const [tab,setTab]=useState<Service|null>(null)
  const [filter,setFilter]=useState<string|null>(null)
  const searchBox=useRef<HTMLInputElement>(null)
  const services=useRef<HTMLDialogElement>(null)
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
  const editing=w.failure==='compile' && !w.repaired && view===frontendFile(w.name)
  const log=active && tab && w.targets.includes(tab)?tab:null
  const query=filter?.toLowerCase() || ''
  const logLines=log?w.logs[log].flatMap(entry=>entry.split('\n')).filter(line=>line.toLowerCase().includes(query)):[]
  function searchLogs(){
    if(filter===null) setFilter('')
    else searchBox.current?.focus({preventScroll:true})
  }
  function clearSearch(){
    setFilter(null)
    focus()
  }
  function consoleView(id:Service|null=null){
    setTab(id);setFile('');setShowFiles(false);setFilter(null)
    requestAnimationFrame(focus)
  }
  function replace(next:Workspace){
    setStates(current=>({...current,[stackName]:next}))
    setInput('');setIndex(0);setHighlight(0);consoleView()
  }
  function submit(command:string){replace(submitCommand(w,command))}
  useEffect(()=>{
    setInput('');setIndex(0);setHighlight(0);setFile('');setTab(null);setShowFiles(false);setFilter(null)
  },[stackName])
  useEffect(()=>{
    const el=transcript.current
    if(el) el.scrollTop=el.scrollHeight
  },[w,log,view,expanded,filter])
  function workbenchKeys(e:React.KeyboardEvent<HTMLDivElement>){
    if(e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.metaKey) return
    if(e.ctrlKey && e.key.toLowerCase()==='u' && w.targets.length){
      e.preventDefault()
      if(services.current?.open) services.current.close()
      else services.current?.showModal()
      return
    }
    if(e.ctrlKey || services.current?.open || !log || view || showFiles) return
    if(e.key==='Escape' && filter!==null){
      e.preventDefault()
      clearSearch()
    }else if(e.key==='/' && e.target!==searchBox.current && (e.target!==prompt.current || !input)){
      e.preventDefault()
      searchLogs()
    }
  }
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
      }else if(active && !w.pending.length && ['b','d','r'].includes(key)){
        e.preventDefault()
        if(key==='b')submit('build '+(log||'all'))
        if(key==='r')submit('restart all')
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
      <div><h1 id="demo-title">Playground</h1><p>{w.targets.length?<>{w.targets.map(id=>serviceName(id,w)).join(' + ')} · {w.watch?'Watch mode':w.activeConfig}</>:<>Choose a frontend, then run <code>netreact init</code> to select an API.</>}</p></div>
      <div className="lab-options">
        <div className="lab-stacks" role="group" aria-label="Sample frontend">
          {frontendStackNames.map(name=><button key={name} aria-pressed={stackName===name} onClick={()=>setStackName(name)}>
            <Mark name={name.toLowerCase()}/>{name}
          </button>)}
        </div>
        <button className="lab-icon" title="Reset sample" aria-label="Reset sample" onClick={()=>replace(fresh(stackName))}><RotateCcw/><span className="lab-small">Reset</span></button>
        <button ref={expandButton} className="lab-icon" aria-label={expanded?'Exit fullscreen':'Full screen playground'} title={expanded?'Exit fullscreen':'Full screen playground'} onClick={fullscreen}>{expanded?<Minimize2/>:<Maximize2/>}<span className="lab-small">{expanded?'Exit':'Expand'}</span></button>
      </div>
    </div>
    <div className="workbench" onKeyDown={workbenchKeys}>
      <aside className={showFiles?'files-visible':''}>
        <Explorer key={stackName} w={w} file={view} open={path=>{setFile(path);setShowFiles(false);setFilter(null)}}/>
        <Services w={w}/>
      </aside>
      <div className="lab-main">
        <div className="lab-tabs">
          <button className="lab-files" aria-expanded={showFiles} onClick={()=>setShowFiles(!showFiles)}><FolderTree size={16}/>Files</button>
          <button aria-pressed={!view&&!log} onClick={()=>consoleView()}><Terminal size={17}/>Terminal</button>
          {active && w.targets.map(id=><button aria-pressed={!view&&log===id} key={id} onClick={()=>consoleView(id)}>
            <i className={failureStatus(w,id)?'lab-unhealthy':w.running[id]?'online':''}/>{label(id,w)}
          </button>)}
          <ScenarioMenu disabled={!!(w.failure || w.startup || w.pending.length || choosing)}
            onSelect={id=>replace(simulateFailure(w,id))}/>
        </div>
        {w.failure && <Incident w={w} editing={editing} repair={()=>replace(repairSample(w))} showFile={()=>setFile(frontendFile(w.name))}/>}
        {view?<div className="lab-preview">
          <div><Code2 size={16}/><span>{view}</span>
            {view.endsWith('.yaml') && <a download={view.split('/').pop()} href={'data:text/yaml;charset=utf-8,'+encodeURIComponent(w.files[view]+'\n')} aria-label={'Download '+view}><Download size={17}/></a>}
            <CopyButton text={w.files[view]} label="Copy file" compact/>
            <button aria-label="Close file" onClick={()=>consoleView()}><X size={17}/></button>
          </div>
          {editing?<TagEditor key={view} source={w.files[view]} save={()=>replace(repairSample(w))}/>:<pre><SourceCode path={view} text={w.files[view]}/></pre>}
        </div>:<>
          {log && filter!==null && <div className="lab-search">
            <Search size={16}/>
            <input type="text" role="searchbox" aria-label="Search logs" ref={searchBox} value={filter} autoFocus
              autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} maxLength={500}
              placeholder={'Search '+label(log,w)+' logs'} onChange={e=>setFilter(e.target.value)}/>
            <span role="status">{logLines.length} {logLines.length===1?'line':'lines'}</span>
            <button aria-label="Clear search" aria-keyshortcuts="Escape" title="Clear search (Esc)" onClick={clearSearch}><kbd>Esc</kbd><X size={17}/></button>
          </div>}
          <div ref={transcript} className="lab-output" role="log" aria-label={log?label(log,w)+' logs':'Console output'} tabIndex={0}
            onClick={()=>{if(!window.getSelection()?.toString())focus()}}>
            {!log && w.lines.length>0 && !w.history.length && <div className="lab-banner">
              <img src={icon} alt=""/>NetReact DevRunner <span>v{releases[0].version}</span>
            </div>}
            {log && !logLines.length && <div className="hint">{query?'No matching log lines.':'No logs yet.'}</div>}
            {log?logLines.map((line,i)=><div key={i} className={line.startsWith('>')?'input':/error|fail|exception|rude edit/i.test(line)?'error':'plain'}>{line}</div>):
              w.lines.map(({tone,text},i)=><div className={tone} key={i}>{text}</div>)}
          </div>
          <div className={choosing?'lab-actions backend-picker':'lab-actions'}>
            {w.startup?<div className="startup-progress">
              <span role="status">{w.startup==='building'?'Building '+projectName(w.api):'Starting services'}</span>
              <button type="button" onClick={()=>submit('ctrl+c')}>Cancel startup</button>
            </div>:choosing?choices.map((name,i)=><button key={name} aria-pressed={highlight===i} onClick={()=>submit(name)}>
              <kbd>{i+1}</kbd>{name}<small>{w.candidates[i]}</small>
            </button>):log && !w.pending.length && w.failure!=='reload'?<><button onClick={()=>submit((w.running[log]?'stop ':'start ')+log)}>{w.running[log]?'Stop':'Start'} {label(log,w)}</button>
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
        <span><span className="lab-keys">Browser sandbox · </span>{w.plain?'Plain output':'Simulated services'}</span>
        <span className="lab-keys">{w.startup?'Ctrl+C Cancel startup':w.plain?'Ctrl+C Stop services':choosing?'↑ ↓ Choose　 Enter Confirm　 Esc Cancel':active?'← → Tabs　 Ctrl+C Exit':'↑ ↓ History　 Tab Complete　 Enter Run'}</span>
        {log && !view && !showFiles && <button aria-label="Search logs" aria-keyshortcuts="/" onClick={searchLogs}>Search <kbd>/</kbd></button>}
        {!!w.targets.length && <button aria-label="Services" aria-haspopup="dialog" aria-keyshortcuts="Control+u" onClick={()=>services.current?.showModal()}>Services <kbd>Ctrl+U</kbd></button>}
        {!w.startup && !w.plain && <button onClick={()=>submit(choosing?'cancel':w.pending.length?'n':'help')}>{choosing?'Cancel setup':w.pending.length?'Cancel build':'Help'}</button>}
      </div>
      <dialog ref={services} className="lab-status" aria-label="Services">
        <div><h2>Services</h2><button aria-label="Close services" onClick={()=>services.current?.close()}><X size={18}/></button></div>
        <Services w={w} details/>
        <p>Simulated addresses · {w.activeConfig}</p>
      </dialog>
    </div>
  </div>
  return <section id="demo" aria-labelledby="demo-title" className="playground">
    {!expanded && panel}
    <dialog ref={modal} className="lab-full" aria-label="Fullscreen playground" onClose={event=>{
        if(event.target!==event.currentTarget) return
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
