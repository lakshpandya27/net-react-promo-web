import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { scenarios, type Scenario } from '../playground'

const guide:Record<Scenario,[string,string]>={
  crash:['Process exited with code 1','Open the .NET log and read the exception above the exit message. In this sample a background worker lost its connection. Once the connection is available, run restart backend in the NetReact tab.'],
  port:['Address already in use','Another process is listening on the API port. Check the address in the .NET log. Stop the conflicting app or choose another port, then restart the backend.'],
  dependencies:['vite, ng or expo not found','The frontend has a start script but its local tools are missing. Run npm install in the folder containing package.json, then restart the frontend.'],
  compile:['Unexpected closing tag','A closing tag no longer matches its opening tag. Open the file named in the frontend log, correct the tag and save. The development server will try to rebuild the app.'],
  reload:['Unable to apply Hot Reload','The edit requires a new process. Answer y to restart the API with the change or n to keep the previous build running.']
}

export function ErrorGuide(){
  return (
    <section className="error-reasons" aria-labelledby="errors-title">
      <h2 id="errors-title">What caused the error?</h2>
      <p>Match a message from your log to a common cause, then try the fix in the Playground.</p>
      {(Object.keys(guide) as Scenario[]).map(id=><details key={id} id={`error-${id}`} name="error-guide" tabIndex={-1}>
        <summary><strong>{scenarios[id]}</strong> <code>{guide[id][0]}</code><ChevronDown size={18}/></summary>
        <p>{guide[id][1]}</p>
        <Link className="text-link" to={'/playground/?scenario='+id}>Practice in Playground <ArrowRight size={15}/></Link>
      </details>)}
    </section>
  )
}
