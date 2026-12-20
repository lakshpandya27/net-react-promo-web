import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronRight, Tag, X } from 'lucide-react'
import { releases, packageUrl } from '../data/releases'
import { usePackageStats } from '../hooks/useProjectMetrics'
import { CopyButton } from './CopyButton'
import './release.css'

export function ReleasePanel(){
  const dialog=useRef<HTMLDialogElement>(null)
  const version=usePackageStats()?.version??releases[0].version
  const release=releases.find(item=>item.version===version)
  const update='dotnet tool update --global NetReact.DevRunner'
  return <>
    <button className="release-link" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>
      <span className="dot"/> v{version} <i/> What’s new <ChevronRight size={14}/>
    </button>
    <dialog className="release-panel" ref={dialog} aria-labelledby="release-heading"
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div>
        <div className="release-top">
          <span><Tag size={16}/> NetReact v{version}</span>
          <button aria-label="Close release notes" onClick={()=>dialog.current?.close()}><X size={18}/></button>
        </div>
        <h2 id="release-heading">{release?.title??'New release on NuGet'}</h2>
        <p>{release?.summary??'Open the package on NuGet for the latest release notes and installation instructions.'}</p>
        <a href={packageUrl+'/'+version} target="_blank" rel="noreferrer">View v{version} on NuGet <ArrowUpRight size={15}/></a>
        <h3>Update after closing active sessions</h3>
        <div className="release-command"><code>{update}</code><CopyButton compact text={update} label="Copy update command"/></div>
        <Link to="/docs/release/" className="release-history">Version history <ArrowRight size={16}/></Link>
      </div>
    </dialog>
  </>
}
