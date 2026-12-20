import { isMap, isScalar, isSeq, LineCounter, parseDocument, type YAMLMap } from 'yaml'

export type Problem = {line:number; message:string}
const serviceKeys=['workingDirectory','command','args','readyUrl']

// Mirror the CLI's DevRunnerConfig and YamlConfigFile checks that need no disk access.
// Walk syntax nodes directly so each diagnostic points at the user's original line.
export function validateYaml(text:string):Problem[] {
  if(!text.trim()) return [{line:1,message:'Paste a devrunner.yaml file to check it.'}]
  if(text.length>65536) return [{line:1,message:'Check a smaller file (up to 65,536 characters).'}]
  if(text.split('\n',2001).length>2000) return [{line:1,message:'Check a smaller file (up to 2,000 lines).'}]
  const lines=new LineCounter()
  const problems:Problem[]=[]
  function report(node:unknown,message:string){
    const offset=(node as {range?:number[]}|null)?.range?.[0]??0
    problems.push({line:lines.linePos(offset).line,message})
  }
  function checkKeys(map:YAMLMap,allowed:string[]){
    for(const {key} of map.items){
      if(!isScalar(key)||!allowed.includes(String(key.value))){
        report(key,'Unknown setting. Expected '+allowed.join(', ')+'.')
      }
    }
  }
  function field(node:unknown){
    return isScalar(node) ? String(node.value??'').trim() : ''
  }
  try {
    const doc=parseDocument(text,{lineCounter:lines,prettyErrors:false})
    if(doc.errors.length || doc.warnings.length){
      return [...doc.errors,...doc.warnings].map(e=>({line:lines.linePos(e.pos[0]).line,message:e.message}))
    }
    const root=doc.contents
    if(!isMap(root)) return [{line:1,message:'Start with version and services at the top level.'}]
    checkKeys(root,['version','services'])
    const version=root.get('version',true)
    if(field(version)!=='1') report(version??root,'Set version to 1.')
    const services=root.get('services',true)
    if(!isMap(services)||!services.items.length) report(services??root,'Define at least one named service under services.')
    else for(const {key,value} of services.items){
      const name=field(key)
      if(!name) report(key,'Enter a service name.')
      if(!isMap(value)){
        report(key,'Add a configuration under '+name+'.')
        continue
      }
      checkKeys(value,serviceKeys)
      for(const prop of ['workingDirectory','command']){
        const entry=value.get(prop,true)
        if(!field(entry)) report(entry??key,name+' needs a non-empty '+prop+'.')
      }
      const args=value.get('args',true)
      if(args && !(isScalar(args)&&args.value===null)){
        if(!isSeq(args)) report(args,'Use a list for args, such as [run, dev].')
        else for(const arg of args.items){
          if(!isScalar(arg)||arg.value===null) report(arg??args,'Each argument must be a single non-null value.')
        }
      }
      const ready=value.get('readyUrl',true)
      if(ready && !(isScalar(ready)&&ready.value===null)){
        const url=field(ready)
        if(!/^https?:\/\/[^/\s]/i.test(url)||!URL.canParse(url)) report(ready,'Use an absolute HTTP or HTTPS readyUrl.')
      }
    }
  } catch {
    return [{line:1,message:'Could not read this YAML. Check nesting and indentation.'}]
  }
  return problems.sort((a,b)=>a.line-b.line)
}
