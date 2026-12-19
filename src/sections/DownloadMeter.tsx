import { useEffect, useState } from 'react'
import { ArrowUpRight, Download } from 'lucide-react'

const packageId = 'NetReact.DevRunner'
const endpoint = 'https://azuresearch-usnc.nuget.org/query?q=packageid:' + packageId + '&take=1'
const snapshot = 771 // NuGet totalDownloads, 2026-12-18
const format = new Intl.NumberFormat('en-US')

export function DownloadMeter() {
  const [total,setTotal] = useState<number>()
  useEffect(()=>{
    const controller = new AbortController()
    const timer = window.setTimeout(()=>controller.abort(), 6500)
    async function load() {
      try {
        const response = await fetch(endpoint, {signal:controller.signal, credentials:'omit'})
        if (!response.ok) return
        const result = await response.json()
        const item = result.data?.find((pkg:{id:string})=>pkg.id?.toLowerCase()===packageId.toLowerCase())
        if (!controller.signal.aborted && Number.isSafeInteger(item?.totalDownloads) && item.totalDownloads>=0)
          setTotal(item.totalDownloads)
      } catch {
        // Keep the dated snapshot when offline or when NuGet is unavailable.
      } finally {
        window.clearTimeout(timer)
      }
    }
    load()
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[])
  const count = total ?? snapshot
  const marker = Math.max(1000,Math.ceil(count/1000)*1000)
  return <a className="download-meter" href={'https://www.nuget.org/packages/'+packageId} target="_blank" rel="noreferrer">
    <span className="download-value"><Download size={17}/><strong>{format.format(count)}</strong> NuGet downloads <ArrowUpRight size={14}/></span>
    <span className="download-track" aria-hidden="true"><span style={{width:count/marker*100+'%'}}/></span>
    <span className="download-scale">
      <span>{total===undefined?'Saved Dec 18, 2026':'All versions'}</span>
      <span>{format.format(marker)} milestone</span>
    </span>
  </a>
}
