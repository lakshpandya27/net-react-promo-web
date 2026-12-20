import React, { useLayoutEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import App from './App'
import './index.css'
import './lower.css'
import './site.css'
import './layout.css'
import { Docs } from './docs'
import { PlaygroundPage } from './playground-page'
import { LinkPreview } from './components/LinkPreview'
import { CommandPalette } from './components/CommandPalette'
import { WhyPage, NotFound } from './ProductPages'
import { validTopic } from './routes'
import './product.css'

// Resolve the site root once, before client-side navigation changes the URL.
const rootPath=new URL(document.querySelector<HTMLMetaElement>('meta[name="site-root"]')!.content,document.baseURI).pathname
const homeTitle='NetReact DevRunner — Your full stack. One terminal.'

function Website(){
  const {pathname,hash,key}=useLocation()
  useLayoutEffect(()=>{
    if(validTopic(pathname)) return
    const page=pathname.replace(/\/$/,'')
    const title=page==='/playground'?'Playground':page==='/why'?'Errors & fixes':'Page not found'
    document.title=page?title+' · NetReact DevRunner':homeTitle
    const target=hash && document.getElementById(hash.slice(1))
    if(target) target.scrollIntoView({behavior:'instant'})
    else window.scrollTo({top:0,behavior:'instant'})
  },[pathname,hash,key])
  if(hash==='#demo') return <Navigate replace to="/playground/"/>
  if(pathname==='/' && hash==='#architecture') return <Navigate replace to="/docs/internals/#architecture"/>
  return <Routes>
    <Route path="/" element={<App/>}/>
    <Route path="/playground" element={<PlaygroundPage/>}/>
    <Route path="/why" element={<WhyPage/>}/>
    <Route path="/docs/*" element={validTopic(pathname)?<Docs/>:<NotFound/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={rootPath}>
      <Website/>
      <CommandPalette/>
      <LinkPreview/>
    </BrowserRouter>
  </React.StrictMode>,
)
