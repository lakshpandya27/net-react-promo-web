import { useState } from 'react'
import { Header } from './components/Header'
import { Playground } from './components/TerminalMockup'
import { useTheme } from './hooks/useTheme'
import type { FrontendStackName } from './types'
import './playground.css'

export function PlaygroundPage(){
  const {theme,toggleTheme}=useTheme()
  const [stackName,setStackName]=useState<FrontendStackName>('React')
  return <>
    <a className="skip-link" href="#lab-input">Skip to console</a>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main><Playground stackName={stackName} setStackName={setStackName}/></main>
  </>
}
