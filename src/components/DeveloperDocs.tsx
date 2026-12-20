import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronRight, FileCode2, Search, SquareTerminal, X } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { SourceCode } from './SourceCode'
import { Mark } from '../sections/Stacks'
import { generateConfig, initialSetup } from '../configuration'
import { frontendDemos } from '../data/content'
import { filterCommands, scopes } from '../data/cli'
import { docsPath } from '../routes'
import './developer-docs.css'
export { Internals } from './Internals'

export function DocCode({text}:{text:string}) {
  return <div className="doc-code">
    <pre>{text.startsWith('version:') ? <SourceCode path="devrunner.yaml" text={text}/> : text}</pre>
    <CopyButton text={text} compact label={'Copy '+text.split('\n')[0]}/>
  </div>
}

const guides = {
  react:{
    stack:'React',folder:'web',client:'Vite',script:'"dev": "vite"',
    detect:'NetReact looks for a dev script in package.json. In this project that script starts Vite.',
    output:'Open the Local address printed by Vite. Save a change to web/src/App.tsx and check that the browser updates.',
    issue:'Vite opens but API calls fail',
    fix:'Compare the API listening address with the proxy target in vite.config.ts or the API base URL used by your React app. Restart Vite if you change its environment file.'
  },
  angular:{
    stack:'Angular',folder:'web',client:'Angular CLI',script:'"start": "ng serve"',
    detect:'Keep angular.json next to package.json. NetReact uses the start script for an Angular workspace. For a workspace with several apps, name the target in that script, for example ng serve storefront.',
    output:'Open the address printed by ng serve. Edit an Angular component and check the Angular tab for compilation errors.',
    issue:'The wrong Angular app opens',
    fix:'The folder selects an Angular workspace. Its start script decides which app to serve. Check the project key under projects in angular.json and use it in the ng serve command.'
  },
  expo:{
    stack:'Expo',folder:'mobile',client:'Metro',script:'"start": "expo start"',
    detect:'NetReact looks for expo in dependencies or devDependencies and a start script in package.json. This example starts Metro for Expo Go.',
    output:'Open the project in Expo Go using the Metro address from your own session. The API has a separate HTTP address. The browser Playground only simulates this output.',
    issue:'The app opens but the phone cannot reach the API',
    fix:'On a physical phone, localhost refers to the phone. Check that the device can reach the development computer on a trusted network. Use the reachable API address in the app and test its health endpoint from the phone. A working Metro connection only confirms access to the bundle.'
  }
} as const

export function GuideLinks(){
  return <div className="guide-links">{Object.entries(guides).map(([id,{stack}])=>
    <Link key={id} to={docsPath(id)} className={id}><Mark name={id}/>{stack}<ChevronRight size={15}/></Link>
  )}</div>
}

export function FrameworkGuide({name}:{name:keyof typeof guides}){
  const guide=guides[name]
  const {folder,stack}=guide
  const demo=frontendDemos[stack]
  const config=generateConfig(stack,{...initialSetup,backend:'./src/Store.Api',frontend:'./'+folder,project:'Store.Api.csproj'})
  return <section className="developer-guide">
    <p>Run an existing ASP.NET Core API and {guide.client} together. Start in the folder that contains both projects after <Link className="underline" to="/docs/">installing NetReact</Link>.</p>
    <div className="guide-pair" data-doc-anchor id="guide-project" tabIndex={-1}>
      <div><Mark name="dotnet"/><div><strong>ASP.NET Core</strong><p>src/Store.Api/Store.Api.csproj</p></div></div>
      <div className={name}><Mark name={name}/><div><strong>{stack}</strong><p>{folder}/package.json</p></div></div>
    </div>
    <p>{guide.detect} Check the entry under <code>scripts</code> for <code>{guide.script}</code>.</p>
    <div data-doc-anchor id="guide-steps" tabIndex={-1}>
      <h2>Prepare the projects</h2>
      <p>Change the example folder names to match your repository. If you already have devrunner.yaml, skip the init command and review the file below.</p>
      <DocCode text={config.install+'\nnetreact init'}/>
      <p>If prompted, choose <code>Store.Api</code> and <code>{folder}</code>. Confirm that the API uses the web project and the frontend runs <code>{config.script}</code>.</p>
      <details className="guide-yaml" data-doc-anchor id="guide-yaml" tabIndex={-1}>
        <summary><FileCode2 size={16}/> Example devrunner.yaml <ChevronRight size={16}/></summary>
        <DocCode text={config.yaml}/>
      </details>
    </div>
    <div data-doc-anchor id="guide-output" tabIndex={-1}>
      <h2>Check the setup and start</h2>
      <p>Wait for “Service checks passed.” before starting. Press Ctrl+U in the dashboard to see the service addresses.</p>
      <DocCode text={'netreact doctor\nnetreact start'}/>
      <div className="guide-output">
        <strong><SquareTerminal size={16}/> Sample output</strong>
        <pre>ASP.NET Core   http://localhost:5083{'\n'}{demo.logs.join('\n')}</pre>
      </div>
      <p>{guide.output} Your addresses may differ. Press Ctrl+C to stop both services.</p>
    </div>
    <div data-doc-anchor id="guide-debug" tabIndex={-1}>
      <h2>{guide.issue}</h2>
      <p>{guide.fix}</p>
    </div>
    <Link className="text-link" to={'/playground/?stack='+name+'&choose=1'}>Try {stack} project selection in the Playground <ArrowRight size={16}/></Link>
  </section>
}

export function CliReference(){
  const {key}=useLocation()
  return <CommandList key={key}/>
}

function CommandList(){
  const [query,search]=useState('')
  const [scope,choose]=useState<typeof scopes[number]>('All')
  const rows=filterCommands(query,scope)
  return <section className="command-reference">
    <p>Run terminal commands from the project root. Once the interactive dashboard opens, switch to the NetReact tab to enter session commands.</p>
    <label className="docs-search">
      <Search size={17}/><input type="text" role="searchbox" aria-label="Filter commands" placeholder="Find a command or flag" value={query}
        onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')search('')}}/>
      {query && <button aria-label="Clear command search" onClick={()=>search('')}><X size={16}/></button>}
    </label>
    <div className="reference-scopes" role="group" aria-label="Command context">
      {scopes.map(mode=><button key={mode} aria-pressed={scope===mode} onClick={()=>choose(mode)}>{mode}</button>)}
      <span role="status">{rows.length} {rows.length===1?'result':'results'}</span>
    </div>
    {rows.map(row=><div className="reference-row" data-doc-anchor id={'cmd-'+row.id} tabIndex={-1} key={row.id}>
      <div><h2>{row.action}</h2><span>{row.scope}</span></div>
      <DocCode text={row.example}/>
      <p>{row.result}</p>
    </div>)}
    {!rows.length && <p>No matching commands. <button className="underline" onClick={()=>{choose('All');search('')}}>Show all commands</button></p>}
    <Link className="text-link" to="/docs/shortcuts/">Keyboard shortcuts <ArrowRight size={16}/></Link>
  </section>
}
