export const repository='Tanish15-gif/netreact-devrunner'
const cacheKey='netreact:'+repository+':stars'
// Verified against the repository's public stargazer counter.
const snapshot={count:4, date:'2026-12-19'}
type Reading=typeof snapshot

function valid(n:unknown): n is number {
  return typeof n==='number' && Number.isSafeInteger(n) && n>=0
}

export function savedStars():Reading {
  try {
    const saved=JSON.parse(window.localStorage.getItem(cacheKey)??'null')
    if(valid(saved?.count) && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) && saved.date>=snapshot.date) return saved
  } catch { /* Storage can be disabled. */ }
  return snapshot
}

export async function readStars(request:(url:string)=>Promise<unknown>) {
  // The public badge caches GitHub's total independently of the visitor's REST quota.
  const badge=await request('https://img.shields.io/github/stars/'+repository+'.json?style=flat')
  const value=badge && typeof badge==='object' && 'message' in badge ? badge.message : null
  // A rounded badge such as 1.2k is unsuitable for an exact count.
  let count:unknown=typeof value==='string' && /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)
    ? Number(value.replaceAll(',','')) : undefined
  if(!valid(count)){
    const repo=await request('https://api.github.com/repos/'+repository)
    count=repo && typeof repo==='object' && 'stargazers_count' in repo ? repo.stargazers_count : undefined
  }
  if(!valid(count)) return {...savedStars(),saved:true}
  const reading={count,date:new Date().toISOString().slice(0,10)}
  try {window.localStorage.setItem(cacheKey,JSON.stringify(reading))} catch { /* Keep the current reading in memory. */ }
  return {...reading,saved:false}
}
