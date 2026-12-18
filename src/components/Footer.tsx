import { ArrowUpRight } from 'lucide-react'
import { Brand } from './Brand'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-content">
        <div className="footer-brand-block">
          <Brand footer />
          <p>Two services. One terminal.<br />A smoother local dev loop.</p>
        </div>
        <div className="footer-links">
          <div><span>EXPLORE</span><a href="./playground.html">Playground</a><a href="./#features">Features</a><a href="./docs.html">Docs</a><a href="./#commands">Commands</a><a href="./#contributors">Contributors</a><a href="./#faq">FAQ</a></div>
          <div><span>PROJECT</span><a href="https://www.nuget.org/packages/NetReact.DevRunner" target="_blank" rel="noreferrer">NuGet <ArrowUpRight size={12} aria-hidden="true" /></a><a href="https://github.com/Tanish15-gif/netreact-devrunner" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} aria-hidden="true" /></a><a href="https://github.com/Tanish15-gif/netreact-devrunner/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT License <ArrowUpRight size={12} aria-hidden="true" /></a></div>
        </div>
      </div>
      <div className="page-width footer-bottom">
        <span>© {new Date().getFullYear()} NetReact DevRunner</span>
        <span>Made for the local dev loop <span className="footer-heart" aria-label="with care">♥</span></span>
      </div>
    </footer>
  )
}
