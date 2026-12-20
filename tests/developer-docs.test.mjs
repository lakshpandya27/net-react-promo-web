import { test } from 'node:test'
import assert from 'node:assert/strict'
import { commands, filterCommands } from '../src/data/cli.ts'
import { chapters, docsPath, validTopic } from '../src/routes.ts'

test('framework, CLI and internals guides have distinct Docs routes',()=>{
  for(const id of ['react','angular','expo','cli','internals']){
    assert.equal(chapters.filter(([key])=>key===id).length,1)
    assert.ok(validTopic(docsPath(id)))
    assert.ok(validTopic('/docs/'+id))
  }
})

test('each CLI row is addressable and examples belong to the correct command context',()=>{
  assert.equal(new Set(commands.map(item=>item.id)).size,commands.length)
  for(const row of commands){
    assert.equal(row.example.startsWith('netreact '),row.scope==='Terminal')
    assert.ok(filterCommands(row.example,row.scope).includes(row))
  }
})

test('filtering matches flags and explanations with case and spacing differences',()=>{
  assert.equal(filterCommands('  --PLAIN   output ', 'All')[0].id,'plain')
  assert.equal(filterCommands('restart backend','Session')[0].id,'restart')
  assert.equal(filterCommands('restart backend','Terminal').length,0)
  assert.equal(filterCommands('--watch','Session').length,0)
  assert.equal(filterCommands('  ','All').length,commands.length)
  assert.deepEqual(filterCommands('no-such-command','All'),[])
})
