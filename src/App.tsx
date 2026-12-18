import { useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { useTheme } from './hooks/useTheme'
import { Commands } from './sections/Commands'
import { Contributors } from './sections/Contributors'
import { Features } from './sections/Features'
import { FinalCta } from './sections/FinalCta'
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
        <Hero />
        <Stacks />
        <ProblemSolution />
        <Features />
        <Workflow {...stack} />
        <Commands />
        <StatsFaq />
        <Contributors />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
