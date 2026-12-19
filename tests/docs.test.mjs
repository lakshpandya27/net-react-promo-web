import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchTopics } from '../src/docSearch.ts'
import { releases } from '../src/data/releases.ts'

const topics=[
  {id:'intro',title:'Introduction',lines:['Edit configuration before launch.']},
  {id:'config',title:'Configuration',lines:['Orders.Api', 'netreact start --config ./configs/dev.yaml']},
  {id:'keys',title:'Shortcuts',lines:['Ctrl + C']},
  {id:'release',title:'Version history',lines:releases.map(r=>'v'+r.version+' '+r.title)}
]
test('search ranks titles first, matches commands, phrases and terms across lines',()=>{
  assert.equal(searchTopics(topics,'configuration')[0].id,'config')
  assert.equal(searchTopics(topics,'  NETREACT   start ')[0].id,'config')
  assert.match(searchTopics(topics,'--config orders.api')[0].snippet,/--config|Orders.Api/)
  assert.equal(searchTopics(topics,'ctrl+c')[0].id,'keys')
  assert.match(searchTopics(topics,'0.7.1')[0].snippet,/Backend selection/)
})
test('empty, unknown and special character searches are safe',()=>{
  for(const query of ['','  ','missing','<script>','[.*']) assert.deepEqual(searchTopics(topics,query),[])
})
test('history has unique versions in descending order and valid dates',()=>{
  assert.equal(new Set(releases.map(r=>r.version)).size,releases.length)
  releases.forEach(({version,date},i)=>{
    assert.match(version,/^\d+\.\d+\.\d+$/)
    assert.equal(new Date(date).toISOString().slice(0,10),date)
    if(i) {
      assert.ok(releases[i-1].date>=date)
      assert.ok(releases[i-1].version.localeCompare(version,'en',{numeric:true})>0)
    }
  })
})
