import { lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Download, FileCode2, RotateCcw, SlidersHorizontal, Terminal } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { SourceCode } from './SourceCode'
import { Mark } from '../sections/Stacks'
import { frontendDemos, frontendStackNames } from '../data/content'
import { initialSetup, replaceDraft, restoreDraft, type generateConfig, type WorkflowState } from '../configuration'
import type { StackControl } from '../types'
import '../generator.css'

const YamlValidator=lazy(()=>import('./YamlValidator'))

type SetupProps = StackControl & {
  state: WorkflowState
  setState: (next:WorkflowState)=>void
  config: ReturnType<typeof generateConfig>
}
export function ConfigExample({stackName,setStackName,state,setState,config}:SetupProps) {
  const {errors, yaml, launch} = config
  const {setup,draft,previous} = state
  const setSetup=(next:typeof setup)=>setState({...state,setup:next})
  const validating=useLocation().hash==='#validate'
  function field(key:Exclude<keyof typeof setup, 'watch'>, name:string, placeholder:string) {
    const port = key.endsWith('Port')
    return <label className="setup-field">
      {name}
      <input aria-label={name} value={setup[key]} placeholder={placeholder} maxLength={port ? 6 : 300}
        inputMode={port ? 'numeric' : 'text'} spellCheck={false} autoComplete="off"
        onChange={e=>setSetup({...setup,[key]:e.target.value})}
        aria-invalid={!!errors[key]} aria-describedby={errors[key] ? key + '-error' : undefined}/>
      {errors[key] && <small id={key + '-error'}>{errors[key]}</small>}
    </label>
  }
  return <div className="config-example" id="config">
    <nav id="validate" className="config-mode" aria-label="Configuration tools">
      <Link to="/#config" aria-current={!validating?'location':undefined}>Config builder</Link>
      <Link to="/#validate" aria-current={validating?'location':undefined}>YAML validator</Link>
    </nav>
    {validating ? <Suspense fallback={<div className="config-example-heading yaml-loading">Loading editor…</div>}>
      <YamlValidator text={draft??yaml} edit={text=>setState({...state,draft:text})}
        useBuilder={yaml && draft!==undefined ? ()=>setState({setup,...replaceDraft(state)}) : undefined}
        restore={previous!==undefined ? ()=>setState({setup,...restoreDraft(state)}) : undefined}/>
    </Suspense> : <>
    <div className="config-example-heading">
      <div className="setup-toolbar">
        <h3>Choose your frontend</h3>
        <button type="button" onClick={()=>{setSetup(initialSetup); setStackName('React')}}><RotateCcw size={13}/> Reset</button>
      </div>
      <div className="config-stack-tabs" role="group" aria-label="Frontend config example">
        {frontendStackNames.map(name => <button key={name} type="button" aria-pressed={name===stackName}
          className={name.toLowerCase()} onClick={()=>setStackName(name)}>
          <Mark name={name.toLowerCase()}/>{name}
        </button>)}
      </div>
      <details className="folders">
        <summary><SlidersHorizontal size={16}/> Project folders and ports</summary>
        <div className="setup-pair">
          {field('backend','ASP.NET Core folder',initialSetup.backend)}
          {field('frontend',stackName + ' folder',initialSetup.frontend)}
        </div>
        {field('project','API project file (optional)','Store.Api.csproj')}
        <div className="setup-pair">
          {field('apiPort','API port','e.g. 5083')}
          {field('clientPort',stackName + ' port','e.g. ' + new URL(frontendDemos[stackName].url).port)}
        </div>
        <span className="setup-hint">Leave ports blank to use your project settings. A custom API port binds to HTTP on localhost.</span>
      </details>
      <label className="setup-watch">
        <input type="checkbox" checked={setup.watch} onChange={e=>setSetup({...setup, watch:e.target.checked})}/>
        Enable .NET Hot Reload on launch
      </label>
    </div>
    {yaml ? <>
      <div className="config-example-code">
        <div className="config-example-file">
          <span className="flex items-center gap-2"><FileCode2 size={16}/>devrunner.yaml</span>
          <div className="flex gap-1 items-center">
            <a download="devrunner.yaml" aria-label="Download devrunner.yaml" title="Download devrunner.yaml"
              href={'data:text/yaml;charset=utf-8,'+encodeURIComponent(yaml)}><Download size={17}/></a>
            <CopyButton key={yaml} text={yaml} label="Copy YAML configuration" compact/>
          </div>
        </div>
        <pre tabIndex={0} aria-label="Generated YAML"><SourceCode path="devrunner.yaml" text={yaml.trimEnd()} numbered/></pre>
      </div>
      <div className="setup-launch">
        <span>Save the file in your project root, then run</span>
        <div><Terminal size={16}/><code>{launch}</code><CopyButton key={launch} text={launch} label="Copy launch command" compact/></div>
      </div>
    </> : <div className="setup-invalid" role="alert">Check your project file and ports before exporting the configuration.</div>}
    </>}
  </div>
}
