import { releases } from './data/releases.ts'

export const chapters = [
  ['install','Installation'],['detection','Project detection'],['configuration','Configuration'],
  ['react','React with Vite'],['angular','Angular'],['expo','React Native with Expo'],
  ['launch','Running services'],['cli','CLI reference'],['shortcuts','Keyboard shortcuts'],
  ['troubleshooting','Troubleshooting'],['errors','Errors & fixes'],
  ['internals','Under the hood'],['release','Version history'],['contribute','How to contribute']
] as const

export function docsPath(topic:string){
  return topic==='install'?'/docs/':'/docs/'+topic+'/'
}

export function validTopic(path:string){
  const topic=path.replace(/\/$/,'')
  return topic==='/docs' || chapters.some(([id])=>topic==='/docs/'+id)
    || releases.some(({version})=>topic==='/docs/release/'+version)
}
