import { lazy, memo, Suspense } from 'react'
import './source.css'

const CodeTokens = lazy(()=>import('./CodeTokens'))

type Props = {path:string; text:string; numbered?:boolean}

export const SourceCode = memo(function SourceCode({path,text,numbered}:Props) {
  return <code className="source-code">
    {numbered && <span className="source-lines" aria-hidden="true">{text.split('\n').map((_,i)=>i+1).join('\n')}</span>}
    <Suspense fallback={text}><CodeTokens path={path} text={text}/></Suspense>
  </code>
})
