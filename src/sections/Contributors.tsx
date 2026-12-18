import { useState } from 'react'
import { ArrowUpRight, Github, Linkedin } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'

const people = [
  {name:'Tanish Gupta', initials:'TG', linkedin:'tanish-gupta09', github:'Tanish15-gif', avatar:205405399, role:'Creator & maintainer'},
  {name:'Lakshmana Pandian', initials:'LP', linkedin:'lakshmana-pandian', github:'lakshpandya27', avatar:138810697, role:'Contributor'},
]

function Person({name,initials,linkedin,github,avatar,role}:typeof people[number]) {
  const [missing,setMissing] = useState(false)
  return <article>
    <span className="avatar" aria-hidden="true">
      {missing ? initials : <img loading="lazy" alt="" width="60" height="60" referrerPolicy="no-referrer"
        src={'https://avatars.githubusercontent.com/u/'+avatar+'?s=144&v=4'} onError={()=>setMissing(true)}/>}
    </span>
    <div><h3>{name}</h3><p>{role}</p></div>
    <div className="socials">
      <a href={'https://github.com/'+github} target="_blank" rel="noreferrer" aria-label={name+' on GitHub'} title="GitHub"><Github size={19}/></a>
      <a href={'https://www.linkedin.com/in/'+linkedin+'/'} target="_blank" rel="noreferrer" aria-label={name+' on LinkedIn'} title="LinkedIn"><Linkedin size={18}/></a>
    </div>
  </article>
}
export function Contributors() {
  return <section className="section community" id="contributors" aria-labelledby="contributors-title">
    <div className="page-width">
      <div className="section-intro">
        <SectionHeading id="contributors-title" eyebrow="Contributors" title={<>Built in the <span>open.</span></>}/>
        <a className="text-link" href="https://github.com/Tanish15-gif/netreact-devrunner/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">
          <Github size={18}/> Contribution guide <ArrowUpRight size={16}/>
        </a>
      </div>
      <div className="people grid gap-5 md:grid-cols-2">{people.map(person=><Person key={person.github} {...person}/>)}</div>
    </div>
  </section>
}
