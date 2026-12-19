import { useRef, useState } from 'react'
import { ArrowUpRight, Github, Maximize2, X } from 'lucide-react'
import repository from '../assets/netreact-repository.png'
import forkForm from '../assets/netreact-create-fork.png'
import { CopyButton } from '../components/CopyButton'

const repo = 'https://github.com/Tanish15-gif/netreact-devrunner'
const checks = [
  'dotnet restore NetReact.DevRunner.slnx',
  'dotnet build NetReact.DevRunner.slnx -c Release --no-restore',
  'dotnet run --project src/NetReact.DevRunner.Cli -f net11.0 -c Release --no-build -- --help',
].join('\n')

function Commands({text}:{text:string}) {
  return <div className="git-commands">
    {text.split('\n').map((command,i)=>
      <div className="doc-code" key={i}>
        <span aria-hidden="true">$</span>
        <pre>{command}</pre>
        <CopyButton text={command} compact label={'Copy '+command}/>
      </div>)}
  </div>
}

const forkSteps = [
  {
    title: 'Find the Fork button', src: repository,
    alt: 'NetReact on GitHub. Fork is between Unwatch and Starred in the top right.',
    hint: <>Open NetReact on GitHub and click <strong>Fork</strong> next to the star button. Try the highlighted button below to jump to the form preview.</>,
    url: repo, link: 'Open repository',
  },
  {
    title: 'Create your fork', src: forkForm,
    alt: 'GitHub’s new fork form with the Owner field and the green Create fork button at the bottom right.',
    hint: <>Choose your account under <strong>Owner</strong>, keep the name <code>netreact-devrunner</code> and select <strong>Create fork</strong>.</>,
    url: repo+'/fork', link: 'Open fork form',
  },
]

function ForkPreview({step}:{step:0|1}){
  const dialog=useRef<HTMLDialogElement>(null)
  const current=forkSteps[step]
  // Keep the annotations in the original screenshot coordinates at every zoom level.
  function screenshot(interactive=false){
    return <span className={'fork-shot '+(step===0?'repository-shot':'form-shot')}>
      <img src={current.src} alt={current.alt} loading="lazy"/>
      <svg aria-hidden="true" viewBox={step===0?'0 0 1655 900':'0 0 962 722'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {step===0 ? <>
          <rect x="1255" y="15" width="121" height="49" rx="10"/>
          <path d="M1094 92 Q1198 102 1241 46 M1214 51 L1241 46 L1236 72" strokeWidth="7"/>
        </> : <>
          <rect x="788" y="653" width="135" height="54" rx="11"/>
          <path d="M650 668 Q696 708 774 678 M751 668 L774 678 L760 699" strokeWidth="6"/>
        </>}
      </svg>
      {interactive && step===0 && <a href="#create-fork" className="fork-target"
        aria-label="Preview the Create fork form" title="Preview the Create fork form"/>}
    </span>
  }
  return <>
    <div className="fork-heading">
      <h2 id={step===0?'find-fork':'create-fork'} tabIndex={-1}>{current.title}</h2>
      <a href={current.url} target="_blank" rel="noreferrer"><Github size={15}/>{current.link}<ArrowUpRight size={14}/></a>
    </div>
    <p>{current.hint}</p>
    <div className={'fork-image '+(step===0?'fork-repository':'fork-form')}>
      <button className="fork-zoom" type="button" onClick={()=>dialog.current?.showModal()} aria-label={'Enlarge screenshot: '+current.title}>
        <span><Maximize2 size={15}/> Enlarge</span>
      </button>
      {screenshot(true)}
    </div>
    <dialog ref={dialog} className="fork-dialog" aria-label={current.title}
      onClick={event=>{if(event.target===dialog.current) dialog.current.close()}}>
      <header>
        <strong>{current.title}</strong>
        <button type="button" aria-label="Close screenshot" onClick={()=>dialog.current?.close()}><X size={20}/></button>
      </header>
      <div>{screenshot()}</div>
    </dialog>
  </>
}

export function ContributionGuide(){
  const [username,setUsername]=useState('')
  const valid = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username)
  const owner = valid ? username : 'YOUR-USERNAME'
  return <section className="contribution-guide">
    <p>Make your first pull request by improving a setup example in the NetReact README. You’ll need Git, a GitHub account and a text editor. Check the <a href={repo+'/issues'}>open issues</a> and <a href={repo+'/blob/main/CONTRIBUTING.md'}>contribution guidelines</a> first.</p>
    <ol className="contribution-steps">
      <li><ForkPreview step={0}/></li>
      <li>
        <ForkPreview step={1}/>
        <p>Check that your username appears before <code>netreact-devrunner</code> in your fork.</p>
        <p className="fork-owner">Own the repository? Start at <a href="#create-branch">step 4</a> in your existing clone. To practise forking, try GitHub’s <a href="https://github.com/octocat/Spoon-Knife" target="_blank" rel="noreferrer">Spoon-Knife example</a>.</p>
      </li>
      <li>
        <h2 id="clone-fork" tabIndex={-1}>Clone your fork</h2>
        <p>Cloning downloads your copy to your computer. Enter your GitHub username to fill in the command, or replace <code>YOUR-USERNAME</code> yourself. Start in your projects folder and run each command in order.</p>
        <label>GitHub username <input value={username} placeholder="YOUR-USERNAME" autoComplete="off" spellCheck={false}
          maxLength={39} aria-invalid={!!username&&!valid} onChange={e=>setUsername(e.target.value.trim())}/></label>
        {username && !valid && <p role="alert">Enter just the username, without an @ sign or a URL.</p>}
        <Commands text={'git clone https://github.com/'+owner+'/netreact-devrunner.git\ncd netreact-devrunner\ngit remote add upstream '+repo+'.git\ngit remote -v'}/>
        <p id="remotes" tabIndex={-1}><code>origin</code> should point to your fork. <code>upstream</code> should point to the original NetReact repository.</p>
      </li>
      <li>
        <h2 id="create-branch" tabIndex={-1}>Start a branch and make one change</h2>
        <p>From an up-to-date <code>main</code> branch, create a separate branch for this change.</p>
        <Commands text="git switch -c docs/clarify-setup"/>
        <p>Open <code>README.md</code>, improve one setup instruction, save it and preview the Markdown. Check exactly what changed.</p>
        <Commands text={'git diff -- README.md\ngit diff --check'}/>
      </li>
      <li>
        <h2>Check your work</h2>
        <p>For documentation, check the links and try any commands you edited. For CLI code, use the .NET 11 SDK to build from the repository root and check that the help screen opens.</p>
        <Commands text={checks}/>
      </li>
      <li>
        <h2>Commit and push your branch</h2>
        <p>Stage only the files you meant to edit. These commands save the README change and upload your branch to <code>origin</code>.</p>
        <Commands text={'git add README.md\ngit diff --cached\ngit commit -m "Clarify the NetReact setup steps"\ngit push -u origin docs/clarify-setup'}/>
      </li>
      <li>
        <h2 id="pull-request" tabIndex={-1}>Open a pull request</h2>
        <p>In the <a href={repo+'/pulls'} target="_blank" rel="noreferrer">original repository</a>, choose <strong>New pull request</strong> and <strong>compare across forks</strong>. A pull request asks the maintainers to review your change.</p>
        <dl className="rules">
          <div><dt>Base</dt><dd><code>Tanish15-gif/netreact-devrunner</code> on <code>main</code></dd></div>
          <div><dt>Head</dt><dd><code>{owner}/netreact-devrunner</code> on <code>docs/clarify-setup</code></dd></div>
        </dl>
        <p>Review the diff, click <strong>Create pull request</strong>, and explain what changed and how you tested it. Submit the request. If a reviewer asks for edits, commit and push to the same branch to update it.</p>
      </li>
    </ol>
    <p>More help from GitHub is available in <a href="https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo">Fork a repository</a> and <a href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork">Create a pull request from a fork</a>.</p>
  </section>
}
