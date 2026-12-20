import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInView, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Download, Star, Tag, Users, Layers } from 'lucide-react'
import { Mark } from './Stacks'
import { people } from './Contributors'
import { packageUrl, releases } from '../data/releases'
import { stacks } from '../data/content'
import { repository } from '../githubStars'
import { usePackageStats, useStars } from '../hooks/useProjectMetrics'
import '../generator.css'

const github = 'https://github.com/' + repository
const snapshot = 771 // NuGet totalDownloads, 2026-12-18
const format = new Intl.NumberFormat('en-US')

function DownloadCount({value}:{value:number}) {
  const ref = useRef<HTMLElement>(null)
  const visible = useInView(ref,{once:true})
  const reduced = useReducedMotion()
  const [count, setCount] = useState(0)
  const previous = useRef(0)
  useEffect(()=>{
    if (!visible || reduced) return
    const start = performance.now()
    const from = previous.current
    let frame:number
    function tick(now:number) {
      const t = Math.min(1, Math.max(0, now-start)/850)
      previous.current = Math.round(value+(from-value)*(1-t)**3)
      setCount(previous.current)
      if(t<1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[value,visible,reduced])
  return <strong ref={ref}>
    <span aria-hidden="true">{format.format(reduced || !visible ? value : count)}</span>
    <span className="sr-only">{format.format(value)}</span>
  </strong>
}

export function DownloadMeter() {
  const total = usePackageStats()?.downloads
  const count = total ?? snapshot
  const marker = Math.max(1000,Math.ceil(count/1000)*1000)
  return <a className="download-meter" href={packageUrl} target="_blank" rel="noreferrer">
    <span className="download-value"><Download size={17}/><DownloadCount value={count}/> NuGet downloads <ArrowUpRight size={14}/></span>
    <span className="download-track" aria-hidden="true"><span style={{width:count/marker*100+'%'}}/></span>
    <span className="download-scale">
      <span>{total===undefined?'Saved Dec 18, 2026':'All versions'}</span>
      <span>{format.format(marker)} milestone</span>
    </span>
  </a>
}

function Face({id,name}:{id:number,name:string}) {
  const [missing,setMissing] = useState(false)
  return <span className="metric-face" aria-hidden="true">
    {missing ? name : <img loading="lazy" referrerPolicy="no-referrer" alt="" width={33} height={33}
      src={'https://avatars.githubusercontent.com/u/'+id+'?s=80&v=4'} onError={()=>setMissing(true)}/>}
  </span>
}

export function ProjectStats() {
  const pkg = usePackageStats()
  const stars = useStars()
  const version = pkg?.version ?? releases[0].version
  return <section id="stats" className="page-width project-stats" aria-label="Project statistics">
    <a href={packageUrl} target="_blank" rel="noreferrer">
      <span><Download/> NuGet downloads <ArrowUpRight/></span>
      <DownloadCount value={pkg?.downloads ?? snapshot}/>
      <small>{pkg?.downloads===undefined ? 'Saved Dec 18, 2026' : 'Across all versions'}</small>
    </a>
    <a href={github+'/stargazers'} target="_blank" rel="noreferrer">
      <span><Star/> GitHub stars <ArrowUpRight/></span>
      <strong>{format.format(stars.count)}</strong>
      <small>{stars.saved?'Saved '+stars.date:'netreact-devrunner'}</small>
    </a>
    <a href={packageUrl+'/'+version} target="_blank" rel="noreferrer">
      <span><Tag/> {pkg?.version ? 'Latest release' : 'Docs version'} <ArrowUpRight/></span>
      <strong>v{version}</strong>
      <small>NuGet package</small>
    </a>
    <Link to="/#contributors">
      <span><Users/> Contributors</span>
      <div className="metric-marks">{people.map(person=><Face key={person.github} id={person.avatar} name={person.initials}/>)}</div>
      <small>Meet the team</small>
    </Link>
    <Link to="/#stacks">
      <span><Layers/> Frameworks</span>
      <div className="metric-marks">{stacks.map(item=><span key={item.className} className={item.className} title={item.name}>
        <Mark name={item.className}/><span className="sr-only">{item.name}</span>
      </span>)}</div>
      <small>Web and mobile</small>
    </Link>
  </section>
}
