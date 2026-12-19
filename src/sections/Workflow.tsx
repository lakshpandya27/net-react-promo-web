import { Link } from 'react-router-dom'
import type { StackControl } from '../types'
import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { ConfigExample } from '../components/ConfigExample'
import { CopyButton } from '../components/CopyButton'

const steps = [
  ['Install the CLI', 'Use the .NET 10 or 11 SDK. Install the Node.js and npm versions your frontend requires.', 'dotnet tool install -g NetReact.DevRunner'],
  ['Find your projects', 'From your app root, NetReact detects backend and frontend folders. If several match, choose one of each in the terminal. Review devrunner.yaml.', 'netreact init'],
  ['Check the setup', 'Replace ./frontend with your frontend folder. The doctor command checks paths, tools, and scripts.', 'npm install --prefix ./frontend\nnetreact doctor'],
  ['Launch both services', 'Press Ctrl+U to see their URLs. Press Ctrl+C to stop both services and exit.', 'netreact start'],
]
export function Workflow(stack:StackControl) {
  return <section className="section setup" id="workflow" aria-labelledby="workflow-title">
    <div className="page-width">
      <SectionHeading id="workflow-title" eyebrow="Quick start" title={<>Run your first <span>session.</span></>}/>
      <div className="split-layout">
        <ol>
          {steps.map(([name,description,command],i)=><li key={name}>
            <div className="number">0{i+1}</div>
            <div className="min-w-0">
              <h3>{name}</h3><p>{description}</p>
              <div className="step-command"><pre>{command}</pre><CopyButton text={command} compact label={'Copy step '+(i+1)}/></div>
            </div>
          </li>)}
        </ol>
        <div className="config-area">
          <ConfigExample {...stack}/>
          <p>Paths start from the folder containing <code>devrunner.yaml</code>. Match the capitalization on disk and review the commands before starting.</p>
          <Link className="text-link" to="/docs/configuration/" target="_blank" rel="noreferrer">Configuration reference <ArrowUpRight size={16}/></Link>
        </div>
      </div>
    </div>
  </section>
}
