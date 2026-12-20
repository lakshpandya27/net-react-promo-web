import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readStars, savedStars } from '../src/githubStars.ts'

test('a numeric public star badge avoids the anonymous REST quota',async()=>{
  for(const [message,expected] of [['0',0],['4',4],['1,234',1234]]){
    const stars=await readStars(async url=>{
      assert.ok(url.startsWith('https://img.shields.io/github/stars/'))
      return {message}
    })
    assert.equal(stars.count,expected)
    assert.equal(stars.saved,false)
  }
})
test('rounded or unavailable badges fall back to the exact repository total',async()=>{
  for(const badge of [undefined,{message:'1.2k'},{message:'unknown'}]){
    const stars=await readStars(async url=>url.includes('api.github.com')?{stargazers_count:1202}:badge)
    assert.equal(stars.count,1202)
  }
})
test('rate limits and invalid responses retain a dated, verified reading',async()=>{
  const stars=await readStars(async ()=>({message:'API rate limit exceeded'}))
  assert.deepEqual(stars,{...savedStars(),saved:true})
})
