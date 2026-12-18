import { useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { frontendStackNames as options } from '../data/content'
import type { StackControl } from '../types'

export function StackPicker({stackName,setStackName,disabled}:StackControl & { disabled: boolean }) {
  const [open,setOpen] = useState(false)
  const [index,setIndex] = useState(0)
  const menu = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  function toggle() {
    setIndex(options.indexOf(stackName))
    setOpen(!open)
  }
  function select(i:number) {
    setStackName(options[i])
    setOpen(false)
    trigger.current?.focus()
  }
  return <div className="stack-picker" onBlur={event=>{
    if(!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <span>Frontend</span>
    <button ref={trigger} role="combobox" aria-label="Demo frontend" aria-expanded={open}
      aria-controls={menu} aria-activedescendant={open ? menu+index : undefined}
      disabled={disabled} onClick={toggle} onKeyDown={event=>{
        const key=event.key
        if(key==='Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
        } else if(key==='ArrowDown'||key==='ArrowUp'||key==='Home'||key==='End') {
          event.preventDefault()
          if(!open) toggle()
          if(key==='Home') setIndex(0)
          else if(key==='End') setIndex(options.length-1)
          else if(open) setIndex((index+(key==='ArrowDown'?1:-1)+options.length)%options.length)
        } else if(open && (key==='Enter'||key===' ')) {
          event.preventDefault()
          select(index)
        } else if(key==='Tab') setOpen(false)
        else if(!event.ctrlKey && !event.altKey && !event.metaKey && key.length===1){
          const i=options.findIndex(o=>o.toLowerCase().startsWith(key.toLowerCase()))
          if(i!==-1) {setOpen(true);setIndex(i)}
        }
      }}>
      {stackName}<ChevronDown size={15}/>
    </button>
    <div role="listbox" id={menu} hidden={!open} aria-label="Frontend stack">
      {options.map((name,i)=><div key={name} role="option" aria-selected={stackName===name}
        id={menu+i} data-highlight={index===i} onMouseDown={e=>e.preventDefault()}
        onMouseEnter={()=>setIndex(i)} onClick={()=>select(i)}>
        {name}{stackName===name && <Check size={15}/>}
      </div>)}
    </div>
  </div>
}
