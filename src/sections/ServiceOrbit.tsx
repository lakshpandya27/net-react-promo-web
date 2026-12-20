import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import Orbit from '../components/ServiceOrbit'
import '../components/service-orbit.css'

export function ServiceOrbit() {
  return <section className="section page-width" id="orbit" aria-labelledby="orbit-title">
    <div className="section-intro">
      <SectionHeading id="orbit-title" eyebrow="Your stack in motion"
        title={<>One command. <span>Every service.</span></>}
        description="Select a logo to restart a service. Use the power buttons to stop or start it."/>
      <Link className="text-link" to="/docs/internals/#architecture">See how it works <ArrowRight size={17}/></Link>
    </div>
    <Orbit/>
  </section>
}
