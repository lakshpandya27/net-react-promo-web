import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, BookOpen, Check, ChevronRight, FileCode2, Download, FolderSearch, SlidersHorizontal, Play, Keyboard, LifeBuoy, Tag } from 'lucide-react'
import { Header } from './components/Header'
import { CopyButton } from './components/CopyButton'
import { useTheme } from './hooks/useTheme'
import { shortcuts } from './sections/Features'
import './index.css'
import './lower.css'
import './site.css'
import './layout.css'

const symbols = [Download,FolderSearch,SlidersHorizontal,Play,Keyboard,LifeBuoy,Tag]
const chapters = [
  ['install','Installation'],['detection','Project detection'],['configuration','Configuration'],
  ['launch','Running services'],['shortcuts','Keyboard shortcuts'],['troubleshooting','Troubleshooting'],['release','Release notes']
]
const backends = ['Store.Api','Orders.Api']
const frontends = ['web','admin','mobile']

function Code({text}:{text:string}) {
  return <div className="doc-code"><pre>{text}</pre><CopyButton text={text} compact label={'Copy '+text.split('\n')[0]}/></div>
}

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
  return <div className="pick-example">
    <div className="pair-inputs">
      {group('Backend',backends,api,chooseApi)}
      {group('Frontend',frontends,client,chooseClient)}
    </div>
    <div className="pair-title"><FileCode2 size={16}/>devrunner.yaml</div>
    <Code key={yaml} text={yaml}/>
  </div>
}

function Docs(){
  const { theme,toggleTheme }=useTheme()
  const [current,setCurrent]=useState(()=>location.hash.slice(1))
  const chapter=chapters.find(([id])=>id===current) ?? chapters[0]
  useEffect(()=>{
    function changeTopic(){
      setCurrent(location.hash.slice(1))
      window.scrollTo({top:0,behavior:'instant'})
    }
    window.addEventListener('hashchange',changeTopic)
    return ()=>window.removeEventListener('hashchange',changeTopic)
  },[])
  useEffect(()=>{document.title=chapter[1]+' · NetReact Docs'},[chapter])
  return <>
    <a className="skip-link" href={'#'+chapter[0]} onClick={e=>{e.preventDefault();document.getElementById('topic-title')?.focus()}}>Skip to documentation</a>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main className="docs-layout page-width" id="documentation">
      <aside>
        <div className="doc-caption"><BookOpen size={17}/> Docs <span>v0.7.3</span></div>
        <nav aria-label="Documentation">
          {chapters.map(([id,title],index)=>{
            const Icon=symbols[index]
            return <a key={id} href={'#'+id} aria-current={id===chapter[0]?'location':undefined}><Icon size={17}/>{title}</a>
          })}
        </nav>
        <a className="text-link" href="./playground.html">Open playground <ChevronRight size={15}/></a>
      </aside>
      <article className="manual" key={chapter[0]} aria-labelledby="topic-title">
        <div className="doc-trail"><BookOpen size={15}/> NetReact Docs <ChevronRight size={14}/> {chapter[1]}</div>
        <h1 id="topic-title" tabIndex={-1}>{chapter[1]}</h1>
        {chapter[0]==='install' && <section>
          <p>Install the .NET 10 or 11 SDK for NetReact, the SDK and runtime required by your API, and the Node.js and npm versions your frontend uses.</p>
          <Code text={'dotnet tool install -g NetReact.DevRunner\nnetreact --version'}/>
          <p>Open the folder containing both projects. These examples assume a web API under <code>src/Store.Api</code> and a Vite frontend under <code>web</code>.</p>
          <Code text="netreact init"/>
        </section>}
        {chapter[0]==='detection' && <section>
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
        {chapter[0]==='configuration' && <section>
          <p>Review <code>devrunner.yaml</code> before launching. Each key under <code>services</code> names a process. Its <code>workingDirectory</code> starts at the folder containing the YAML file. Match the folder’s capitalization.</p>
          <p>The CLI runs <code>command</code> with the ordered list in <code>args</code>. The selected backend uses <code>--project</code> to identify the exact project file. If your API exposes a health endpoint, an optional <code>readyUrl</code> marks it ready after an HTTP 2xx response.</p>
          <p>If detection misses a project, replace the fallback directory marked “check this path” and verify the launch command. An existing YAML file is never overwritten by <code>init</code>.</p>
          <a className="text-link" href="./#workflow">Customize and download YAML <ArrowUpRight size={15}/></a>
        </section>}
        {chapter[0]==='launch' && <section>
          <p>Install the dependencies in the frontend you chose. For the web example, run these commands from the app root.</p>
          <Code text={'npm install --prefix ./web\nnetreact doctor\nnetreact start'}/>
          <p>Check that both services appear in the NetReact tab. The service tabs show individual logs. Type <code>restart backend</code> in NetReact to restart just the API.</p>
          <h3>Hot Reload</h3>
          <p>For supported C# edits, start a new session with .NET watch enabled.</p>
          <Code text="netreact start --watch"/>
          <p>Use <code>netreact start --plain</code> for labeled output without interactive tabs.</p>
          <a className="text-link" href="./#commands">Browse commands <ArrowUpRight size={15}/></a>
        </section>}
        {chapter[0]==='shortcuts' && <section>
          <dl className="rules">{shortcuts.map(([key,action])=><div key={key}><dt><kbd>{key}</kbd></dt><dd>{action}</dd></div>)}</dl>
        </section>}
        {chapter[0]==='troubleshooting' && <section>
          <h3>Missing configuration</h3><p>Run <code>netreact --info</code> to see the expected path. Open the app root or pass <code>--config ./configs/dev.yaml</code> to start, validate or doctor.</p>
          <h3>Missing npm script</h3><p>Check the frontend folder and its scripts in <code>package.json</code>. Run <code>netreact doctor</code> again. If PowerShell blocks npm.ps1, use <code>npm.cmd</code> in your terminal.</p>
          <h3>A port is busy or no URL appears</h3><p>Read the service log for the requested port and startup errors. Close the conflicting app or change the port in your project. Use the actual address printed by the service.</p>
        </section>}
        {chapter[0]==='release' && <section>
          <h3>Version 0.7.3</h3>
          <p>The Services panel reports recognized warnings and errors per service, with compact counts in narrow terminals. When space allows, it shows the latest diagnostic. Expo projects have a dedicated log tab.</p>
          <p>Close running sessions before updating the global tool.</p>
          <Code text="dotnet tool update --global NetReact.DevRunner"/>
          <a className="text-link" href="https://www.nuget.org/packages/NetReact.DevRunner#versions-body-tab" target="_blank" rel="noreferrer">Versions on NuGet <ArrowUpRight size={16}/></a>
        </section>}
      </article>
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Docs/></StrictMode>)
