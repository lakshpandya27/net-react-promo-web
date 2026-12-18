import type { FrontendStackName, FrontendDemo } from './types/index.ts'

export const config = 'devrunner.yaml'
const services = ['backend', 'frontend'] as const
export type Service = typeof services[number]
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
  running: Record<Service,boolean>
  targets: Service[]
  pending: Service[]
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
  return {name,demo,files:sample(name),history:[],running:{backend:false,frontend:false},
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

function detect(files:Files,api:string) {
  if(!findApis(files).includes(api)) return
  const paths=Object.keys(files)
  const pkg=paths.find(path=>path.endsWith('/package.json'))
  if(!api || !pkg) return
  const folder=pkg.slice(0,pkg.lastIndexOf('/'))
  const {scripts,dependencies}=JSON.parse(files[pkg])
  const start=!!(files[folder+'/angular.json'] || dependencies.expo)
  if(!(start?scripts.start:scripts.dev)) return
  const yaml=['version: 1','services:','  backend:',
    '    workingDirectory: "./'+api.slice(0,api.lastIndexOf('/'))+'"','    command: dotnet',
    '    args: [run, --project, "'+api.split('/').pop()+'"]','  frontend:',
    '    workingDirectory: "./'+folder+'"','    command: npm','    args: '+(start?'[start]':'[run, dev]')].join('\n')
  return {api,pkg,yaml}
}

export function endpoint(w:Workspace,s:Service){
  if(s==='frontend') return w.demo.url
  return projectName(w.api)==='Orders.Api'?'http://localhost:5091':'http://localhost:5083'
}

export function examples(w:Workspace) {
  if(w.candidates.length) return w.candidates.map(projectName)
  if(w.pending.length) return ['y','n']
  if(w.targets.length) return ['status', ...w.targets.map(s=>'restart '+s), 'build all','validate','exit','help']
  if(!w.files[config]) return ['netreact init','ls','netreact --version','help']
  return ['netreact start','netreact doctor','netreact validate','netreact start --watch','cat '+config]
}

export function execute(prev:Workspace, raw:string):Workspace {
  const input=raw.trim()
  if(!input && !prev.pending.length) return prev
  const w:Workspace={...prev,history:[...prev.history,input].slice(-100),lines:prev.lines.slice(-350),
    logs:{...prev.logs},running:{...prev.running}}
  const cmd=input.toLowerCase().replace(/\s+/g,' ')
  const print=(text:string,tone:Tone='plain')=>{w.lines.push({text,tone});return w}
  const fail=(text:string)=>print(text,'error')
  const writeLog=(id:Service,...lines:string[])=>{ w.logs[id]=[...w.logs[id],...lines].slice(-200) }
  const run=(id:Service)=>{
    w.running[id]=true
    const url=endpoint(w,id)
    writeLog(id,...(id==='backend'?[(w.watch?'> dotnet watch --project ':'> dotnet run --project ')+w.api.split('/').pop(),'Now listening on: '+url,'Hosting environment: Development']:w.demo.logs))
    print((id==='backend'?projectName(w.api):w.name)+'   '+url,'ok')
  }
  const stop=(id:Service)=>{
    w.running[id]=false
    writeLog(id,'Service stopped.')
    print(id+' stopped.')
  }
  const build=(ids:Service[])=>{
    w.pending=[]
    for(const id of ids){
      if(w.running[id]) stop(id)
      const result=id==='backend'?'dotnet build '+w.api:'npm run build'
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
  if(cmd==='exit' || cmd==='ctrl+c'){
    w.targets.filter(s=>w.running[s]).forEach(stop)
    w.targets=[]
    w.pending=[]
    w.watch=false
    return print(session?'Session ended. Your configuration is still available.':'Already at the project prompt.','hint')
  }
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
      'netreact init       Detect the sample projects and write devrunner.yaml\nnetreact doctor     Check the sample environment\nnetreact validate   Check the generated config\nnetreact start      Start both services or specify backend or frontend\n                    Add --watch for .NET Hot Reload\nPlayground helpers: ls, cat PATH, clear, ↑ ↓ history, Tab to complete')
  }
  if(session){
    if(cmd==='status'){
      w.targets.forEach(s=>print(s.padEnd(10)+(w.running[s]?'Running   '+endpoint(w,s):'Stopped'),w.running[s]?'ok':'hint'))
      return w
    }
    if(cmd==='validate') return print('devrunner.yaml is valid.','ok')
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
      else w.running[id]?print(id+' is already running.'):run(id)
    }
    return w
  }
  if(cmd==='ls'||cmd==='dir') return print(Object.keys(w.files).join('\n'))
  if(cmd.startsWith('cat ')||cmd.startsWith('type ')){
    const path=cmd.slice(cmd.indexOf(' ')+1).replace(/^\.\//,'')
    const file=Object.keys(w.files).find(f=>f.toLowerCase()===path)
    return file?print(w.files[file]):fail('File not found. Type ls for sample paths.')
  }
  if(cmd==='netreact --version'||cmd==='netreact -v') return print('0.7.3')
  if(cmd==='netreact --info') return print('NetReact DevRunner 0.7.3   ·   browser simulation\nConfig: ~/Store/devrunner.yaml')
  if(cmd==='netreact start --help') return print('netreact start [backend|frontend] [--watch]')
  const found=detect(w.files,w.api)
  const start=/^netreact start(?: (backend|frontend))?( --watch)?$/.exec(cmd)
  if(!start && cmd!=='netreact doctor' && cmd!=='netreact validate')
    return fail('Unknown command. Type help to see what this playground supports.')
  if(!w.files[config]) return fail('Missing devrunner.yaml. Run netreact init first.')
  if(!found || w.files[config]!==found.yaml) return fail('Configuration does not match the sample projects.')
  if(!start){
    if(cmd==='netreact doctor') print('Sample environment   ·   .NET SDK, Node.js and npm ready','ok')
    return print('devrunner.yaml is valid. Both project folders found.','ok')
  }
  w.watch=!!start[2] && start[1]!=='frontend'
  w.targets=services.filter(id=>!start[1] || id===start[1])
  if(w.watch) print('.NET Hot Reload enabled.','hint')
  w.targets.forEach(run)
  return print('Open a service tab for logs. Try status, restart '+w.targets[0]+', build all or exit.','hint')
}
