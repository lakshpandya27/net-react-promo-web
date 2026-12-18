import { useState } from 'react'
import { Download, Folder } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { frontendDemos, frontendStackNames } from '../data/content'
import type { StackControl } from '../types'

// JSON string quoting also escapes quotes, backslashes and control characters in YAML.
function directory(value:string, fallback:string) {
  return JSON.stringify(value.trim() || fallback)
}

export function ConfigExample({stackName,setStackName}:StackControl) {
  const [backend,setBackend] = useState('./Backend')
  const [frontend,setFrontend] = useState('./frontend')
  const config = [
    'version: 1',
    'services:',
    '  backend:',
    '    workingDirectory: '+directory(backend,'./Backend'),
    '    command: dotnet',
    '    args: [run]',
    '  frontend:',
    '    workingDirectory: '+directory(frontend,'./frontend'),
    '    command: npm',
    '    args: '+frontendDemos[stackName].args,
  ]
  const yaml = config.join('\n')+'\n'
  return <div className="config-example">
    <div className="config-example-heading">
      <p className="eyebrow">Configuration builder</p>
      <h3>Choose your frontend</h3>
      <div className="config-stack-tabs" role="group" aria-label="Frontend config example">
        {frontendStackNames.map(name => <button key={name} type="button" aria-pressed={name===stackName}
          onClick={()=>setStackName(name)}>{name}</button>)}
      </div>
      <details className="folders">
        <summary><Folder size={16}/> Customize project folders</summary>
        <label>ASP.NET Core folder<input value={backend} placeholder="./Backend" maxLength={300}
          onChange={e=>setBackend(e.target.value)} spellCheck="false"/></label>
        <label>{stackName} folder<input value={frontend} placeholder="./frontend" maxLength={300}
          onChange={e=>setFrontend(e.target.value)} spellCheck="false"/></label>
      </details>
    </div>
    <div className="config-example-code">
      <div className="config-example-file">
        <span>devrunner.yaml</span>
        <div className="flex gap-1 items-center">
          <a download="devrunner.yaml" aria-label="Download devrunner.yaml" title="Download devrunner.yaml"
            href={'data:text/yaml;charset=utf-8,'+encodeURIComponent(yaml)}><Download size={17}/></a>
          <CopyButton key={yaml} text={yaml} label="Copy YAML configuration" compact/>
        </div>
      </div>
      <pre><code>{config.map((line,index)=><span key={index}>
        <span className="config-line-number" aria-hidden="true">{index+1}</span>{line}
      </span>)}</code></pre>
    </div>
  </div>
}
