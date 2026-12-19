export type SearchTopic = {id:string; title:string; lines:string[]; anchors?:string[]}

function normalize(value:string){
  return value.toLowerCase().replace(/\s*\+\s*/g,'+').replace(/\s+/g,' ').trim()
}

export function searchTopics(topics:SearchTopic[],query:string){
  const phrase=normalize(query)
  if(!phrase) return []
  const terms=phrase.split(' ')
  return topics.flatMap(topic=>{
    const title=normalize(topic.title)
    const lines=topic.lines.map(normalize)
    const body=[title,...lines].join(' ')
    if(!terms.every(term=>body.includes(term))) return []
    // Prefer title and phrase matches, then the line with the most search terms.
    const scores=lines.map(line=>(line.includes(phrase)?5:0)+terms.filter(t=>line.includes(t)).length)
    const best=Math.max(0,...scores)
    const bestLine=scores.indexOf(best)
    const line=topic.lines[bestLine]??''
    const anchor=topic.anchors?.[bestLine]
    const match=terms.map(term=>normalize(line).indexOf(term)).filter(n=>n>=0)
    const at=match.length?Math.max(0,Math.min(...match)-24):0
    const snippet=(at?'…':'')+line.slice(at,at+94)+(line.length>at+94?'…':'')
    const score=(title.includes(phrase)?20:0)+terms.filter(t=>title.includes(t)).length*2+best
    return {id:topic.id,title:topic.title,snippet,score,anchor}
  }).sort((a,b)=>b.score-a.score)
}
