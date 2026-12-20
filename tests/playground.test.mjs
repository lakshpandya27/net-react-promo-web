import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createWorkspace, execute, submitCommand, advanceStartup, config } from '../src/playground.ts'
import { failureStatus, frontendFile, repairSample, restoreSession, sessionQuery, simulateFailure } from '../src/playground.ts'

const fresh = (name='React') => createWorkspace(name,{logs:['server launched'],url:'http://localhost:1234',args:''})
const run = (w,...commands) => commands.reduce(execute,w)

function launch(sample){
  while(sample.startup) sample=advanceStartup(sample)
  return sample
}

test('API crash keeps the frontend running and restarting just the API restores it',()=>{
  const healthy=run(fresh(),'netreact init','2','netreact start')
  const failed=simulateFailure(healthy,'crash')
  assert.equal(failureStatus(failed,'backend'),'Failed')
  assert.equal(healthy.running.backend,true)
  assert.match(failed.logs.backend.at(-1),/Unhandled exception/)
  assert.match(execute(failed,'status').lines.at(-2).text,/Failed/)
  const recovered=execute(failed,'restart backend')
  assert.equal(recovered.failure,undefined)
  assert.ok(recovered.running.backend)
  assert.deepEqual(recovered.logs.frontend,healthy.logs.frontend)
})

test('port collisions and missing binaries persist through restarts until fixed',()=>{
  for(const [scenario,id] of [['port','backend'],['dependencies','frontend']]){
    const setup=run(fresh('Angular'),'netreact init','2')
    const starting=simulateFailure(setup,scenario)
    assert.equal(starting.startup,'building')
    assert.equal(execute(starting,'ctrl+c').queuedFailure,undefined)
    const failed=launch(starting)
    assert.match(failed.logs[id].at(-1),scenario==='port'?/5091/:/ng: command not found/)
    const retry=execute(failed,'restart '+id)
    assert.equal(retry.running[id],false)
    const repaired=repairSample(retry)
    assert.equal(repaired.running[id],false)
    assert.equal(repaired.repaired,true)
    const live=execute(repaired,'restart '+id)
    assert.equal(live.failure,undefined)
    assert.deepEqual(live.running,{backend:true,frontend:true})
  }
})

test('frontend errors affect the source and persist through rebuilds until repaired',()=>{
  for(const stack of ['React','Angular','Expo']){
    const original=fresh(stack)
    const failed=launch(simulateFailure(original,'compile'))
    const path=frontendFile(stack)
    assert.notEqual(original.files[path],failed.files[path])
    assert.equal(failureStatus(failed,'frontend'),'Compile error')
    assert.equal(failed.running.frontend,true)
    const saved=repairSample(failed)
    assert.equal(saved.files[path],original.files[path])
    assert.equal(saved.failure,undefined)
    assert.equal(execute(failed,'exit').files[path],original.files[path])
    if(stack!=='Expo'){
      const retry=run(failed,'build frontend','y')
      assert.equal(retry.lines.at(-1).tone,'error')
      assert.equal(execute(repairSample(retry),'restart frontend').failure,undefined)
    }
  }
})

test('watch prompts preserve service state on refusal and restart on acceptance',()=>{
  const w=launch(simulateFailure(fresh(),'reload'))
  assert.equal(w.watch,true)
  assert.equal(execute(w,'n').failure,'reload')
  for(const answer of ['y','a','restart backend']){
    const live=execute(w,answer)
    assert.equal(live.failure,undefined)
    assert.ok(live.logs.backend.includes('Service stopped.'))
  }
})

test('share links reproduce sample choices without command history or arbitrary parameters',()=>{
  const live=run(fresh('Expo'),'netreact init','1','netreact start --config configs/dev.yaml --watch','sensitive')
  for(const sample of [live,execute(live,'stop frontend'),simulateFailure(live,'crash'),repairSample(simulateFailure(live,'dependencies'))]){
    const link=sessionQuery(sample)
    assert.doesNotMatch(link,/sensitive/)
    const cloned=launch(restoreSession(fresh('Expo'),link))
    assert.equal(cloned.api,sample.api)
    assert.equal(cloned.activeConfig,sample.activeConfig)
    assert.equal(cloned.files[config],sample.files[config])
    assert.deepEqual(cloned.running,sample.running)
    assert.equal(cloned.failure,sample.failure)
    assert.equal(cloned.repaired,sample.repaired)
    assert.ok(cloned.watch)
  }
  assert.deepEqual(restoreSession(fresh(),'scenario=constructor&run=invalid&command=ls'),fresh())
  assert.equal(launch(restoreSession(fresh(),'scenario=crash')).failure,'crash')
})

test('a simulated start reveals services only after building and launching',()=>{
  const setup=run(fresh(),'netreact init','2')
  const building=submitCommand(setup,'netreact start --watch')
  assert.equal(building.startup,'building')
  assert.match(building.lines.at(-1).text,/Building Orders.Api.csproj/)
  assert.equal(submitCommand(building,'netreact start'),building)
  const starting=advanceStartup(building)
  assert.equal(starting.startup,'starting')
  const live=advanceStartup(starting)
  for(const state of [building,starting]){
    assert.deepEqual(state.running,{backend:false,frontend:false})
    assert.deepEqual(state.logs,{backend:[],frontend:[]})
    const cancelled=submitCommand(state,'ctrl+c')
    assert.equal(advanceStartup(cancelled),cancelled)
    assert.equal(cancelled.startup,undefined)
    assert.deepEqual(cancelled.targets,[])
    assert.equal(cancelled.files[config],setup.files[config])
  }
  assert.deepEqual(live.running,{backend:true,frontend:true})
  assert.match(live.logs.backend[0],/dotnet watch/)
  assert.equal(live.startup,undefined)
})

test('frontend-only startup skips .NET, plain output waits, and errors are immediate',()=>{
  const sample=fresh('Expo')
  const front=submitCommand(sample,'netreact start frontend --config configs/dev.yaml --plain')
  assert.equal(front.startup,'starting')
  assert.deepEqual(advanceStartup(front).running,{backend:false,frontend:true})
  const build=submitCommand(sample,'netreact start backend --plain --config ./configs/dev.yaml')
  assert.equal(build.startup,'building')
  assert.ok(!build.lines.some(line=>line.text.includes('Now listening')))
  const api=advanceStartup(advanceStartup(build))
  assert.ok(api.lines.some(line=>line.text.includes('[backend stdout] Now listening')))
  assert.deepEqual(api.running,{backend:true,frontend:false})
  for(const cmd of ['netreact start','netreact start --bad','netreact start --config missing.yaml']){
    const result=submitCommand(sample,cmd)
    assert.equal(result.startup,undefined)
    assert.equal(result.lines.at(-1).tone,'error')
  }
})

for (const name of ['React','Angular','Expo']) {
  test(name+' discovers both projects, validates and launches',()=>{
    const initial=fresh(name)
    assert.equal(execute(initial,'netreact start').targets.length,0)
    const setup=run(initial,'netreact init','1')
    assert.ok(!initial.files[config])
    assert.match(setup.files[config],/--project, "Store.Api.csproj"/)
    assert.ok(setup.files[config].includes(name==='Expo'?'./mobile':'./web'))
    assert.ok(setup.files[config].includes(name==='React'?'[run, dev]':'[start]'))
    assert.equal(execute(setup,'netreact init').lines.at(-1).tone,'error')
    for(const cmd of ['netreact validate','netreact doctor']){
      assert.equal(execute(setup,cmd).lines.at(-1).tone,'ok')
    }
    const live=execute(setup,'netreact start')
    assert.deepEqual(live.running,{backend:true,frontend:true})
    const restarted=execute(live,'restart frontend')
    assert.deepEqual(restarted.logs.backend,live.logs.backend)
    assert.ok(restarted.logs.frontend.length>live.logs.frontend.length)
    assert.deepEqual(execute(restarted,'exit').running,{backend:false,frontend:false})
  })
}

test('build waits for consent and only stops the requested service',()=>{
  const ask=run(fresh(),'netreact init','1','netreact start','build backend')
  assert.deepEqual(ask.pending,['backend'])
  for(const cmd of ['n','no','']){
    const cancel=execute(ask,cmd)
    assert.deepEqual(cancel.running,ask.running)
    assert.deepEqual(cancel.pending,[])
  }
  assert.deepEqual(execute(ask,'invalid').pending,['backend'])
  assert.deepEqual(execute(ask,'y').running,{backend:false,frontend:true})
  assert.deepEqual(execute(ask,'ctrl+c').targets,[])
})
test('Expo skips unavailable build script',()=>{
  const live=run(fresh('Expo'),'netreact init','1','netreact start')
  assert.equal(execute(live,'build frontend').lines.at(-1).tone,'error')
  assert.deepEqual(run(live,'build all','yes').running,{backend:false,frontend:true})
})
test('watch single service, clear console, and preserve config after exit',()=>{
  const live=run(fresh(),'netreact init','1','netreact start backend --watch')
  assert.equal(live.watch,true)
  assert.deepEqual(live.targets,['backend'])
  assert.equal(execute(live,'restart frontend').lines.at(-1).tone,'error')
  assert.equal(execute(live,'cls').lines.length,0)
  assert.equal(run(live,'exit','cat devrunner.yaml').lines.at(-1).text,live.files[config])
})
test('unknown input and host paths are rejected',()=>{
  for(const cmd of ['cat ../../etc/passwd','cat constructor','netreact start; exit','npm install','<script>']){
    assert.equal(execute(fresh(),cmd).lines.at(-1).tone,'error')
  }
})
test('detection depends on sample files',()=>{
  const w=fresh('Angular')
  delete w.files['web/angular.json']
  assert.ok(!run(w,'netreact init','1').files[config])
})

test('init waits for a valid choice, supports cancel and keeps the chosen API',()=>{
  const ask=execute(fresh(),'netreact init')
  assert.equal(ask.candidates.length,2)
  assert.ok(!ask.files[config])
  assert.deepEqual(execute(ask,'3').candidates,ask.candidates)
  for(const cmd of ['cancel','ctrl+c']){
    const cancelled=execute(ask,cmd)
    assert.deepEqual(cancelled.candidates,[])
    assert.ok(!cancelled.files[config])
  }
  for(const cmd of ['2','Orders.Api']){
    const chosen=run(ask,cmd,'netreact validate','netreact start','restart backend')
    assert.match(chosen.files[config],/src\/Orders.Api/)
    assert.doesNotMatch(chosen.files[config],/Store.Api/)
    assert.match(chosen.logs.backend.join(' '),/Orders.Api.csproj/)
    const built=run(chosen,'build backend','y')
    assert.match(built.lines.at(-1).text,/Orders.Api.csproj/)
    assert.ok(built.running.frontend)
  }
})
test('one remaining backend is selected automatically',()=>{
  const w=fresh()
  delete w.files['src/Store.Api/Store.Api.csproj']
  const setup=execute(w,'netreact init')
  assert.deepEqual(setup.candidates,[])
  assert.match(setup.files[config],/Orders.Api.csproj/)
})

for (const name of ['React','Angular','Expo']) {
  test(name+' custom config launches Orders before init, preserving default selection',()=>{
    const w=fresh(name)
    const alt='configs/dev.yaml'
    assert.ok(w.files[alt].includes('../src/Orders.Api'))
    assert.ok(w.files[alt].includes(name==='Expo'?'../mobile':'../web'))
    for(const cmd of ['netreact validate --config ./configs/dev.yaml','netreact doctor --config=".\\configs\\dev.yaml"']){
      assert.match(execute(w,cmd).lines.at(-1).text,/configs\/dev.yaml is valid/)
    }
    const start='netreact start --config ./configs/dev.yaml'
    const first=execute(w,start)
    assert.equal(first.activeConfig,alt)
    assert.ok(first.api.includes('Orders.Api'))
    assert.ok(!first.files[config])
    assert.match(execute(first,'validate').lines.at(-1).text,/configs\/dev.yaml is valid/)
    const setup=run(first,'exit','netreact init','1')
    const live=execute(setup,start)
    assert.ok(live.api.includes('Orders.Api'))
    assert.deepEqual(live.files,setup.files)
    const normal=run(live,'exit','netreact start --config devrunner.yaml')
    assert.equal(normal.api,setup.api)
    assert.equal(normal.activeConfig,config)
    assert.ok(!normal.logs.backend.join(' ').includes('Orders.Api'))
  })
  test(name+' plain output combines logs and disables session actions until exit',()=>{
    const live=run(fresh(name),'netreact init','2','netreact start --plain')
    assert.equal(live.plain,true)
    const text=live.lines.map(l=>l.text).join('\n')
    assert.match(text,/\[backend stdout\] Now listening on: http:\/\/localhost:5091/)
    assert.match(text,/\[frontend stdout\] server launched/)
    assert.doesNotMatch(text,/Open a service tab/)
    for(const cmd of ['build all','restart backend','status','help']){
      const attempt=execute(live,cmd)
      assert.equal(attempt.lines.at(-1).tone,'error')
      assert.deepEqual(attempt.running,live.running)
    }
    const stopped=execute(live,'Ctrl+C')
    assert.equal(stopped.plain,false)
    assert.deepEqual(stopped.running,{backend:false,frontend:false})
    assert.equal(execute(stopped,'netreact start').plain,false)
  })
}

test('flags work in either order with a single service',()=>{
  const live=execute(fresh(),'netreact start --plain --config ./configs/dev.yaml backend --watch')
  assert.deepEqual(live.targets,['backend'])
  assert.ok(live.watch && live.plain)
  assert.match(live.logs.backend[0],/watch .*Orders.Api/)
  assert.equal(live.logs.frontend.length,0)
  const frontend=execute(fresh(),"netreact start frontend --config='configs/dev.yaml' --plain")
  assert.deepEqual(frontend.targets,['frontend'])
  assert.equal(frontend.logs.backend.length,0)
})

test('missing files, duplicate options, unsupported paths and flags do not launch services',()=>{
  const ready=run(fresh(),'netreact init','1')
  for(const args of ['start --config','start --config=','start --config --watch','validate --config ../devrunner.yaml',
    'start --config missing.yaml','start --config constructor','start --config ./web/package.json',
    'doctor --plain','validate --watch','init --config devrunner.yaml','start --plain --plain',
    'start --config devrunner.yaml --config configs/dev.yaml','start --config ./configs/dev.yaml ; ls']){
    const result=execute(ready,'netreact '+args)
    assert.equal(result.lines.at(-1).tone,'error',args)
    assert.deepEqual(result.targets,[],args)
    assert.deepEqual(result.files,ready.files)
  }
  const changed=fresh()
  changed.files['configs/dev.yaml']='invalid'
  assert.equal(execute(changed,'netreact start --config configs/dev.yaml').lines.at(-1).tone,'error')
})
