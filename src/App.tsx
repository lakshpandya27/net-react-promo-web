import { useFrontendStack } from './hooks/useFrontendStack'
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
import { ProjectStats } from './sections/DownloadMeter'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const stack = useFrontendStack()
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
            <ServiceOrbit />
            <Features />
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
