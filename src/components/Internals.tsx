import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, SquareTerminal } from 'lucide-react'
import { Mark } from '../sections/Stacks'
import { WorkflowDiagram } from '../sections/WorkflowDiagram'

const stages=[
  {name:'Launch',line:'$ netreact start',api:'PID 4210',web:'PID 4220',detail:'NetReact reads devrunner.yaml and starts one process per service. The operating system assigns each process a temporary identifier, or PID.'},
  {name:'API crash',line:'[backend] Exited with code 1.',api:'Failed',web:'PID 4220',detail:'The API exits with an error. The dashboard keeps the frontend running. Check the last lines in the API tab and fix the cause before restarting.'},
  {name:'Restart API',line:'› restart backend',api:'PID 4308',web:'PID 4220',detail:'The NetReact tab sends a restart request for backend. The new API gets a different PID. The frontend keeps its original PID and its in-memory state.'},
  {name:'Stop all',line:'Ctrl+C   Stopping services...',api:'Stopped',web:'Stopped',detail:'NetReact cancels pending readiness checks and requests shutdown. It waits for the managed processes to exit and forces remaining process groups to stop if needed.'}
]

function Process({api,status}:{api?:boolean;status:string}){
  const state=status.startsWith('PID')?'running':status.toLowerCase()
  return <div className="process" data-state={state}>
    <div>{api?<Mark name="dotnet"/>:<Mark name="react"/>}<strong>{api?'Store.Api':'React'}</strong></div>
    <span>{status}</span>
  </div>
}

const source='https://github.com/Tanish15-gif/netreact-devrunner/blob/5141423f1b22624b2c70864a5550f21db70ae11d/src/NetReact.DevRunner.'

export function Internals(){
  const [stage,setStage]=useState(stages[0])
  return <section className="internals">
    <WorkflowDiagram/>
    <h2>What happens when the API crashes?</h2>
    <p>Follow a local session through an API crash and recovery. Select a stage and watch which process IDs change. These are sample processes in an interactive terminal.</p>
    <div className="process-view">
      <div className="stage-picker" role="group" aria-label="Session stage">
        {stages.map(item=><button key={item.name} aria-pressed={item===stage} onClick={()=>setStage(item)}>{item.name}</button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="process-map">
          <div className="supervisor"><SquareTerminal size={18}/>NetReact</div>
          <div className="process-pair">
            <Process api status={stage.api}/><Process status={stage.web}/>
          </div>
        </div>
        <div className="process-output" key={stage.name}><samp>{stage.line}</samp><p>{stage.detail}</p></div>
      </div>
    </div>
    <Link className="text-link" to="/playground/?scenario=crash">Recover from a crash in the Playground <ArrowRight size={16}/></Link>
    <h2>How does a folder become a service?</h2>
    <p><code>netreact init</code> searches up to three folders deep for an ASP.NET Core web project and a supported npm script. If several match, you choose which pair to save. Later, <code>netreact start</code> reads those choices from YAML and resolves each working directory relative to that file.</p>
    <p>For a backend named <code>backend</code>, the runner launches dotnet with the saved arguments. For the frontend it runs the selected npm script in its own folder. The two processes can write output at the same time.</p>
    <div id="probe" data-doc-anchor tabIndex={-1}>
      <h2>Running and ready</h2>
      <p>A PID tells you the process started. The API may still be loading data. If you set <code>readyUrl</code> to an existing endpoint, the runner checks it for an HTTP 2xx response before reporting readiness. The probe runs alongside the other service.</p>
    </div>
    <h2>Where do log lines go?</h2>
    <p>NetReact reads standard output and standard error separately. It attaches the service name to each update so the dashboard can route a line to the correct tab. Use <code>/</code> in a service tab to search its retained output.</p>
    <h2>What changes in plain mode?</h2>
    <p>With <Link className="underline" to="/docs/cli/#cmd-plain">--plain</Link> or redirected input or output, NetReact prints labelled lines. When a service exits, NetReact stops the remaining services and returns the exit code. The independent recovery shown above requires the interactive dashboard.</p>
    <h2>Read the 0.7.3 source</h2>
    <div className="source-links">
      {['Cli/Commands/InitCommand.cs','Cli/Commands/StartCommand.cs','Infrastructure/ServiceRunner.cs','Cli/ServiceDashboard.cs'].map(file=>
        <a key={file} className="text-link" href={source+file} target="_blank" rel="noreferrer">{file.split('/').pop()} <ArrowUpRight size={14}/></a>)}
    </div>
  </section>
}
