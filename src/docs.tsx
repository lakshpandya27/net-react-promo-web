import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { releases, packageUrl } from './data/releases'
import { searchTopics, type SearchTopic } from './docSearch'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { chapters, docsPath } from './routes'
import { Brand } from './components/Brand'
import { Menu, PanelLeftClose, PanelLeftOpen, SquareTerminal, Package, Search, X, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, FileCode2, Download, FolderSearch, SlidersHorizontal, Play, Keyboard, LifeBuoy, Bug, Tag, GitPullRequest } from 'lucide-react'
import { TopicQuestions } from './components/TopicQuestions'
import { ErrorGuide } from './components/ErrorGuide'
import { DocFeedback } from './components/DocFeedback'
import { ContributionGuide } from './sections/ContributionGuide'
import { HeaderActions } from './components/Header'
import { Network, Terminal } from 'lucide-react'
import { Mark } from './sections/Stacks'
import { DocCode as Code, FrameworkGuide, GuideLinks, CliReference, Internals } from './components/DeveloperDocs'
import { useTheme } from './hooks/useTheme'
import { shortcuts } from './sections/Features'
import './docs.css'

const symbols = {
  install:Download,detection:FolderSearch,configuration:SlidersHorizontal,
  react:null,angular:null,expo:null,launch:Play,cli:Terminal,shortcuts:Keyboard,
  troubleshooting:LifeBuoy,errors:Bug,internals:Network,release:Tag,contribute:GitPullRequest
}
const groups:Record<string,string>={install:'Get started',react:'Framework guides',launch:'Using NetReact',internals:'Project'}
const backends = ['Store.Api','Orders.Api']
const frontends = ['web','admin','mobile']

function ProjectExample() {
  const [api,chooseApi]=useState(backends[0])
  const [client,chooseClient]=useState(frontends[0])
  function group(label:string,options:string[],active:string,choose:(next:string)=>void) {
    return <fieldset>
      <legend>{label}</legend>
      {options.map(name=><label key={name}>
        <input type="radio" name={label} checked={active===name} onChange={()=>choose(name)}/>
        <span>{options===backends ? name+'.csproj' : name+'/package.json'}</span>
        {active===name && <Check size={16}/>}
      </label>)}
    </fieldset>
  }
  const yaml = [
    'version: 1','services:','  backend:', '    workingDirectory: "./src/'+api+'"',
    '    command: dotnet', '    args: [run, --project, "'+api+'.csproj"]',
    '  frontend:', '    workingDirectory: "./'+client+'"','    command: npm',
    '    args: '+(client==='web' ? '[run, dev]' : '[start]')
  ].join('\n')
  return <div id="sample-projects" tabIndex={-1} className="pick-example">
    <div className="pair-inputs">
      {group('Backend',backends,api,chooseApi)}
      {group('Frontend',frontends,client,chooseClient)}
    </div>
    <div className="pair-title"><FileCode2 size={16}/>devrunner.yaml</div>
    <Code key={yaml} text={yaml}/>
  </div>
}

export function useDocSearch(query:string){
  const [index,setIndex]=useState<SearchTopic[]>([])
  const [container]=useState(()=>document.createElement('div'))
  const searching=!!query.trim()
  const version=releases.find(r=>query.toLowerCase().includes(r.version))
  const results=searchTopics(index,query).map(result=>
    result.id==='release' && version
      ? {...result,id:'release/'+version.version,title:'v'+version.version+' · '+version.title,snippet:version.summary}
      : result)
  // Index the rendered examples too. Mount off-page only on first search, then discard.
  const indexing=searching && index.length===0
  useEffect(()=>{
    if(!indexing) return
    setIndex(chapters.map(([id,title],i)=>{
      const elements=Array.from(container.children[i].querySelectorAll('h2,h3,p,pre,dt,dd,label,time,a.text-link,.release-meta a,.error-reasons summary'))
      return {id,title,
        lines:elements.map(el=>el.textContent?.trim().replace(/\s+/g,' ')??''),
        anchors:elements.map(el=>el.closest('.question-card,.error-reasons details,[data-doc-anchor]')?.id??'')
      }
    }))
  },[container,indexing])
  const content=indexing && createPortal(chapters.map(([id])=><div key={id}><Topic id={id}/><TopicQuestions topic={id} title={id}/></div>),container)
  return {results,indexing,searching,content}
}

function DocumentationNav({current,input,onSelect,visible}:{current:string;input:RefObject<HTMLInputElement>;onSelect:()=>void;visible:boolean}){
  const navigate=useNavigate()
  const location=useLocation()
  const [query,setQuery]=useState('')
  const {results,indexing,searching,content}=useDocSearch(query)
  useEffect(()=>setQuery(''),[location.key])
  useLayoutEffect(()=>{
    if(!visible || searching) return
    const link=document.querySelector<HTMLElement>('#doc-links a[aria-current]')
    if(!link) return
    // Limit scrolling to the sidebar so that the reader keeps their place.
    const scroller=link.closest('nav')
    if(!scroller) return
    const item=link.getBoundingClientRect()
    const box=scroller.getBoundingClientRect()
    if(item.top<box.top || item.bottom>box.bottom)
      scroller.scrollTop+=item.top-box.top-(box.height-item.height)/2
  },[current,visible,searching])
  function select(){
    setQuery('')
    onSelect()
  }
  return <>
    {content}
    <div className="docs-search">
      <Search size={16}/>
      <input ref={input} type="text" role="searchbox" aria-label="Search docs" aria-keyshortcuts="/" aria-controls="doc-links"
        value={query} placeholder="Search docs" autoComplete="off" spellCheck={false} onChange={e=>setQuery(e.target.value)}
        onKeyDown={e=>{
          if(e.key==='Escape' && query){e.preventDefault();setQuery('');return}
          if(e.key==='Enter' && results.length && !e.nativeEvent.isComposing) {select();navigate({pathname:docsPath(results[0].id),hash:results[0].anchor})}
          if(e.key==='ArrowDown') {e.preventDefault();document.querySelector<HTMLAnchorElement>('#doc-links a')?.focus()}
        }}/>
      {query?<button aria-label="Clear search" onClick={()=>{setQuery('');input.current?.focus()}}><X size={15}/></button>:<kbd>/</kbd>}
    </div>
    <div role="status" className="docs-count">{searching && !indexing && (results.length?
      results.length+(results.length===1?' topic':' topics'):'No results. Try “init” or “build”.')}</div>
    <nav id="doc-links" aria-label="Documentation" className={searching?'doc-results':''} onKeyDown={e=>{
      if(e.key==='Escape' && query){e.preventDefault();setQuery('');input.current?.focus();return}
      if(e.key!=='ArrowDown' && e.key!=='ArrowUp') return
      e.preventDefault()
      const links=Array.from(e.currentTarget.querySelectorAll('a'))
      const adjacent=links[links.indexOf(e.target as HTMLAnchorElement)+(e.key==='ArrowDown'?1:-1)]
      if(adjacent instanceof HTMLElement) adjacent.focus()
      else input.current?.focus()
    }}>
      {searching?results.map(({id,title,snippet,anchor})=>
        <Link key={id} to={{pathname:docsPath(id),hash:anchor}} onClick={select}>
          <strong>{title}</strong><small>{snippet}</small>
        </Link>
      ):chapters.map(([id,title])=>{
        const Icon=symbols[id]
        return <Fragment key={id}>
          {groups[id] && <div className="rail-label">{groups[id]}</div>}
          <Link to={docsPath(id)} onClick={select} aria-current={id===current?'location':undefined}>
            {Icon ? <Icon size={17}/> : <span className={'rail-logo '+id}><Mark name={id}/></span>}
            {title}
          </Link>
        </Fragment>
      })}
    </nav>
  </>
}

function TopicNavigation({chapter}:{chapter:typeof chapters[number]}){
  const index=chapters.indexOf(chapter)
  const previous=chapters[index-1]
  const next=chapters[index+1]
  return <nav className="topic-navigation" aria-label="Adjacent topics">
    {previous && <Link rel="prev" to={docsPath(previous[0])}>
      <span><ArrowLeft size={16} aria-hidden="true"/> Previous</span>
      <strong>{previous[1]}</strong>
    </Link>}
    {next && <Link rel="next" to={docsPath(next[0])}>
      <span>Next <ArrowRight size={16} aria-hidden="true"/></span>
      <strong>{next[1]}</strong>
    </Link>}
  </nav>
}

function positionTopic(route:string){
  const release=route.startsWith('release/') && document.getElementById(route)
  if(release){
    release.scrollIntoView({block:'center',behavior:'instant'})
    release.querySelector('a')?.focus({preventScroll:true})
  }else{
    window.scrollTo({top:0,behavior:'instant'})
    document.getElementById('topic-title')?.focus({preventScroll:true})
  }
}

function ReleaseGraph(){
  return <svg className="release-graph" viewBox="0 0 320 140" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M0 75H320 M56 75C118 75 94 23 157 23H320 M143 75C206 75 181 124 243 124H320"/>
    {[56,143,230].map(x=><circle key={x} cx={x} cy="75" r="6"/>)}
    <circle cx="166" cy="23" r="6"/><circle cx="256" cy="124" r="6"/>
  </svg>
}

function VersionHistory({route}:{route:string}){
  return <section className="version-history">
    <p>Explore what changed in each release. Select a version to read its full notes on NuGet.</p>
    <ol>
      {releases.map(({version,date,title,summary},i)=><li key={version} id={'release/'+version} aria-current={route==='release/'+version?'location':undefined}>
        {i===0 && <ReleaseGraph/>}
        <div className="release-meta" id={i===1?'older-releases':undefined} tabIndex={i===1?-1:undefined}>
          <a href={packageUrl+'/'+version} target="_blank" rel="noreferrer" aria-label={'Open v'+version+' on NuGet'}>
            <Tag size={14}/>v{version}<ArrowUpRight size={14}/>
          </a>
          {i===0 && <span>Current docs</span>}
          <time dateTime={date}>{new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time>
        </div>
        <div className="release-notes">
          <h2>{title}</h2>
          <p>{summary}</p>
          {i===0 ? <>
            <h3 id="update-tool" tabIndex={-1}>Close running sessions before updating</h3>
            <Code text="dotnet tool update --global NetReact.DevRunner"/>
          </> : <details>
            <summary><ChevronRight size={14}/> Install v{version}</summary>
            <Code text={'dotnet tool install --global NetReact.DevRunner --version '+version}/>
          </details>}
        </div>
      </li>)}
    </ol>
    <a className="text-link" href={packageUrl+'#versions-body-tab'} target="_blank" rel="noreferrer">Versions on NuGet <ArrowUpRight size={16}/></a>
  </section>
}

function Topic({id,route=''}:{id:string;route?:string}){
  if(id==='react'||id==='angular'||id==='expo') return <FrameworkGuide name={id}/>
  if(id==='cli') return <CliReference/>
  if(id==='internals') return <Internals/>
  return <>
    {id==='install' && <section>
      <p>Install the .NET 10 or 11 SDK for NetReact, the SDK and runtime required by your API, and the Node.js and npm versions your frontend uses.</p>
      <Code text={'dotnet tool install -g NetReact.DevRunner\nnetreact --version'}/>
      <p>Open the folder containing both projects. These examples assume a web API under <code>src/Store.Api</code> and a Vite frontend under <code>web</code>.</p>
      <Code text="netreact init"/>
      <h3>Continue with your frontend</h3>
      <GuideLinks/>
    </section>}
    {id==='detection' && <section>
      <p><code>init</code> looks in the current folder and up to three levels below it. It skips hidden directories and build output such as <code>bin</code>, <code>obj</code>, <code>dist</code>, <code>artifacts</code> and <code>node_modules</code>.</p>
      <dl className="rules">
        <div><dt>ASP.NET Core</dt><dd>A <code>.csproj</code> containing <code>Microsoft.NET.Sdk.Web</code>.</dd></div>
        <div><dt>Angular</dt><dd><code>angular.json</code> and an npm <code>start</code> script.</dd></div>
        <div><dt>Expo</dt><dd>An <code>expo</code> dependency or dev dependency and an npm <code>start</code> script.</dd></div>
        <div><dt>React / Vite</dt><dd>A <code>dev</code> script in <code>package.json</code>. Other npm apps with this script can match too.</dd></div>
      </dl>
      <h3>Several projects in one repository</h3>
      <p>A single match is selected automatically. If there are multiple matches, use the arrow keys and Enter in an interactive terminal to choose one backend and one frontend. With redirected input or output, NetReact lists ambiguous matches and exits without creating the file.</p>
      <p>Try the sample repository below. Select an API and a client to see the generated paths and launch arguments. This example uses React for web, Angular for admin and Expo for mobile.</p>
      <ProjectExample/>
    </section>}
    {id==='configuration' && <section>
      <p>Review <code>devrunner.yaml</code> before launching. Each key under <code>services</code> names a process. Its <code>workingDirectory</code> starts at the folder containing the YAML file. Match the folder’s capitalization.</p>
      <p>The CLI runs <code>command</code> with the ordered list in <code>args</code>. The selected backend uses <code>--project</code> to identify the exact project file. If your API exposes a health endpoint, an optional <code>readyUrl</code> marks it ready after an HTTP 2xx response.</p>
      <p>If detection misses a project, replace the fallback directory marked “check this path” and verify the launch command. An existing YAML file is never overwritten by <code>init</code>.</p>
      <h3 id="custom-config" tabIndex={-1}>Use a different config file</h3>
      <p>Pass <code>--config</code> to validate, doctor or start. The <Link className="underline" to="/playground/">Playground</Link> includes <code>configs/dev.yaml</code> for Orders.Api. Its backend path is <code>../src/Orders.Api</code> because paths start in the configs folder. Your root file stays unchanged.</p>
      <Code text={'netreact validate --config ./configs/dev.yaml\nnetreact doctor --config ./configs/dev.yaml\nnetreact start --config ./configs/dev.yaml'}/>
      <Link className="text-link" to="/#config">Customize and download YAML <ArrowUpRight size={15}/></Link>
      <p><Link className="text-link" to="/#validate">Check an existing file in the YAML validator <ChevronRight size={15}/></Link></p>
    </section>}
    {id==='launch' && <section>
      <p>Install the dependencies in the frontend you chose. For the web example, run these commands from the app root.</p>
      <Code text={'npm install --prefix ./web\nnetreact doctor\nnetreact start'}/>
      <p>Check that both services appear in the NetReact tab. The service tabs show individual logs. Type <code>restart backend</code> in NetReact to restart just the API.</p>
      <h3 id="hot-reload" tabIndex={-1}>Hot Reload</h3>
      <p>For supported C# edits, start a new session with .NET watch enabled.</p>
      <Code text="netreact start --watch"/>
      <p>Some edits require a restart. When .NET watch prompts you, choose <code>y</code> to restart the API or <code>n</code> to keep the current build running.</p>
      <Link className="text-link" to="/playground/?scenario=reload">Try the restart prompt <ChevronRight size={16}/></Link>
      <h3 id="combined-logs" tabIndex={-1}>Combined logs</h3>
      <p>Use <code>--plain</code> for one stream of labeled logs without tabs or session commands. Press Ctrl+C to stop the services. You can combine it with <code>--watch</code>, a service name or a custom configuration.</p>
      <Code text="netreact start --plain"/>
      <Code text="netreact start backend --plain --config ./configs/dev.yaml"/>
      <Link className="text-link" to="/#commands">Browse commands <ArrowUpRight size={15}/></Link>
    </section>}
    {id==='shortcuts' && <section>
      <dl className="rules">{shortcuts.map(([key,action])=><div key={key}><dt><kbd>{key}</kbd></dt><dd>{action}</dd></div>)}</dl>
    </section>}
    {id==='troubleshooting' && <section>
      <h3 id="missing-config" tabIndex={-1}>Missing configuration</h3><p>Run <code>netreact --info</code> to see the expected path. Open the app root or pass <code>--config ./configs/dev.yaml</code> to start, validate or doctor.</p>
      <h3>Missing npm script</h3><p>Check the frontend folder and its scripts in <code>package.json</code>. Run <code>netreact doctor</code> again. If PowerShell blocks npm.ps1, use <code>npm.cmd</code> in your terminal.</p>
      <h3 id="busy-port" tabIndex={-1}>A port is busy or no URL appears</h3><p>Read the service log for the requested port and startup errors. Close the conflicting app or change the port in your project. Use the actual address printed by the service.</p>
      <h3 id="practice" tabIndex={-1}>Practice a recovery</h3>
      <p>Choose a problem to practice in the Playground. If you have a log message, look it up in <Link to="/docs/errors/">Errors &amp; fixes</Link>.</p>
      <div className="practice-links">
        <Link to="/playground/?scenario=port">Free a busy API port <ChevronRight size={16}/></Link>
        <Link to="/playground/?scenario=crash">Restart a crashed backend <ChevronRight size={16}/></Link>
        <Link to="/playground/?scenario=dependencies">Restore missing npm packages <ChevronRight size={16}/></Link>
        <Link to="/playground/?scenario=compile">Fix a frontend compile error <ChevronRight size={16}/></Link>
      </div>
    </section>}
    {id==='errors' && <ErrorGuide/>}
    {id==='release' && <VersionHistory route={route}/>}
    {id==='contribute' && <ContributionGuide/>}
  </>
}

const compact=window.matchMedia('(max-width:850px)')
function followSize(notify:()=>void){
  compact.addEventListener('change',notify)
  return ()=>compact.removeEventListener('change',notify)
}

export function Docs(){
  const {theme,toggleTheme}=useTheme()
  const {hash,pathname,key}=useLocation()
  const current=pathname.replace(/^\/docs\/?/,'').replace(/\/$/,'')||'install'
  const chapter=chapters.find(([id])=>id===current.split('/')[0])??chapters[0]
  const mobile=useSyncExternalStore(followSize,()=>compact.matches)
  const [collapsed,setCollapsed]=useState(false)
  const [open,setOpen]=useState(false)
  const drawer=useRef<HTMLDialogElement>(null)
  const search=useRef<HTMLInputElement>(null)
  function close(){
    drawer.current?.close()
    setOpen(false)
  }
  function reveal(focusSearch=false){
    if(mobile){
      drawer.current?.showModal()
      setOpen(true)
    }else setCollapsed(false)
    if(focusSearch) requestAnimationFrame(()=>search.current?.focus())
  }
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      const slash=e.key==='/' && !e.ctrlKey && !e.metaKey &&
        !(e.target as Element)?.closest?.('input,textarea,select,[contenteditable]')
      if(e.defaultPrevented||e.altKey||!slash||document.querySelector('.fork-dialog[open],#site-search[open]')) return
      e.preventDefault()
      reveal(true)
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[mobile])
  useEffect(()=>{close()},[mobile])
  useLayoutEffect(()=>{
    close()
    document.title=chapter[1]+' · NetReact Docs'
    const step=hash && document.getElementById(hash.slice(1))
    if(step && step.closest('.doc-columns')){
      if(step instanceof HTMLDetailsElement) step.open=true
      step.focus({preventScroll:true})
      step.scrollIntoView({behavior:'instant'})
    }else positionTopic(current)
  },[chapter,current,key,hash])
  // Keep old docs.html#topic and #release/version bookmarks working.
  const legacy=hash.slice(1)
  if(legacy && chapters.some(([id])=>id===legacy.split('/')[0]))
    return <Navigate replace to={docsPath(legacy)}/>
  const navigation=<div className="doc-rail">
    {mobile && <div className="rail-top">
      <BookOpen size={18}/> Documentation
      <button aria-label="Close docs menu" onClick={close}><X size={20}/></button>
    </div>}
    <DocumentationNav current={chapter[0]} input={search} onSelect={close} visible={mobile?open:!collapsed}/>
    <div className="rail-footer">
      <Link to="/playground/"><SquareTerminal size={16}/>Playground<ChevronRight size={15}/></Link>
      <a href={packageUrl} target="_blank" rel="noreferrer"><Package size={16}/>NuGet <span>v{releases[0].version}</span><ArrowUpRight size={15}/></a>
    </div>
  </div>
  const toggleLabel=collapsed?'Show sidebar':'Hide sidebar'
  return <>
    <a className="skip-link" href="#topic-title" onClick={e=>{e.preventDefault();document.getElementById('topic-title')?.focus()}}>Skip to documentation</a>
    <header className="mast docs-header">
      {mobile && <button className="mast-menu" aria-label="Open docs menu" aria-expanded={open}
        aria-controls="docs-menu" onClick={()=>reveal()}><Menu size={20}/></button>}
      <Brand/>
      <Link to="/docs/" className="docs-identity"><BookOpen size={18}/>Docs</Link>
      <HeaderActions docs theme={theme} onToggleTheme={toggleTheme}/>
    </header>
    <main className={'docs-layout'+(!mobile && collapsed?' is-collapsed':'')} id="documentation">
      {mobile?<dialog ref={drawer} id="docs-menu" className="docs-drawer" aria-label="Docs menu" onClose={()=>setOpen(false)}
        onClick={e=>{if(e.target===drawer.current)close()}}>{navigation}</dialog>:
        <aside>
          <button className="rail-toggle" aria-label={toggleLabel} title={toggleLabel}
            aria-expanded={!collapsed} aria-controls="docs-menu" onClick={()=>setCollapsed(!collapsed)}>
            {collapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}
          </button>
          <div id="docs-menu" hidden={collapsed}>{navigation}</div>
        </aside>}
      <article className="manual" key={chapter[0]} aria-labelledby="topic-title">
        <div className="doc-trail"><Link to="/docs/">Docs</Link><ChevronRight size={14}/>{chapter[1]}</div>
        <h1 id="topic-title" tabIndex={-1}>{chapter[1]}</h1>
        <div className="doc-columns">
          <Topic id={chapter[0]} route={current}/>
          <TopicQuestions key={hash.startsWith('#question-')?key:chapter[0]} topic={chapter[0]} title={chapter[1]} hash={hash}/>
        </div>
        <DocFeedback key={current} title={chapter[1]} route={current}/>
        <TopicNavigation chapter={chapter}/>
      </article>
    </main>
  </>
}
