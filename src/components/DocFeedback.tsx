import { useState } from 'react'
import { ArrowUpRight, ThumbsDown, ThumbsUp } from 'lucide-react'
import { github } from './Header'
import { releases } from '../data/releases'

export function DocFeedback({title,route}:{title:string;route:string}){
  const topic=route.startsWith('release/') ? title+' v'+route.slice(8) : title
  const key='netreact:feedback:'+releases[0].version+':'+route
  const [vote,setVote]=useState(()=>{
    try{return localStorage.getItem(key)}catch{return null}
  })
  function choose(value:string){
    const next=value===vote?null:value
    setVote(next)
    try{
      if(next) localStorage.setItem(key,next)
      else localStorage.removeItem(key)
    }catch{ /* Keep this visit's choice even when storage is disabled. */ }
  }
  const issue=new URLSearchParams({
    title:'Docs feedback — '+topic,
    body:'Topic: '+topic+'\nDocs version: '+releases[0].version+'\n\n'+
      (vote==='yes'?'What helped me':'Where I got stuck')+'\n\n\nSuggested change\n'
  })
  return <footer className="doc-feedback">
    <div role="group" aria-label="Was this page helpful?">
      <strong>Was this page helpful?</strong>
      <button aria-pressed={vote==='yes'} onClick={()=>choose('yes')}><ThumbsUp size={15}/> Yes</button>
      <button aria-pressed={vote==='no'} onClick={()=>choose('no')}><ThumbsDown size={15}/> No</button>
    </div>
    <div role="status">{vote && <>
      <span>Your choice stays in this browser.</span>
      <a href={github+'/issues/new?'+issue} target="_blank" rel="noreferrer">Share feedback on GitHub <ArrowUpRight size={15}/></a>
    </>}</div>
  </footer>
}
