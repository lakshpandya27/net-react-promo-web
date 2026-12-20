import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateConfig, initialSetup, replaceDraft, restoreDraft } from '../src/configuration.ts'

test('default scripts respect the framework and leave port selection to each project', () => {
  for (const stack of ['React', 'Angular', 'Expo']) {
    const {yaml, launch, script, install} = generateConfig(stack, initialSetup)
    assert.equal(script, stack === 'React' ? 'npm run dev' : 'npm start')
    assert.equal(install, 'npm install --prefix ./frontend')
    assert.ok(yaml.includes(stack === 'React' ? 'args: [run, dev]' : 'args: [start]'))
    assert.doesNotMatch(yaml, /--urls|--port|--watch/)
    assert.equal(launch, 'netreact start')
  }
})

test('watch is a NetReact switch and forwarded ports belong to their own services', () => {
  const custom = {...initialSetup, apiPort:'5100', clientPort:'8082', watch:true, project:'My store.csproj'}
  const {yaml,launch} = generateConfig('Expo', custom)
  assert.ok(yaml.includes('args: [run, --project, "My store.csproj", --, --urls, "http://localhost:5100"]'))
  assert.ok(yaml.includes('args: [start, --, --port, "8082"]'))
  assert.equal(launch, 'netreact start --watch')
  assert.ok(yaml.endsWith('# Launch with ' + launch + '\n'))
  assert.doesNotMatch(yaml, /args: .*watch/)
})

test('invalid, conflicting ports or invalid project names prevent export', () => {
  for (const invalid of [{apiPort:'0'}, {clientPort:'65536'}, {apiPort:'1e3'}, {apiPort:'2',clientPort:'2'},
    {clientPort:'-9'}, {project:'Store.sln'}, {project:'../Store.csproj'}]) {
    const config = generateConfig('React', {...initialSetup, ...invalid})
    assert.equal(config.yaml, '')
    assert.ok(Object.keys(config.errors).length > 0)
  }
})

test('quoted folder names round-trip and empty folders revert to visible defaults', () => {
  const backend = 'C:\\Projects\\Store #1'
  const {yaml} = generateConfig('Angular', {...initialSetup, backend, frontend:' '})
  assert.ok(yaml.includes('workingDirectory: ' + JSON.stringify(backend)))
  assert.ok(yaml.includes('workingDirectory: "./frontend"'))
})

test('Quick Start uses the same folder as YAML and treats paths as literal arguments', () => {
  for (const [frontend,expected] of [
    [' ', './frontend'], [' ./apps/web ', './apps/web'], ['-dev', './-dev'],
    ['Store #1 & Web', '"Store #1 & Web"'], ["O'Brien", '"O\'Brien"'],
    ['C:\\Store\\My App', "'C:\\Store\\My App'"],
    ['$(echo hello); $HOME', "'$(echo hello); $HOME'"],
    ['app/α', "'app/α'"],
  ]) {
    const config=generateConfig('Expo',{...initialSetup,frontend,watch:true})
    assert.equal(config.install,'npm install --prefix '+expected)
    assert.ok(config.yaml.includes('workingDirectory: '+JSON.stringify(frontend.trim()||initialSetup.frontend)))
    assert.equal(config.launch,'netreact start --watch')
  }
  for (const frontend of ["name'; echo something", 'name’; echo something', 'a\nb']) {
    assert.equal(generateConfig('Angular',{...initialSetup,frontend}).install,null)
  }
})

test('using builder output resumes live updates and keeps even an empty draft recoverable', () => {
  for (const draft of ['', '# manual edit\nversion: 1']) {
    const replaced=replaceDraft({draft})
    assert.equal(replaced.draft,undefined)
    assert.equal(restoreDraft(replaced).draft,draft)
    const edited={...replaced,draft:'new changes'}
    assert.equal(restoreDraft(restoreDraft(edited)).draft,'new changes')
  }
})

test('builder fields, editor changes and undo survive remounts and same-tab reloads', async t => {
  const storage=new Map()
  const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)
  }})
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'sessionStorage',original)
    else delete globalThis.sessionStorage
  })
  const state={setup:{...initialSetup,frontend:'my app',watch:true,apiPort:'5031'},draft:'',previous:'my YAML'}
  const page=await import('../src/configuration.ts?initial')
  page.saveWorkflow(state)
  assert.deepEqual(page.readWorkflow(),state)
  const reload=await import('../src/configuration.ts?reload')
  assert.deepEqual(reload.readWorkflow(),state)
  Object.defineProperty(globalThis,'sessionStorage',{get(){throw new Error('blocked')}})
  const blocked=await import('../src/configuration.ts?blocked')
  assert.deepEqual(blocked.readWorkflow(),{setup:initialSetup})
  blocked.saveWorkflow(state)
  assert.deepEqual(blocked.readWorkflow(),state)
})
