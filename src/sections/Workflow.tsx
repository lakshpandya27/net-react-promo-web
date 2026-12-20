import { Link } from 'react-router-dom'
import { useEffect, useState, type ReactNode } from 'react'
import { generateConfig, readWorkflow, saveWorkflow } from '../configuration'
import type { StackControl } from '../types'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { ConfigExample } from '../components/ConfigExample'
import { CopyButton } from '../components/CopyButton'

export function Workflow(stack:StackControl) {
  const [state,setState]=useState(readWorkflow)
  useEffect(()=>saveWorkflow(state),[state])
  const config=generateConfig(stack.stackName, state.setup)
  const {install,frontend,script,launch}=config
  const steps: [string,ReactNode,string][] = [
    ['Install the CLI', 'Use the .NET 10 or 11 SDK. Install the Node.js and npm versions your frontend requires.', 'dotnet tool install -g NetReact.DevRunner'],
    ['Find your projects', <>Run init from your app root and select your API and {stack.stackName} app. To use custom builder settings, skip init and save the downloaded <code>devrunner.yaml</code> in the root.</>, 'netreact init'],
    ['Check the setup', install
      ? <>Install {stack.stackName} dependencies and check paths, tools and scripts from the app root in PowerShell or Bash.</>
      : <>Run <code>npm install</code> inside <code>{frontend}</code>, then return to the app root for this check.</>,
      install ? install+'\nnetreact doctor' : 'netreact doctor'],
    ['Launch both services', <>NetReact runs <code>{script}</code> for {stack.stackName}{state.setup.watch?' and starts the API with Hot Reload':''}. Press Ctrl+U for URLs and Ctrl+C to stop both services.</>, launch],
  ]
  return <section className="section setup" id="workflow" aria-labelledby="workflow-title">
    <div className="page-width">
      <SectionHeading id="workflow-title" eyebrow="Quick start" title={<>Run your first <span>session.</span></>}/>
      <div className="split-layout">
        <ol>
          {steps.map(([name,description,command],i)=><li key={name}>
            <div className="number">0{i+1}</div>
            <div className="min-w-0">
              <h3>{name}</h3><p>{description}</p>
              <div className="step-command"><pre>{command}</pre><CopyButton key={command} text={command} compact label={'Copy step '+(i+1)}/></div>
            </div>
          </li>)}
        </ol>
        <div className="config-area">
          <ConfigExample {...stack} state={state} setState={setState} config={config}/>
          <p>Paths start from the folder containing <code>devrunner.yaml</code>. Match the capitalization on disk and review the commands before starting.</p>
          <Link className="text-link" to="/docs/configuration/" target="_blank" rel="noreferrer">Configuration reference <ArrowUpRight size={16}/></Link>
        </div>
      </div>
    </div>
  </section>
}
