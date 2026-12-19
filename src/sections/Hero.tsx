import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronRight, ArrowDown } from 'lucide-react'
import { CopyButton } from '../components/CopyButton'
import { Waves } from '../components/Waves'

export function Hero() {
  const install = 'dotnet tool install -g NetReact.DevRunner'
  const hero = useRef<HTMLElement>(null)
  useEffect(() => {
    const section = hero.current!
    // Let a tall hero scroll far enough to show its last link before pinning.
    const observer = new ResizeObserver(() => {
      section.style.setProperty('--hero-height', section.offsetHeight + 'px')
    })
    observer.observe(section, { box: 'border-box' })
    return () => observer.disconnect()
  }, [])

  return <section ref={hero} className="hero-section" aria-labelledby="hero-title">
    <Waves />
    <div className="hero-copy relative text-center">
      <a className="release-link" href="https://www.nuget.org/packages/NetReact.DevRunner/0.7.3" target="_blank" rel="noreferrer">
        <span className="dot"/> v0.7.3 <i/> Available on NuGet <ChevronRight size={14}/>
      </a>
      <h1 id="hero-title">Your full stack.<br/><span>One terminal.</span></h1>
      <p>NetReact finds your ASP.NET Core API and React, Angular, or Expo<br className="wide-break"/> frontend automatically. Start both with one command.</p>
      <div className="hero-actions flex justify-center items-center">
        <a href="#workflow" className="button button-primary">Get started <ArrowRight size={18}/></a>
        <div className="install-snippet">
          <span aria-hidden="true">$</span>
          <code>{install}</code>
          <CopyButton text={install} label="Copy install command" compact/>
        </div>
      </div>
    </div>
    <a className="see-workflow" href="#problem">See how it works <ArrowDown size={16}/></a>
  </section>
}
