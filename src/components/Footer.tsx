import { Link } from 'react-router-dom'
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react'
import { DownloadMeter } from '../sections/DownloadMeter'
import { Brand } from './Brand'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-content">
        <div className="footer-brand-block">
          <Brand footer />
          <DownloadMeter/>
        </div>
        <div className="footer-links">
          <div><span>EXPLORE</span><Link to="/docs/errors/">Errors &amp; fixes</Link><Link to="/playground/">Playground</Link><Link to="/#features">Features</Link><Link to="/docs/">Docs</Link><Link to="/#config">Config generator</Link><Link to="/#contributors">Contributors</Link><Link to="/#faq">FAQ</Link></div>
          <div><span>PROJECT</span><Link to="/docs/release/">Version history</Link><a href="https://www.nuget.org/packages/NetReact.DevRunner" target="_blank" rel="noreferrer">NuGet <ArrowUpRight size={12} aria-hidden="true" /></a><a href="https://github.com/Tanish15-gif/netreact-devrunner" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} aria-hidden="true" /></a><a href="https://github.com/Tanish15-gif/netreact-devrunner/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT License <ArrowUpRight size={12} aria-hidden="true" /></a></div>
          <div className="footer-contact"><h2><Link to="/docs/contribute/">Want to contribute?</Link></h2><a href="https://github.com/Tanish15-gif/netreact-devrunner" target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true"/> GitHub</a><a href="https://www.linkedin.com/in/tanish-gupta09/" target="_blank" rel="noreferrer"><Linkedin size={15} aria-hidden="true"/> LinkedIn</a><a href="mailto:tanish.s.gupta09@gmail.com"><Mail size={15} aria-hidden="true"/> tanish.s.gupta09@gmail.com</a></div>
        </div>
      </div>
      <div className="page-width footer-bottom">
        <span>© {new Date().getFullYear()} NetReact DevRunner</span>
        <span>Made for the local dev loop <span className="footer-heart" aria-label="with care">♥</span></span>
      </div>
    </footer>
  )
}
