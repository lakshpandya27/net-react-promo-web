import { lazy, Suspense } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import '../components/service-orbit.css'

// Three.js is loaded only when this section is rendered, so the hero stays light.
const Orbit = lazy(() => import('../components/ServiceOrbit'))

export function ServiceOrbit() {
  return <section className="section" id="orbit" aria-labelledby="orbit-title">
    <div className="page-width">
      <SectionHeading id="orbit-title" eyebrow="Live preview" title={<>One terminal. <span>Every service.</span></>}
        description="Click a service to stop or start it and watch the terminal update." />
      <Suspense fallback={<div className="orbit-canvas" aria-hidden="true" />}><Orbit /></Suspense>
    </div>
  </section>
}
