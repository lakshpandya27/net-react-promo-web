import { useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { useTheme } from './hooks/useTheme'
import { Commands } from './sections/Commands'
import { Contributors } from './sections/Contributors'
import { Features } from './sections/Features'
import { Hero } from './sections/Hero'
import { ProblemSolution } from './sections/ProblemSolution'
import { Stacks } from './sections/Stacks'
import { ServiceOrbit } from './sections/ServiceOrbit'
import { StatsFaq } from './sections/StatsFaq'
import { Workflow } from './sections/Workflow'
import { WorkflowDiagram } from './sections/WorkflowDiagram'
import { ProjectStats } from './sections/DownloadMeter'
import type { FrontendStackName } from './types'
import { frontendStackNames } from './data/content'

const stackKey='netreact:frontend'
let lastStack: FrontendStackName | undefined
function initialStack():FrontendStackName{
  if (lastStack) return lastStack
  try{
    const saved=sessionStorage.getItem(stackKey)
    return frontendStackNames.find(name=>name===saved)??'React'
  }catch{return 'React'}
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [stackName,selectStack] = useState(initialStack)
  function setStackName(name:FrontendStackName){
    lastStack = name
    selectStack(name)
    try{sessionStorage.setItem(stackKey,name)}catch{ /* Selection still works without browser storage. */ }
  }
  const stack = {stackName,setStackName}
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main id="main-content">
        <div id="top">
          <Hero />
          <div className="hero-cover">
            <Stacks />
            <ProblemSolution />
            <WorkflowDiagram {...stack}/>
            <Features />
            <ServiceOrbit />
          </div>
        </div>
        <Workflow {...stack} />
        <Commands />
        <StatsFaq />
        <ProjectStats/>
        <Contributors />
      </main>
      <Footer />
    </>
  )
}
