import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateYaml } from '../src/validateYaml.ts'
import { initialSetup, generateConfig } from '../src/configuration.ts'

test('all generated configurations pass browser validation',()=>{
  for(const stack of ['Angular','React','Expo']){
    const {yaml}=generateConfig(stack,{...initialSetup,project:'My Store.csproj',apiPort:'5083',clientPort:'8081'})
    assert.deepEqual(validateYaml(yaml),[])
  }
})

test('YAML checks accept other service names and multiline arguments',()=>{
  const config=`version: 1
services:
  store:
    workingDirectory: ./src/Store
    command: dotnet
    args:
      - run
      - --project
      - Store.csproj
    readyUrl: https://localhost:5083/health`
  assert.deepEqual(validateYaml(config),[])
})

test('settings problems point to their source lines',()=>{
  const problems=validateYaml(`version: 2
services:
  api:
    workingDirectory: " "
    command: null
    readyUrl: ftp://example.org
    args: [run, null]
    watch: true`)
  assert.deepEqual(problems.map(p=>p.line),[1,4,5,6,7,8])
})

test('reports malformed YAML, duplicate keys, and invalid services',()=>{
  for(const yaml of ['', '[]','version: 1\nservices: {}','version: 1\nservices: [foo', 'version: 1\nservices: {api: null}',
    'version: 1\nservices:\n  app: {command: npm, workingDirectory: ., args: start}',
    'version: 1\nversion: 1\nservices: {api: {command: npm, workingDirectory: .}}']){
    assert.ok(validateYaml(yaml).length,yaml)
  }
})
