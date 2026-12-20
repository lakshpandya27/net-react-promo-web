import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'

interface CopyButtonProps {
  text: string
  label?: string
  compact?: boolean
}

export function CopyButton({ text, label = 'Copy command', compact = false }: CopyButtonProps) {
  const [notice,setNotice] = useState('')
  const timer = useRef<number>()
  useEffect(()=>()=>clearTimeout(timer.current),[])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNotice('Copied')
    } catch {
      setNotice('Select text to copy')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(()=>setNotice(''),2000)
  }
  const copied = notice === 'Copied'
  const Icon = !notice ? Copy : copied ? Check : X
  return <button className="copy-button" type="button" onClick={copy} aria-label={label} title={label}>
    <Icon size={16} aria-hidden="true"/>
    {!compact && label}
    <span role="status" className={notice && !copied ? 'copy-error' : 'sr-only'}>{notice}</span>
  </button>
}
