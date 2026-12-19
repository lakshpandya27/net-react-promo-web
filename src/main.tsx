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

// Resolve the site root once, before client-side navigation changes the URL.
const rootPath=new URL(document.querySelector<HTMLMetaElement>('meta[name="site-root"]')!.content,document.baseURI).pathname
const homeTitle='NetReact DevRunner — Your full stack. One terminal.'

function Website(){
  const {pathname,hash,key}=useLocation()
  useLayoutEffect(()=>{
    if(pathname.startsWith('/docs')) return
    document.title=pathname.startsWith('/playground')?'Playground · NetReact DevRunner':homeTitle
    const target=hash && document.getElementById(hash.slice(1))
    if(target) target.scrollIntoView({behavior:'instant'})
    else window.scrollTo({top:0,behavior:'instant'})
  },[pathname,hash,key])
  if(hash==='#demo') return <Navigate replace to="/playground/"/>
  return <Routes>
    <Route path="/" element={<App/>}/>
    <Route path="/playground" element={<PlaygroundPage/>}/>
    <Route path="/docs/*" element={<Docs/>}/>
    <Route path="*" element={<Navigate replace to="/"/>}/>
  </Routes>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={rootPath}>
      <Website/>
      <LinkPreview/>
    </BrowserRouter>
  </React.StrictMode>,
)
