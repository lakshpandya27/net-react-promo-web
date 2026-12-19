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
import { StatsFaq } from './sections/StatsFaq'
import { Workflow } from './sections/Workflow'
import type { FrontendStackName } from './types'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [stackName,setStackName] = useState<FrontendStackName>('React')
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
            <Features />
          </div>
        </div>
        <Workflow {...stack} />
        <Commands />
        <StatsFaq />
        <Contributors />
      </main>
      <Footer />
    </>
  )
}
