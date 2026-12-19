import { useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Braces, CircleHelp, Download, FileCode2, FolderSearch,
  GitBranch, GitFork, GitPullRequest, Globe, Keyboard, ListFilter, MonitorDown, Network, Package,
  Play, RefreshCw, Search, SquareTerminal, Tag, Wrench, type LucideIcon,
} from 'lucide-react'
import type { chapters } from '../routes'
import { docsPath } from '../routes'

type TopicId = typeof chapters[number][0]
type Question = { question:string; answer:string; icon:LucideIcon; link:string; to:string }

const questions: Record<TopicId, Question[]> = {
  install: [
    { question:'Which SDK do I need?', icon:Download, link:'Check your setup', to:docsPath('troubleshooting'),
      answer:'Use .NET 10 or 11 for NetReact. Your API may need another SDK or runtime too. Run dotnet --list-sdks to see what’s installed.' },
    { question:'Where do I run init?', icon:FolderSearch, link:'Project detection', to:docsPath('detection'),
      answer:'Start in the folder that contains both projects. For src/Store.Api and web, run netreact init in their shared parent folder.' },
    { question:'Do I need Node.js?', icon:Package, link:'Run services', to:docsPath('launch'),
      answer:'Your frontend uses Node.js and npm. Install the version your project expects, then install its dependencies before starting both services.' },
    { question:'Can I try it first?', icon:SquareTerminal, link:'Open playground', to:'/playground/',
      answer:'Yes. Run netreact init in the browser playground, choose a sample API and run netreact start. The simulation leaves your computer untouched.' },
  ],
  detection: [
    { question:'How far does init look?', icon:FolderSearch, link:'Try detection', to:'#sample-projects',
      answer:'It checks the current folder and up to three levels below it. Hidden folders, dependencies and build output are skipped.' },
    { question:'What if I have two APIs?', icon:ListFilter, link:'Choose an API', to:'#sample-projects',
      answer:'Use the arrow keys and Enter to pick one. NetReact saves the selected project file so the next start uses the same API.' },
    { question:'How does it spot Expo?', icon:Search, link:'Try the mobile example', to:'#sample-projects',
      answer:'It looks for expo in dependencies or devDependencies and a start script in package.json. Choose mobile in the example to see the launch arguments.' },
    { question:'What if a folder is missed?', icon:FileCode2, link:'Edit the configuration', to:docsPath('configuration'),
      answer:'Inspect devrunner.yaml for a path marked “check this path”. Point it at the right folder, check the command and run netreact doctor.' },
  ],
  configuration: [
    { question:'Where do paths start?', icon:FolderSearch, link:'See a custom config', to:'#custom-config',
      answer:'Paths start in the folder containing the YAML file. In configs/dev.yaml, use ../src/Orders.Api to reach an API under the project root.' },
    { question:'Will init replace my file?', icon:FileCode2, link:'Try the playground', to:'/playground/',
      answer:'An existing devrunner.yaml is preserved. Edit it directly, or pass --config to try a second file without changing the first.' },
    { question:'What does readyUrl do?', icon:Globe, link:'Run services', to:docsPath('launch'),
      answer:'It gives NetReact an endpoint to check. A successful HTTP 2xx response tells the dashboard that the service is ready to handle requests.' },
    { question:'What goes in args?', icon:Braces, link:'See generated YAML', to:docsPath('detection')+'#sample-projects',
      answer:'Put each argument in order. For npm run dev, use npm as the command and [run, dev] as the argument list.' },
  ],
  launch: [
    { question:'Can I start only the API?', icon:Play, link:'Try in playground', to:'/playground/',
      answer:'Run netreact start backend after setup. Replace backend with frontend to launch just the client instead.' },
    { question:'When should I use watch?', icon:RefreshCw, link:'See Hot Reload', to:'#hot-reload',
      answer:'Use netreact start --watch while editing C#. The .NET watcher applies supported changes and may ask to restart for other edits.' },
    { question:'Can I combine the logs?', icon:SquareTerminal, link:'See plain mode', to:'#combined-logs',
      answer:'Add --plain for one labelled output stream. Session commands and tabs are unavailable in this mode. Press Ctrl+C to stop.' },
    { question:'How do I restart the API?', icon:RefreshCw, link:'View shortcuts', to:docsPath('shortcuts'),
      answer:'In the NetReact tab, run restart backend. The frontend keeps running while the API restarts.' },
  ],
  shortcuts: [
    { question:'How do I find an error?', icon:Search, link:'Troubleshoot startup', to:docsPath('troubleshooting'),
      answer:'Open the service log with the arrow keys. Press / and type part of the error message. Esc clears the filter and End returns to live output.' },
    { question:'What does Ctrl+D stop?', icon:Keyboard, link:'Try in playground', to:'/playground/',
      answer:'It toggles the selected service. On the API tab, press it once to stop the API and again to start it. Ctrl+C exits the whole session.' },
    { question:'Where are the URLs?', icon:Globe, link:'Run services', to:docsPath('launch'),
      answer:'Press Ctrl+U to see service addresses and diagnostics. If an address is missing, check the corresponding startup log.' },
    { question:'Can I build just one app?', icon:Wrench, link:'Try in playground', to:'/playground/',
      answer:'Choose its service tab and press Ctrl+B. From the NetReact tab, the same shortcut targets every service with a build command.' },
  ],
  troubleshooting: [
    { question:'Why is my config missing?', icon:FileCode2, link:'Check the path', to:'#missing-config',
      answer:'Run netreact --info to check where the CLI expects the file. Change to that project folder or provide a path with --config.' },
    { question:'Which npm script is missing?', icon:Package, link:'Check detection', to:docsPath('detection'),
      answer:'Look in package.json. The Vite example uses dev, while Angular and Expo use start. Match the YAML arguments to a script that exists.' },
    { question:'Why is there no URL?', icon:Globe, link:'Check the port', to:'#busy-port',
      answer:'A service can fail before it binds to a port. Check the first error in its log and see whether another process is using that port.' },
    { question:'How do I isolate a failure?', icon:CircleHelp, link:'Run services', to:docsPath('launch'),
      answer:'Run netreact doctor first. Then start only the failing service, for example netreact start backend --plain, to read its output on its own.' },
  ],
  release: [
    { question:'How do I check my version?', icon:Tag, link:'Installation', to:docsPath('install'),
      answer:'Run netreact --version in a terminal. Match the printed version to a release here to see what your installation supports.' },
    { question:'How do I update?', icon:Download, link:'Show update command', to:'#update-tool',
      answer:'Close active NetReact sessions, run the global update command and check netreact --version in a new terminal.' },
    { question:'Can I install an older release?', icon:Package, link:'Browse earlier versions', to:'#older-releases',
      answer:'Expand Install under a previous release to copy the version-specific command. For the complete package README, select its version number.' },
    { question:'When did Angular arrive?', icon:Tag, link:'Open v0.6.0', to:docsPath('release/0.6.0'),
      answer:'Version 0.6.0 added Angular CLI detection and a dedicated log tab for an Angular app running alongside ASP.NET Core.' },
  ],
  contribute: [
    { question: 'What is a fork?', icon: GitFork, link:'See step 1', to:'#find-fork',
      answer: 'A fork is your own copy of a repository on GitHub. You can push changes to your copy while the original stays untouched.' },
    { question: 'Why clone a fork?', icon: MonitorDown, link:'See step 3', to:'#clone-fork',
      answer: 'The fork lives on GitHub. Cloning downloads its files and history so you can edit and test NetReact on your computer.' },
    { question: 'What is upstream?', icon: Network, link:'See step 3', to:'#remotes',
      answer: 'Upstream is the name we give the original NetReact repository. Fetch updates from upstream and push your changes to origin, your fork.' },
    { question: 'Why use a branch?', icon: GitBranch, link:'See step 4', to:'#create-branch',
      answer: 'A branch keeps one change separate from main. You can review your edits and share just that work in a pull request.' },
    { question: 'What is a pull request?', icon: GitPullRequest, link:'See step 7', to:'#pull-request',
      answer: 'A pull request shows the difference between two branches. It lets maintainers review your changes and decide whether to merge them.' },
  ],
}

export function TopicQuestions({topic,title,hash=''}:{topic:TopicId;title:string;hash?:string}){
  const cards=questions[topic]
  const [{active,previous},setSlide]=useState(()=>({
    active:Math.max(0,cards.findIndex((_,i)=>hash==='#question-'+(i+1))),previous:-1
  }))
  const drag=useRef<{id:number;x:number;y:number}|null>(null)

  function select(index:number){
    if(index>=0 && index<cards.length && index!==active) setSlide({active:index,previous:active})
  }

  function grab(e:PointerEvent<HTMLDivElement>){
    if(!e.isPrimary || e.button!==0 || (e.target as Element).closest('a')) return
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY}
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function slide(e:PointerEvent<HTMLDivElement>){
    const start=drag.current
    if(!start || start.id!==e.pointerId) return
    const distance=e.clientX-start.x
    const edge=distance>0?active===0:active===cards.length-1
    e.currentTarget.style.setProperty('--drag',Math.max(-72,Math.min(72,distance*(edge ? .14 : .55)))+'px')
  }

  function release(e:PointerEvent<HTMLDivElement>){
    const start=drag.current
    if(!start || start.id!==e.pointerId) return
    drag.current=null
    e.currentTarget.style.removeProperty('--drag')
    const dx=e.clientX-start.x
    if(e.type==='pointerup' && Math.abs(dx)>38 && Math.abs(dx)>Math.abs(e.clientY-start.y)){
      select(active+(dx<0?1:-1))
    }
  }

  return <div className="topic-questions" role="region" aria-label={title+' questions'} aria-roledescription="carousel"
    onKeyDown={e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return
      e.preventDefault()
      const next=Math.max(0,Math.min(cards.length-1,active+(e.key==='ArrowRight'?1:-1)))
      select(next)
      e.currentTarget.querySelectorAll<HTMLButtonElement>('.question-controls div button')[next].focus({preventScroll:true})
    }}>
    <div className="question-stack" data-direction={previous<0?'initial':previous<active?'next':'previous'}
      onPointerDown={grab} onPointerMove={slide} onPointerUp={release} onLostPointerCapture={release}
      onPointerCancel={release} aria-live="polite" aria-atomic="true">
      {cards.map(({question,answer,link,to,icon:Icon},i)=>
        <div className="question-card" key={question} id={'question-'+(i+1)} tabIndex={-1} aria-hidden={active!==i}
          data-slide={i===active?'active':i===previous?'leaving':'hidden'}>
          <Icon size={19} aria-hidden="true"/>
          <h3>{question}</h3>
          <p>{answer}</p>
          <Link tabIndex={active===i?0:-1} to={to}>{link}<ArrowUpRight size={14}/></Link>
        </div>)}
    </div>
    <div className="question-controls">
      <button type="button" aria-label="Previous question" disabled={active===0} onClick={()=>select(active-1)}><ArrowLeft size={17}/></button>
      <div>
        {cards.map(({question},i)=><button key={question} type="button" aria-label={question}
          aria-current={i===active?'true':undefined} onClick={()=>select(i)}/>)}
      </div>
      <button type="button" aria-label="Next question" disabled={active===cards.length-1} onClick={()=>select(active+1)}><ArrowRight size={17}/></button>
    </div>
  </div>
}
