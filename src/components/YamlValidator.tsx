import { useMemo, useRef } from 'react'
import { CheckCircle2, Download, FileCode2, TriangleAlert, Undo2 } from 'lucide-react'
import { validateYaml } from '../validateYaml'
import { CopyButton } from './CopyButton'

type Props={text:string; edit:(next:string)=>void; useBuilder?:()=>void; restore?:()=>void}

export default function YamlValidator({text,edit,useBuilder,restore}:Props){
  const editor=useRef<HTMLTextAreaElement>(null)
  const gutter=useRef<HTMLDivElement>(null)
  const problems=useMemo(()=>validateYaml(text),[text])
  const marked=new Set(problems.map(p=>p.line))
  const lines=text.split('\n',2000)
  function jump(line:number){
    const el=editor.current!
    const start=lines.slice(0,line-1).reduce((size,item)=>size+item.length+1,0)
    el.focus()
    el.setSelectionRange(start,start+(lines[line-1]?.length??0))
    el.scrollTop=(line-3)*24
  }
  return <div className="yaml-check">
    <div className="config-example-heading">
      <div className="setup-toolbar">
        <h3>Check your YAML</h3>
        <button type="button" disabled={!useBuilder} onClick={useBuilder}>Use builder output</button>
      </div>
      <span className="setup-hint">Paste your file below. Checks run locally and drafts stay in this tab.</span>
      {restore && <div className="setup-toolbar yaml-restore">
        <span role="status">Previous draft saved.</span>
        <button type="button" onClick={restore}><Undo2 size={15}/>Restore previous draft</button>
      </div>}
    </div>
    <div className="config-example-code">
      <div className="config-example-file">
        <span className="flex items-center gap-2"><FileCode2 size={16}/>devrunner.yaml</span>
        <div className="flex gap-1 items-center">
          {!problems.length && <a download="devrunner.yaml" aria-label="Download checked YAML"
            href={'data:text/yaml;charset=utf-8,'+encodeURIComponent(text)}><Download size={17}/></a>}
          {text && <CopyButton text={text} label="Copy editor contents" compact/>}
        </div>
      </div>
      <div className="yaml-editor">
        <div ref={gutter} aria-hidden="true">{lines.map((_,i)=>
          <span key={i} className={marked.has(i+1)?'marked':''}>{i+1}</span>)}</div>
        <textarea ref={editor} wrap="off" aria-label="Edit devrunner.yaml" value={text} spellCheck={false}
          autoCorrect="off" autoCapitalize="none" aria-invalid={!!problems.length}
          onScroll={e=>{if(gutter.current)gutter.current.scrollTop=e.currentTarget.scrollTop}}
          onChange={e=>edit(e.target.value)}/>
      </div>
    </div>
    <div className="yaml-results">
      <strong role="status" className={problems.length?'has-issues':''}>
        {problems.length?<><TriangleAlert size={17}/>{problems.length} {problems.length===1?'issue':'issues'} found</>
          :<><CheckCircle2 size={17}/>YAML and service settings look good</>}
      </strong>
      {problems.slice(0,8).map(({line,message},i)=><button key={i} onClick={()=>jump(line)}><b>Line {line}</b>{message}</button>)}
      {problems.length>8 && <small>Showing the first 8 issues.</small>}
      <span className="setup-hint">Run <code>netreact validate</code> in your project to check local folders.</span>
    </div>
  </div>
}
