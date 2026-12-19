import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapters, docsPath } from '../src/routes.ts'
import { releases } from '../src/data/releases.ts'

test('clean Docs URLs map each chapter to a distinct static directory',()=>{
  const paths=chapters.map(([id])=>docsPath(id))
  assert.equal(new Set(paths).size,chapters.length)
  assert.equal(docsPath('install'),'/docs/')
  assert.equal(docsPath('configuration'),'/docs/configuration/')
  for (const path of paths) assert.match(path,/^\/docs\/(?:[a-z]+\/)?$/)
})

test('each old release fragment maps to a clean version URL',()=>{
  for(const {version} of releases){
    assert.equal(docsPath('release/'+version),'/docs/release/'+version+'/')
  }
})
