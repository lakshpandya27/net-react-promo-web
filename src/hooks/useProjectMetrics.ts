import { useEffect, useState } from 'react'
import { readStars, savedStars } from '../githubStars'

const packageId = 'NetReact.DevRunner'
const endpoint = 'https://azuresearch-usnc.nuget.org/query?q=packageid:' + packageId + '&take=1'

async function query(url:string) {
  const controller = new AbortController()
  const timer = window.setTimeout(()=>controller.abort(), 6500)
  try {
    const response = await fetch(url, {signal:controller.signal, credentials:'omit'})
    if (response.ok) return await response.json()
  } catch {
    // Local snapshots and links remain usable offline.
  } finally {
    window.clearTimeout(timer)
  }
}

async function loadPackage() {
  const result = await query(endpoint)
  const item = Array.isArray(result?.data)
    ? result.data.find((pkg:{id?:string})=>pkg?.id?.toLowerCase() === packageId.toLowerCase()) : null
  return {
    downloads: Number.isSafeInteger(item?.totalDownloads) && item.totalDownloads>=0 ? item.totalDownloads as number : undefined,
    version: typeof item?.version === 'string' && /^\d+\.\d+\.\d+$/.test(item.version) ? item.version as string : undefined,
  }
}

// Share each request across the footer, dashboard and client-side route changes.
function cached<T>(load:()=>Promise<T>) {
  let pending: Promise<T> | undefined
  let loadedAt = 0
  return ()=>{
    if (!pending || Date.now() - loadedAt > 300000) {
      pending = load()
      loadedAt = Date.now()
    }
    return pending
  }
}
const getPackage = cached(loadPackage)
const getStars = cached(()=>readStars(query))

function useMetric<T>(load:()=>Promise<T>) {
  const [info,setInfo] = useState<T>()
  useEffect(()=>{
    let active = true
    load().then(data=>{if(active) setInfo(data)})
    return ()=>{active=false}
  },[load])
  return info
}

export function useStars() {
  return useMetric(getStars) ?? {...savedStars(),saved:true}
}

export function usePackageStats() {
  return useMetric(getPackage)
}
