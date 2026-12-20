import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapters, docsPath, validTopic } from '../src/routes.ts'
import { releases } from '../src/data/releases.ts'

test('clean Docs URLs map each chapter to a distinct static directory',()=>{
  const paths=chapters.map(([id])=>docsPath(id))
  assert.equal(new Set(paths).size,chapters.length)
  assert.equal(docsPath('install'),'/docs/')
  assert.equal(docsPath('configuration'),'/docs/configuration/')
  for (const path of paths) assert.match(path,/^\/docs\/(?:[a-z]+\/)?$/)
})

test('recognise docs routes and reject broken chapter and release URLs',()=>{
  for(const [id] of chapters) assert.ok(validTopic(docsPath(id)))
  for(const {version} of releases) assert.ok(validTopic('/docs/release/'+version+'/'))
  for(const path of ['/docs/unknown','/docs/launch/wrong','/docs/release/0.0.999/','/why/']) assert.equal(validTopic(path),false)
})

test('each old release fragment maps to a clean version URL',()=>{
  for(const {version} of releases){
    assert.equal(docsPath('release/'+version),'/docs/release/'+version+'/')
  }
})
