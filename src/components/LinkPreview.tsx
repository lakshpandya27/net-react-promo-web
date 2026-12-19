import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { ArrowUpRight, Github, Globe, Linkedin, Mail, Package } from 'lucide-react'
import { Mark } from '../sections/Stacks'
import { CopyButton } from './CopyButton'
import '../link-preview.css'

function DestinationIcon({url}:{url:URL}){
  if(url.protocol==='mailto:') return <Mail size={17}/>
  switch(url.hostname.replace(/^www\./,'')){
    case 'github.com':
    case 'docs.github.com': return <Github size={18}/>
    case 'linkedin.com': return <Linkedin size={17}/>
    case 'nuget.org': return <Package size={18}/>
    case 'learn.microsoft.com': return <Mark name="dotnet"/>
    case 'react.dev': return <Mark name="react"/>
    case 'angular.dev': return <Mark name="angular"/>
    case 'docs.expo.dev': return <Mark name="expo"/>
    default: return <Globe size={17}/>
  }
}

function destination(node:EventTarget|null){
  if(!(node instanceof Element)) return
  const link=node.closest<HTMLAnchorElement>('a[href]:not([download]):not(.skip-link)')
  if(!link) return
  if(link.protocol==='mailto:') return link
  if(['https:','http:'].includes(link.protocol) && link.origin!==window.location.origin) return link
}

// Delegate once so routed pages, generated search results and open dialogs share one preview.
export function LinkPreview(){
  const [source,setSource]=useState<HTMLAnchorElement|null>(null)
  const panel=useRef<HTMLDivElement>(null)
  const {key}=useLocation()
  useEffect(()=>{
    let timer:number|undefined
    let current:HTMLAnchorElement|undefined
    function close(){
      window.clearTimeout(timer)
      current=undefined
      setSource(null)
    }
    function inside(node:EventTarget|null){
      return node instanceof Node && panel.current?.contains(node)
    }
    function enter(event:PointerEvent|FocusEvent){
      if('pointerType' in event && event.pointerType==='touch') return
      if(inside(event.target)){
        window.clearTimeout(timer)
        return
      }
      const link=destination(event.target)
      if(!link){
        if(current && event.target instanceof Element && event.target.closest('a[href],button')) close()
        return
      }
      if(event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return
      if(event.type==='focusin' && !link.matches(':focus-visible')) return
      window.clearTimeout(timer)
      if(current===link) return
      current=link
      setSource(link)
    }
    function leave(event:PointerEvent|FocusEvent){
      if(!inside(event.target) && !destination(event.target)) return
      if(inside(event.relatedTarget) || (event.relatedTarget instanceof Node && destination(event.target)?.contains(event.relatedTarget))) return
      window.clearTimeout(timer)
      timer=window.setTimeout(close,190)
    }
    function onKey(e:KeyboardEvent){
      if(!current) return
      if(e.key==='Escape'){
        e.preventDefault()
        if(inside(e.target)) current.focus({preventScroll:true})
        close()
      }else if(e.target===current && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='c' && !window.getSelection()?.toString()){
        e.preventDefault()
        panel.current?.querySelector('button')?.click()
      }
    }
    function dismiss(e:Event){
      if(!inside(e.target)) close()
    }
    const controller=new AbortController()
    const options={capture:true,signal:controller.signal}
    document.addEventListener('pointerover',enter,options)
    document.addEventListener('pointerout',leave,options)
    document.addEventListener('focusin',enter,options)
    document.addEventListener('focusout',leave,options)
    document.addEventListener('keydown',onKey,options)
    document.addEventListener('pointerdown',dismiss,options)
    document.addEventListener('scroll',e=>{if(current) dismiss(e)},options)
    document.addEventListener('close',close,options)
    window.addEventListener('resize',close,options)
    window.addEventListener('blur',close,{signal:controller.signal})
    close()
    return ()=>{controller.abort();window.clearTimeout(timer)}
  },[key])

  useLayoutEffect(()=>{
    const box=panel.current
    if(!source || !box) return
    const rect=source.getBoundingClientRect()
    const width=document.documentElement.clientWidth
    const above=rect.top>=box.offsetHeight+16
    const x=rect.left+(rect.width-box.offsetWidth)/2
    const y=above?rect.top-box.offsetHeight-8:rect.bottom+8
    box.style.left=Math.max(10,Math.min(width-box.offsetWidth-10,x))+'px'
    box.style.top=Math.max(8,Math.min(window.innerHeight-box.offsetHeight-8,y))+'px'
    box.dataset.side=above?'above':'below'
  },[source])

  if(!source) return null
  const url=new URL(source.href)
  const address=url.protocol==='mailto:'?url.pathname:url.href
  return createPortal(
    <div className="link-preview" ref={panel} role="group" aria-label="Link preview" key={address}>
      <span className="destination-icon" aria-hidden="true" data-host={url.hostname}><DestinationIcon url={url}/></span>
      <a href={url.href} target="_blank" rel="noopener noreferrer" title={address}>
        <span>{address}</span><ArrowUpRight size={16} aria-hidden="true"/>
      </a>
      <CopyButton text={address} compact label={url.protocol==='mailto:'?'Copy email address':'Copy link'}/>
    </div>,
    source.closest('dialog')??document.body
  )
}
