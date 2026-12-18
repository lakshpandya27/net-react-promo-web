import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Header } from './components/Header'
import { Playground } from './components/TerminalMockup'
import { useTheme } from './hooks/useTheme'
import type { FrontendStackName } from './types'
import './index.css'
import './layout.css'
import './playground.css'

function PlaygroundPage(){
  const {theme,toggleTheme}=useTheme()
  const [stackName,setStackName]=useState<FrontendStackName>('React')
  return <>
    <a className="skip-link" href="#lab-input">Skip to console</a>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main><Playground stackName={stackName} setStackName={setStackName}/></main>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><PlaygroundPage/></StrictMode>)
