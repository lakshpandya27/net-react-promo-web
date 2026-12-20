import { useState } from 'react'
import type { FrontendStackName } from '../types'
import { frontendStackNames } from '../data/content'

const stackKey='netreact:frontend'
let lastStack: FrontendStackName | undefined
function initialStack():FrontendStackName{
  if (lastStack) return lastStack
  try{
    const saved=sessionStorage.getItem(stackKey)
    return frontendStackNames.find(name=>name===saved)??'React'
  }catch{return 'React'}
}

export function useFrontendStack(){
  const [stackName,selectStack] = useState(initialStack)
  function setStackName(name:FrontendStackName){
    lastStack = name
    selectStack(name)
    try{sessionStorage.setItem(stackKey,name)}catch{ /* Selection still works without browser storage. */ }
  }
  return {stackName,setStackName}
}
