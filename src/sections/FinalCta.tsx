import { ArrowUpRight, Github } from 'lucide-react'

export function FinalCta() {
  return <section className="final-cta-section text-center relative isolate overflow-hidden" aria-labelledby="cta-title">
    <div className="final-cta-card page-width">
      <p className="eyebrow">500+ NuGet downloads</p>
      <h2 id="cta-title">One command. <span>Both services.</span></h2>
      <div className="flex flex-wrap justify-center items-center gap-6">
        <a className="button button-primary" href="https://www.nuget.org/packages/NetReact.DevRunner" target="_blank" rel="noreferrer">Get NetReact <ArrowUpRight size={18}/></a>
        <a className="text-link" href="https://github.com/Tanish15-gif/netreact-devrunner" target="_blank" rel="noreferrer"><Github size={18}/> Browse the source</a>
      </div>
    </div>
  </section>
}
