import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, Code2, Download, FileCode2, Flame, Play, SlidersHorizontal, Terminal } from 'lucide-react'
import { CopyButton } from '../components/CopyButton'
import { SectionHeading } from '../components/SectionHeading'
import { commandExamples } from '../data/content'

export const examples = [...commandExamples, {
  id:'session', label:'Session controls', title:'Control a running session',
  description:'Type these in the NetReact tab. Build may ask to stop a service first.',
  code:'status\nrestart backend\nbuild frontend\nhelp'
}, {
  id:'update',label:'Update',title:'Update the global tool',
  description:'Close running NetReact sessions before updating.',
  code:'dotnet tool update --global NetReact.DevRunner\nnetreact --version'
}]

const icons = [Play, Flame, FileCode2, Code2, SlidersHorizontal, Download]
export const hints:Record<string,string[]> = {
  quickstart:['Install the CLI','Detect projects','Check your setup','Launch both services'],
  watch:['Watch the API with the frontend','Watch just the API'],
  config:['Validate the file','Start this configuration'],
  commands:['Check dependencies','Run the frontend alone','Combine logs without tabs','Show runtime and paths','Print the installed version'],
  session:['Check service states','Restart the API','Build the frontend','List session commands'],
  update:['Fetch the latest stable release','Confirm the version']
}

export function Commands() {
  const [active,pick] = useState(examples[0])
  const session = active.id === 'session'
  const lines = active.code.split('\n').filter(line=>line && !line.startsWith('#'))
  return <section className="section page-width" id="commands" aria-labelledby="commands-title">
    <div className="section-intro">
      <SectionHeading id="commands-title" eyebrow="Command reference" title={<>Find the right <span>command.</span></>}/>
      <Link to="/docs/cli/" className="text-link">Full CLI reference <ArrowRight size={16}/></Link>
    </div>
    <div className="commands-window">
      <div className="command-tabs" role="group" aria-label="Command examples">
        {examples.map((example,index) => {
          const Icon = icons[index]
          return <button key={example.id} aria-pressed={example===active} onClick={()=>pick(example)}>
            <Icon size={17}/>{example.label}</button>
        })}
      </div>
      <div className="commands-editor" key={active.id} aria-live="polite">
        <div className="command-heading">
          <div><h3>{active.title}</h3><p>{active.description}</p></div>
          <span><Terminal size={16}/>{session ? 'NetReact tab' : 'Terminal'}</span>
        </div>
        <div className="examples">
          {lines.map((line,i)=>{
            const [first,...args]=line.split(' ')
            return <div className="command-line" key={line}>
              <code><span aria-hidden="true">{session ? '›' : '$'}</span><b>{first}</b>{args.map((arg,j)=>
                <span key={j} className={arg.startsWith('-')?'flag':''}>{' '+arg}</span>)}</code>
              <span className="command-description">{hints[active.id][i]}</span>
              <CopyButton text={line} label={'Copy '+line} compact/>
            </div>
          })}
        </div>
      </div>
    </div>
  </section>
}
