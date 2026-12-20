import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Columns2, SquareTerminal } from 'lucide-react'
import { ErrorGuide } from './components/ErrorGuide'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { useTheme } from './hooks/useTheme'

const comparison=[
  ['Start the stack','Open two shells and start each project in its folder.','Run netreact start from the project root after setup.'],
  ['Find a project','Choose the .csproj and the folder with package.json.','Run netreact init and choose from detected matches.'],
  ['Trace an error','Switch windows and search each terminal’s scrollback.','Switch tabs with the arrow keys. Press / to filter a log.'],
  ['Restart the API','Return to the backend shell and rerun its command.','Type restart backend in the NetReact tab. The frontend stays up.'],
  ['Check the ports','Read each server’s startup output.','Press Ctrl+U to see the detected addresses together.'],
  ['Stop everything','Stop each process in its own shell.','Press Ctrl+C once to end the session.']
]

export function WhyPage(){
  const {theme,toggleTheme}=useTheme()
  return <>
    <a className="skip-link" href="#why">Skip to content</a>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main className="why-page page-width" id="why">
      <section className="why-intro">
        <div>
          <p className="eyebrow">Errors &amp; fixes</p>
          <h1>The API crashed.<br/><span>React is fine.</span></h1>
          <p>Your browser shows a failed request. Check which service stopped, read its log and restart just the API. Keep your frontend session open.</p>
          <Link to="/playground/?scenario=crash" className="button button-primary">Practice recovery <ArrowRight size={17}/></Link>
        </div>
        <figure className="why-console">
          <figcaption><SquareTerminal size={17}/> NetReact <span>Example session</span></figcaption>
          <div>
            <p>› status</p>
            <div><span>ASP.NET Core</span><b>Exited (1)</b></div>
            <div><span>React</span><em>Running</em></div>
            <p>› restart backend</p>
            <small>Building Store.Api.csproj…</small>
            <small>Listening on http://localhost:5083</small>
            <div><span>ASP.NET Core</span><em>Running</em></div>
            <div><span>React</span><em>Running</em></div>
          </div>
        </figure>
      </section>
      <ErrorGuide/>
      <section aria-labelledby="compare-title">
        <h2 id="compare-title">A day with two dev servers</h2>
        <p>Both workflows run your usual .NET and npm commands. NetReact brings their output and controls together in one terminal.</p>
        <div className="why-table">
          <div><strong>Task</strong><strong><Columns2 size={18}/> Separate terminals</strong><strong><SquareTerminal size={18}/> NetReact</strong></div>
          {comparison.map(([task,manual,tool])=><div key={task}>
            <strong>{task}</strong>
            <p><span>Separate terminals</span>{manual}</p>
            <p><span>NetReact</span>{tool}</p>
          </div>)}
        </div>
        <p>Working on one service? Its own terminal may be enough. NetReact is most useful when you regularly run both projects and need to see how they interact.</p>
        <Link className="text-link" to="/#workflow">Set up your first session <ArrowRight size={16}/></Link>
      </section>
    </main>
    <Footer/>
  </>
}

export function NotFound(){
  const {theme,toggleTheme}=useTheme()
  const {pathname}=useLocation()
  return <>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main className="lost-page">
      <div>
        <p className="eyebrow">HTTP 404</p>
        <h1>Page not found<span>.</span></h1>
        <pre><span>$</span> netreact <span>→</span> {pathname}</pre>
        <p>We couldn’t find that page. Search the site or pick a starting point.</p>
        <Link className="button button-primary" to="/">Back home <ArrowRight size={16}/></Link>
        <Link className="text-link" to="/docs/">Read the docs <ArrowRight size={16}/></Link>
      </div>
    </main>
  </>
}
