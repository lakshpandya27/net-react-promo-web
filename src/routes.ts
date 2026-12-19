export const chapters = [
  ['install','Installation'],['detection','Project detection'],['configuration','Configuration'],
  ['launch','Running services'],['shortcuts','Keyboard shortcuts'],['troubleshooting','Troubleshooting'],
  ['release','Version history'],['contribute','How to contribute']
] as const

export function docsPath(topic:string){
  return topic==='install'?'/docs/':'/docs/'+topic+'/'
}
