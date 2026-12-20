import { Link } from 'react-router-dom'
import { ArrowRight, Layers, TerminalSquare } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'

export function ProblemSolution() {
  return (
    <section className="page-width section comparison" id="problem" aria-labelledby="problem-title">
      <SectionHeading id="problem-title" eyebrow="The problem" title={<>Which terminal <span>has the error?</span></>} />
      <p className="comparison-intro">Your app stops responding. Is the API down, did the frontend build fail, or are you looking at yesterday’s logs?</p>
      <div className="comparison-pair">
        <figure>
          <div className="scene" role="img" aria-label="A developer hunting for errors across three overlapping terminal windows" />
          <figcaption>
            <h3><Layers/> Separate terminals</h3>
            <p>Start each server in its own folder, switch windows to compare logs, then track down the process that needs a restart.</p>
          </figcaption>
        </figure>
        <figure>
          <div className="scene" role="img" aria-label="The same developer checking two running services in one console" />
          <figcaption>
            <h3><TerminalSquare/> With NetReact</h3>
            <p>Start both services together. See their URLs and error counts, search each log, and restart just the service that failed.</p>
          </figcaption>
        </figure>
      </div>
      <div className="comparison-link flex flex-wrap gap-x-8">
        <Link className="text-link" to="/playground/?scenario=crash"><TerminalSquare size={17}/> Recover a crashed API</Link>
        <Link className="text-link" to="/why/">See how to recover from a crash <ArrowRight size={16}/></Link>
      </div>
    </section>
  )
}
