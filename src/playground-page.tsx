import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { frontendStackNames } from './data/content'
import { Header } from './components/Header'
import { Playground } from './components/TerminalMockup'
import { useTheme } from './hooks/useTheme'
import type { FrontendStackName } from './types'
import './playground.css'

export function PlaygroundPage(){
  const {theme,toggleTheme}=useTheme()
  const {search}=useLocation()
  return <>
    <a className="skip-link" href="#lab-input">Skip to console</a>
    <Header theme={theme} onToggleTheme={toggleTheme}/>
    <main><Session key={search} search={search}/></main>
  </>
}

function Session({search}:{search:string}){
  const [stackName,setStackName]=useState<FrontendStackName>(()=>{
    const stack=new URLSearchParams(search).get('stack')?.toLowerCase()
    return frontendStackNames.find(name=>name.toLowerCase()===stack)??'React'
  })
  return <Playground stackName={stackName} setStackName={setStackName} search={search}/>
}
