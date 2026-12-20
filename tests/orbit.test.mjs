import { test } from 'node:test'
import assert from 'node:assert/strict'
import { services, sequence, message } from '../src/components/orbitSession.ts'

test('orbit keeps the same demo ports as the Playground', () => {
  assert.deepEqual(services.map(s => s.port), [5083, 5173, 4200, 8081])
})

test('restarting a service shuts down before building and launching', () => {
  const steps=sequence('restart')
  assert.deepEqual(steps.map(([,phase])=>phase), ['Stopping','Building','Starting','Running'])
  assert.equal(steps[0][0],0)
  for (let i=1; i<steps.length; i++) assert.ok(steps[i][0]>steps[i-1][0])
})

test('power stop stays stopped, starting only shows the selected service logs', () => {
  assert.deepEqual(sequence('stop').map(([,phase])=>phase),['Stopping','Stopped'])
  assert.deepEqual(sequence('start').map(([,phase])=>phase),['Building','Starting','Running'])
  for(const service of services){
    const lines=sequence('start').map(([,phase])=>message({service,phase}))
    assert.equal(lines[1],service.launch)
    assert.ok(lines[2].includes(String(service.port)))
  }
})
