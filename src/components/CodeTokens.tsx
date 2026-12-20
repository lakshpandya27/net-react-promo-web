import { refractor } from 'refractor/core'
import csharp from 'refractor/csharp'
import tsx from 'refractor/tsx'
import json from 'refractor/json'
import yaml from 'refractor/yaml'
import markup from 'refractor/markup'
import type { ReactNode } from 'react'

for(const syntax of [yaml,json,markup,csharp,tsx]) refractor.register(syntax)
const languages:Record<string,string> = {cs:'csharp',csproj:'markup',ts:'typescript',tsx:'tsx',json:'json',yaml:'yaml',yml:'yaml'}

// Only emit text and styled spans, even for markup or paths supplied in the builder.
type Token = ReturnType<typeof refractor.highlight>['children'][number]
function renderToken(node:Token,index:number):ReactNode{
  if(node.type==='text') return node.value
  if(node.type!=='element') return null
  const classes=node.properties.className
  const style=Array.isArray(classes) ? classes.map(name=>'syntax-'+name).join(' ') : ''
  return <span className={style} key={index}>{node.children.map(renderToken)}</span>
}

export default function CodeTokens({path,text}:{path:string;text:string}){
  const language=languages[path.split('.').pop()!.toLowerCase()]
  return language ? refractor.highlight(text,language).children.map(renderToken) : text
}
