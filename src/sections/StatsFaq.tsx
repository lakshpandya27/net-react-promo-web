import { Link } from 'react-router-dom'
import { ArrowUpRight, Plus } from 'lucide-react'
import { faqItems } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'

export function StatsFaq() {
  return <section className="section faq-layout page-width" id="faq" aria-labelledby="faq-title">
    <div>
      <SectionHeading id="faq-title" eyebrow="FAQ" title={<>Common<br/><span>questions.</span></>}/>
      <Link className="text-link" to="/docs/troubleshooting/" target="_blank" rel="noreferrer">Troubleshooting guide <ArrowUpRight size={16}/></Link>
    </div>
    <div className="faq-list">
      {faqItems.map(({question,answer})=><details name="questions" key={question}>
        <summary>{question}<Plus size={19}/></summary><p>{answer}</p>
      </details>)}
    </div>
  </section>
}
