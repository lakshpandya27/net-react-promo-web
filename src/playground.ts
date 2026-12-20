import { releases } from './data/releases.ts'
import type { FrontendStackName, FrontendDemo } from './types/index.ts'

export const config = 'devrunner.yaml'
export const customConfig = 'configs/dev.yaml'
const customStart = 'netreact start --config ./'+customConfig
const services = ['backend', 'frontend'] as const
export type Service = typeof services[number]
export const scenarios = {
  crash: 'API crash',
  port: 'Port already in use',
  dependencies: 'Missing npm dependencies',
  compile: 'Frontend compile error',
  reload: 'Hot Reload restart',
} as const
export type Scenario = keyof typeof scenarios
const failureService: Record<Scenario,Service> = {
  crash:'backend',port:'backend',dependencies:'frontend',compile:'frontend',reload:'backend',
}
type Files = Record<string,string>
type Tone = 'input'|'ok'|'error'|'hint'|'plain'
type Line = {tone:Tone; text:string}
export type Workspace = {
  name: FrontendStackName
  demo: FrontendDemo
  files: Files
  lines: Line[]
  history: string[]
  logs: Record<Service,string[]>
  startup?: 'building'|'starting'
  queuedFailure?: Scenario
  failure?: Scenario
  repaired?: boolean
  running: Record<Service,boolean>
  targets: Service[]
  pending: Service[]
  plain: boolean
  activeConfig: string
  watch: boolean
  api: string
  candidates: string[]
}

function sample(name:FrontendStackName):Files {
  const folder = name==='Expo'?'mobile/':'web/'
  const pkg = {
    React: {scripts:{dev:'vite',build:'vite build'},dependencies:{react:'^19.0.0',vite:'^7.0.0'}},
    Angular: {scripts:{start:'ng serve',build:'ng build'},dependencies:{'@angular/core':'^20.0.0'}},
    Expo: {scripts:{start:'expo start'},dependencies:{expo:'^54.0.0',react:'^19.1.0','react-native':'^0.81.0'}}
  }
  const files:Files = {
    'src/Store.Api/Store.Api.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n</Project>',
    'src/Store.Api/Program.cs':'var builder = WebApplication.CreateBuilder(args);\nvar app = builder.Build();\n\napp.MapGet("/products", () => new[] { "Coffee", "Tea" });\napp.Run();',
    [folder+'package.json']: JSON.stringify({name:'store-'+name.toLowerCase(),private:true,...pkg[name]},null,2),
  }
  files['src/Orders.Api/Orders.Api.csproj']=files['src/Store.Api/Store.Api.csproj']
  files['src/Orders.Api/Program.cs']='var builder = WebApplication.CreateBuilder(args);\nvar app = builder.Build();\n\napp.MapGet("/orders", () => new[] { new { Id = 1, Status = "Paid" } });\napp.Run();'
  if(name==='React') files['web/src/App.tsx']='export default function App() {\n  return <main>Storefront</main>\n}'
  if(name==='Angular'){
    files['web/angular.json']=JSON.stringify({version:1,projects:{store:{projectType:'application',root:'',sourceRoot:'src'}}},null,2)
    files['web/src/app.component.ts']="import { Component } from '@angular/core'\n\n@Component({ selector: 'app-root', template: '<main>Storefront</main>' })\nexport class AppComponent {}"
  }
  if(name==='Expo') files['mobile/App.tsx']="import { Text } from 'react-native'\n\nexport default function App() {\n  return <Text>Storefront</Text>\n}"
  return files
}

export function createWorkspace(name:FrontendStackName, demo:FrontendDemo):Workspace {
  const files=sample(name)
  files[customConfig]=detect(files,'src/Orders.Api/Orders.Api.csproj','../')!.yaml
  return {name,demo,files,plain:false,activeConfig:'',history:[],running:{backend:false,frontend:false},
    targets:[],pending:[],watch:false,api:'',candidates:[],logs:{backend:[],frontend:[]},lines:[
      {tone:'hint',text:'Store  /  ASP.NET Core + '+name},
      {tone:'plain',text:'Run netreact init to choose an API and create devrunner.yaml.'}
    ]}
}

// Only the sample files in this workspace participate in detection.
function findApis(files:Files){
  return Object.keys(files).filter(path=>path.endsWith('.csproj') && files[path].includes('Microsoft.NET.Sdk.Web'))
}

export function projectName(path:string){
  return path.split('/').pop()!.replace(/\.csproj$/,'')
}

function detect(files:Files,api:string,relative='./') {
  if(!findApis(files).includes(api)) return
  const paths=Object.keys(files)
  const pkg=paths.find(path=>path.endsWith('/package.json'))
  if(!api || !pkg) return
  const folder=pkg.slice(0,pkg.lastIndexOf('/'))
  const {scripts,dependencies}=JSON.parse(files[pkg])
  const start=!!(files[folder+'/angular.json'] || dependencies.expo)
  if(!(start?scripts.start:scripts.dev)) return
  const yaml=['version: 1','services:','  backend:',
    '    workingDirectory: "'+relative+api.slice(0,api.lastIndexOf('/'))+'"','    command: dotnet',
    '    args: [run, --project, "'+api.split('/').pop()+'"]','  frontend:',
    '    workingDirectory: "'+relative+folder+'"','    command: npm','    args: '+(start?'[start]':'[run, dev]')].join('\n')
  return {api,pkg,yaml}
}

export function endpoint(w:Workspace,s:Service){
  if(s==='frontend') return w.demo.url
  return projectName(w.api)==='Orders.Api'?'http://localhost:5091':'http://localhost:5083'
}

export function examples(w:Workspace) {
  if(w.startup) return ['Ctrl+C']
  if(w.candidates.length) return w.candidates.map(projectName)
  if(w.pending.length) return ['y','n']
  if(w.plain) return ['Ctrl+C']
  if(w.failure==='reload') return ['y','n','a','v','restart backend']
  if(w.failure) return ['status','restart '+failureService[w.failure],'exit']
  if(w.targets.length) return ['status', ...w.targets.map(s=>'restart '+s), 'build all','validate','exit','help']
  if(!w.files[config]) return ['netreact init',customStart,'ls','netreact --version','help']
  return ['netreact start','netreact doctor','netreact validate','netreact start --watch','netreact start --plain',customStart,'cat '+config]
}

// Accept CLI options in any order. Never send user input to a shell or the filesystem.
function parseCommand(command:string) {
  const [,action,...args]=command.split(' ')
  const start=action==='start'
  let target:Service|undefined
  let path:string|undefined
  let watch=false, plain=false
  while(args.length){
    const arg=args.shift()!
    if(arg==='--config'||arg.startsWith('--config=')){
      if(path) return 'Use --config only once.'
      const value=arg==='--config'?args.shift():arg.slice(9)
      if(!value||value.startsWith('-')) return 'Provide a YAML path after --config, for example ./configs/dev.yaml.'
      path=value.replace(/^(["'])(.*)\1$/,'$2').replaceAll('\\','/').replace(/^(\.\/)+/,'')
      if(!path) return 'Provide a YAML path after --config.'
    }else if(start && arg==='--plain' && !plain) plain=true
    else if(start && arg==='--watch' && !watch) watch=true
    else if(start && !target && (arg==='backend'||arg==='frontend')) target=arg
    else return 'Unexpected argument '+arg+'. Try netreact '+action+' --help.'
  }
  return {action,target,path:path??config,plain,watch}
}

// The explorer contains read-only samples, so match the selected file to a known project.
function configuredApi(files:Files,path:string){
  if(path!==config && path!==customConfig) return
  return findApis(files).find(api=>{
    const match=detect(files,api,path===config?'./':'../')
    return match && match.yaml===files[path]
  })
}

// Keep the clock in the UI. The command engine can also run to completion synchronously.
export function execute(prev:Workspace,raw:string):Workspace {
  let next=submitCommand(prev,raw)
  while(next.startup) next=advanceStartup(next)
  return next
}

export function frontendFile(name:FrontendStackName){
  return {React:'web/src/App.tsx',Angular:'web/src/app.component.ts',Expo:'mobile/App.tsx'}[name]
}

function diagnostic(w:Workspace,scenario:Scenario){
  switch(scenario){
    case 'crash': return 'Unhandled exception. System.IO.IOException: A background worker lost its connection.\nProcess exited with code 1.'
    case 'port': return 'System.IO.IOException: Failed to bind to address '+endpoint(w,'backend')+': address already in use.'
    case 'dependencies': return 'npm error '+({React:'vite',Angular:'ng',Expo:'expo'}[w.name])+': command not found. Local node_modules is missing.'
    case 'compile': return ({
      React:'[vite] Internal server error: src/App.tsx:2:26 – Expected corresponding JSX closing tag for <main>.',
      Angular:'✘ [ERROR] NG5002: Unexpected closing tag "div" in src/app.component.ts:3.',
      Expo:'Metro bundling failed. SyntaxError: App.tsx:4:26 – Expected corresponding JSX closing tag for <Text>.',
    })[w.name]
    case 'reload': return 'dotnet watch ⌚ Unable to apply hot reload because of a rude edit.\nRestart the app? Yes (y) / No (n) / Always (a) / Never (v)'
  }
}

export function failureStatus(w:Workspace,id:Service){
  if(!w.failure || failureService[w.failure]!==id) return
  if(w.repaired || !w.running[id]) return w.repaired?'Stopped':'Failed'
  return w.failure==='reload'?'Restart required':'Compile error'
}

// Incidents affect only the sample workspace. A running server can still fail to compile an edit.
function reportFailure(w:Workspace,scenario:Scenario){
  w.failure=scenario
  const id=failureService[scenario]
  const text=diagnostic(w,scenario)
  if(scenario==='compile'){
    const path=frontendFile(w.name)
    w.files={...w.files,[path]:w.files[path].replace(/<\/(main|Text)>/,w.name==='Expo'?'</View>':'</div>')}
  }else if(scenario!=='reload') w.running[id]=false
  w.logs[id]=[...w.logs[id],text].slice(-200)
  w.lines.push({tone:'error',text:'['+id+'] '+text})
}

function resolveFailure(w:Workspace){
  w.lines.push({tone:'ok',text:'Recovered · '+scenarios[w.failure!]+' resolved.'})
  w.failure=undefined
  w.repaired=undefined
}

export function simulateFailure(prev:Workspace,scenario:Scenario):Workspace {
  if(prev.startup || prev.pending.length || prev.candidates.length || prev.failure) return prev
  const w={...prev,lines:prev.lines.slice(-350),logs:{...prev.logs},running:{...prev.running}}
  if(w.targets.length===2 && !w.plain && w.running.backend && w.running.frontend && (scenario!=='reload'||w.watch)){
    reportFailure(w,scenario)
    return w
  }
  const useCustom=w.activeConfig===customConfig
  const watch=w.watch || scenario==='reload'
  let setup=w.targets.length?execute(w,'exit'):w
  if(!useCustom && !setup.files[config]) setup=execute(execute(setup,'netreact init'),'1')
  const start=submitCommand(setup,(useCustom?customStart:'netreact start')+(watch?' --watch':''))
  return {...start,queuedFailure:scenario}
}

// These actions represent edits, package installation and freeing a port outside the CLI.
export function repairSample(prev:Workspace):Workspace{
  const scenario=prev.failure
  if(!scenario || prev.repaired || prev.pending.length || scenario==='crash' || scenario==='reload') return prev
  const w:Workspace={...prev,lines:[...prev.lines],logs:{...prev.logs},repaired:true}
  const id=failureService[scenario]
  const file=frontendFile(w.name)
  let text:string
  if(scenario==='compile'){
    w.files={...w.files,[file]:sample(w.name)[file]}
    text='Saved '+file+'.'
    if(w.running.frontend) text+=' '+({React:'[vite] hmr update /src/App.tsx',Angular:'Application bundle generation complete.',Expo:'Metro bundling complete.'}[w.name])
  }else if(scenario==='port') text='Stopped the conflicting sample process. Port '+new URL(endpoint(w,id)).port+' is free.'
  else text='~/Store/'+(w.name==='Expo'?'mobile':'web')+' $ npm install\nDependencies installed.'
  w.logs[id]=[...w.logs[id],text].slice(-200)
  w.lines.push({tone:'ok',text})
  if(w.running[id]) resolveFailure(w)
  return w
}

function blocked(w:Workspace,id:Service){
  const scenario=w.failure
  return scenario && failureService[scenario]===id && !w.repaired && scenario!=='crash' && scenario!=='reload' ? scenario : undefined
}

function runService(w:Workspace,id:Service){
  const issue=blocked(w,id)
  if(issue && issue!=='compile'){
    reportFailure(w,issue)
    return
  }
  w.running[id]=true
  const url=endpoint(w,id)
  const lines=id==='backend'
    ? [(w.watch?'> dotnet watch --project ':'> dotnet run --project ')+w.api.split('/').pop(),'Now listening on: '+url,'Hosting environment: Development']
    : w.demo.logs
  w.logs[id]=[...w.logs[id],...lines].slice(-200)
  if(w.plain){
    for(const line of lines) w.lines.push({tone:'plain',text:'['+id+' stdout] '+line})
  }else{
    w.lines.push({tone:'ok',text:(id==='backend'?projectName(w.api):w.name)+'   '+url})
  }
  if(issue==='compile') reportFailure(w,issue)
  else if(w.failure && failureService[w.failure]===id) resolveFailure(w)
}

function launchMessage(w:Workspace){
  return 'Starting '+w.targets.map(id=>id==='backend'?projectName(w.api):w.name).join(' and ')+'…'
}

export function advanceStartup(prev:Workspace):Workspace {
  if(!prev.startup) return prev
  const w:Workspace={...prev,lines:[...prev.lines],logs:{...prev.logs},running:{...prev.running}}
  if(w.startup==='building'){
    w.startup='starting'
    w.lines.push({tone:'ok',text:'Build succeeded.'},{tone:'plain',text:launchMessage(w)})
  }else{
    w.startup=undefined
    const incident=w.queuedFailure
    w.queuedFailure=undefined
    for(const id of w.targets){
      if((incident==='dependencies'||incident==='port') && failureService[incident]===id) continue
      runService(w,id)
    }
    if(incident){
      reportFailure(w,incident)
      return w
    }
    w.lines.push({tone:'hint',text:w.plain?'Press Ctrl+C to stop all services.':'Open a service tab for logs. Try status, restart '+w.targets[0]+', build all or exit.'})
  }
  return w
}

export function submitCommand(prev:Workspace, raw:string):Workspace {
  const input=raw.trim()
  if(!input && !prev.pending.length) return prev
  const w:Workspace={...prev,history:[...prev.history,input].slice(-100),lines:prev.lines.slice(-350),
    logs:{...prev.logs},running:{...prev.running}}
  const cmd=input.toLowerCase().replace(/\s+/g,' ')
  if(w.failure==='dependencies' && !w.pending.length && !w.repaired && (cmd==='npm install'||cmd==='npm i')){
    return repairSample(w)
  }
  if(prev.startup && !['ctrl+c','exit','cancel'].includes(cmd)) return prev
  const print=(text:string,tone:Tone='plain')=>{w.lines.push({text,tone});return w}
  const fail=(text:string)=>print(text,'error')
  const writeLog=(id:Service,...lines:string[])=>{ w.logs[id]=[...w.logs[id],...lines].slice(-200) }
  const stop=(id:Service)=>{
    w.running[id]=false
    writeLog(id,'Service stopped.')
    print(w.plain?'['+id+'] Stopped.':id+' stopped.')
  }
  const build=(ids:Service[])=>{
    w.pending=[]
    for(const id of ids){
      if(w.running[id]) stop(id)
      const result=id==='backend'?'dotnet build '+w.api:'npm run build'
      const issue=blocked(w,id)
      if(issue && issue!=='port'){
        writeLog(id,'> '+result)
        reportFailure(w,issue)
        continue
      }
      writeLog(id,'> '+result,'Build succeeded.')
      print('['+id+'] '+result+'   Build succeeded.','ok')
    }
    return w
  }
  const session=w.targets.length>0
  print((w.candidates.length||w.pending.length?'? ':session?'netreact › ':'~/Store $ ')+input,'input')
  if(w.candidates.length && ['cancel','exit','ctrl+c'].includes(cmd)){
    w.candidates=[]
    return print('Setup cancelled. Run netreact init to choose again.','hint')
  }
  if(cmd==='exit' || cmd==='ctrl+c' || w.startup){
    w.startup=undefined
    w.queuedFailure=undefined
    if(w.failure==='compile'){
      const file=frontendFile(w.name)
      w.files={...w.files,[file]:sample(w.name)[file]}
    }
    if(w.failure) print('Simulation ended. Sample conditions reset.','hint')
    w.failure=undefined
    w.repaired=undefined
    w.targets.filter(s=>w.running[s]).forEach(stop)
    w.targets=[]
    w.pending=[]
    w.watch=false
    w.plain=false
    w.activeConfig=''
    w.api=configuredApi(w.files,config)??''
    if(prev.startup) return print('Startup cancelled. No services are running.','hint')
    return print(session?'Session ended. Your configuration is still available.':'Already at the project prompt.','hint')
  }
  if(w.plain) return fail('Plain mode has no session commands. Press Ctrl+C to stop.')
  if(w.pending.length){
    if(cmd==='y'||cmd==='yes') return build(w.pending)
    if(!['','n','no'].includes(cmd)) return fail('Answer y or n. Press Enter to cancel.')
    w.pending=[]
    return print('Build cancelled. Services unchanged.')
  }
  if(w.candidates.length || cmd==='netreact init'){
    if(w.files[config]) return fail('devrunner.yaml already exists. Run netreact start or reset this sample.')
    const apis=findApis(w.files)
    if(!w.candidates.length && apis.length>1){
      w.candidates=apis
      return print('Found '+apis.length+' ASP.NET Core projects. Choose a backend with ↑ ↓ and Enter, or type its number.','hint')
    }
    const api=w.candidates.length?w.candidates.find((path,i)=>
      [String(i+1),projectName(path).toLowerCase(),path.toLowerCase()].includes(cmd)):apis[0]
    if(!api && w.candidates.length) return fail('Select a listed project or type cancel.')
    const match=api && detect(w.files,api)
    if(!match) return fail('Could not detect the sample projects.')
    w.candidates=[]
    w.api=match.api
    print('ASP.NET Core   '+match.api,'ok')
    print(w.name.padEnd(15)+match.pkg,'ok')
    w.files={...w.files,[config]:match.yaml}
    print('Created devrunner.yaml','ok')
    return print('Run netreact doctor to check the setup or netreact start to launch.','hint')
  }
  if(cmd==='clear'||cmd==='cls') return {...w,lines:[]}
  if(cmd==='help'||cmd==='?'||cmd==='netreact --help'||cmd==='netreact -h'){
    return print(session?
      'status   ·   restart backend|frontend|all   ·   build backend|frontend|all\nvalidate   ·   clear   ·   Ctrl+C to exit\nPlayground shortcuts: stop NAME, start NAME, exit':
      'netreact init       Detect the sample projects and write devrunner.yaml\nnetreact doctor     Check the sample environment\nnetreact validate   Check the generated config\nnetreact start      Start both services or specify backend or frontend\n                    Add --watch for .NET Hot Reload or --plain for combined logs\n--config PATH       Use ./configs/dev.yaml with start, doctor or validate\nPlayground helpers: ls, cat PATH, clear, ↑ ↓ history, Tab to complete')
  }
  if(session){
    if(w.failure==='reload' && ['y','yes','a','n','no','v'].includes(cmd)){
      if(['n','no','v'].includes(cmd)) return print('Changes were not applied. Restart the backend to load the new code.','hint')
      if(w.running.backend) stop('backend')
      runService(w,'backend')
      return w
    }
    if(cmd==='status'){
      w.targets.forEach(s=>{
        const problem=failureStatus(w,s)
        print(s.padEnd(10)+(problem || (w.running[s]?'Running   '+endpoint(w,s):'Stopped')),problem?'error':w.running[s]?'ok':'hint')
      })
      return w
    }
    if(cmd==='validate') return print(w.activeConfig+' is valid.','ok')
    const parts=cmd.split(' ')
    const [action,target]=parts
    if(parts.length!==2 || !['restart','build','stop','start'].includes(action))
      return fail('Type help for session commands or exit to return to the project prompt.')
    const ids=w.targets.filter(s=>target==='all'||s===target||(s==='backend'?['dotnet','.net']: [w.name.toLowerCase()]).includes(target))
    if(!ids.length) return fail('Choose '+[...w.targets,'all'].join(' or ')+'.')
    if(action==='build'){
      const buildable=ids.filter(s=>s==='backend'||w.name!=='Expo')
      if(!buildable.length) return fail('This Expo sample has no npm build script.')
      if(buildable.length<ids.length) print('Skipping Expo. No build script defined.','hint')
      const live=buildable.filter(s=>w.running[s])
      if(!live.length) return build(buildable)
      w.pending=buildable
      return print('Stop '+live.join(' and ')+' before building? [y/N]','hint')
    }
    for(const id of ids){
      if(action==='restart' && w.running[id]) stop(id)
      if(action==='stop') w.running[id]?stop(id):print(id+' is already stopped.')
      else w.running[id]?print(id+' is already running.'):runService(w,id)
    }
    return w
  }
  if(cmd==='ls'||cmd==='dir') return print(Object.keys(w.files).join('\n'))
  if(cmd.startsWith('cat ')||cmd.startsWith('type ')){
    const path=cmd.slice(cmd.indexOf(' ')+1).replace(/^\.\//,'')
    const file=Object.keys(w.files).find(f=>f.toLowerCase()===path)
    return file?print(w.files[file]):fail('File not found. Type ls for sample paths.')
  }
  if(cmd==='netreact --version'||cmd==='netreact -v') return print(releases[0].version)
  if(cmd==='netreact --info') return print('NetReact DevRunner '+releases[0].version+'   ·   browser simulation\nConfig: ~/Store/devrunner.yaml')
  const help=/^netreact (start|doctor|validate) (?:--help|-h)$/.exec(cmd)
  if(help) return print('netreact '+help[1]+(help[1]==='start'?' [backend|frontend] [--watch] [--plain]':'')+' [--config PATH]\nSample config: ./configs/dev.yaml')
  if(!/^netreact (start|doctor|validate)( |$)/.test(cmd))
    return fail('Unknown command. Type help to see what this playground supports.')
  const options=parseCommand(cmd)
  if(typeof options==='string') return fail(options)
  const {action,target,path,plain,watch}=options
  if(!Object.hasOwn(w.files,path)) return fail(path===config?
    'Missing devrunner.yaml. Run netreact init first.':
    'Config not found in this sample: '+path+'. Try --config ./configs/dev.yaml.')
  const api=configuredApi(w.files,path)
  if(!api) return fail('Configuration does not match the sample projects.')
  if(action!=='start'){
    if(action==='doctor') print('Sample environment   ·   .NET SDK, Node.js and npm ready','ok')
    return print(path+' is valid. Both project folders found.','ok')
  }
  w.activeConfig=path
  w.api=api
  w.plain=plain
  w.watch=watch && target!=='frontend'
  w.targets=services.filter(id=>!target || id===target)
  w.logs={backend:[],frontend:[]}
  print('Using '+path,'hint')
  if(w.watch) print('.NET Hot Reload enabled.','hint')
  w.startup=w.targets.includes('backend')?'building':'starting'
  return print(w.startup==='building'?'Building '+w.api.split('/').pop()+'…':launchMessage(w))
}

// Describe only predefined sample choices. Never share terminal input or replay commands from a URL.
export function sessionQuery(w:Workspace){
  const params=new URLSearchParams({stack:w.name.toLowerCase()})
  const api=configuredApi(w.files,config)
  if(api) params.set('api',projectName(api))
  if(w.candidates.length) params.set('choose','1')
  if(w.activeConfig===customConfig) params.set('config','custom')
  if(w.targets.length) params.set('run',w.targets.length===2?'all':w.targets[0])
  if(w.watch) params.set('watch','1')
  if(w.plain) params.set('plain','1')
  const scenario=w.failure || w.queuedFailure
  if(scenario) params.set('scenario',scenario)
  if(w.repaired) params.set('repaired','1')
  if(!w.startup){
    for(const id of w.targets) if(!w.running[id]) params.append('stopped',id)
  }
  return params.toString()
}

export function restoreSession(initial:Workspace,query:string){
  const params=new URLSearchParams(query)
  const api=findApis(initial.files).find(file=>projectName(file)===params.get('api'))
  let w=api?execute(execute(initial,'netreact init'),projectName(api)):initial
  if(!api && params.get('choose')==='1') return execute(w,'netreact init')
  const custom=params.get('config')==='custom'
  const watch=params.get('watch')==='1'
  const scenario=params.get('scenario')
  const run=params.get('run')
  if(scenario && Object.hasOwn(scenarios,scenario)){
    if(custom) w.activeConfig=customConfig
    w.watch=watch
    w=simulateFailure(w,scenario as Scenario)
  }else if((api||custom) && ['all','backend','frontend'].includes(run??'')){
    const target=run==='backend'||run==='frontend'?' '+run:''
    w=submitCommand(w,(custom?customStart:'netreact start')+target+(watch?' --watch':'')+(params.get('plain')==='1'?' --plain':''))
  }
  if(params.has('stopped')||params.has('repaired')){
    while(w.startup) w=advanceStartup(w)
    if(params.get('repaired')==='1') w=repairSample(w)
    for(const id of w.targets) if(params.getAll('stopped').includes(id) && w.running[id] && !w.plain) w=execute(w,'stop '+id)
  }
  return w
}
