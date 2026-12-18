import { stacks } from '../data/content'

export function Mark({name}:{name:string}) {
  if (name==='dotnet') return <span className="net-mark">.NET</span>
  return <svg width="35" height="35" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
    {name==='react' ? <>
      <circle cx="18" cy="18" r="3"/>
      {[0,60,120].map(angle=><ellipse transform={'rotate('+angle+' 18 18)'} cx="18" cy="18" rx="17" ry="6.5" key={angle} stroke="currentColor" strokeWidth="1.6" fill="none"/>)}
    </> : name==='angular' ?
      <path fillRule="evenodd" d="M18 1 34 7 31.5 28 18 35 4.5 28 2 7ZM18 5 7.2 28H12L14 23H22L24 28H29L18 5ZM18 13 20.5 19H15.5Z"/>
      : <path d="M1.6 27.4 13.8 6.8C14.8 5 16 4 18 4s3.2 1 4.2 2.8l12.2 20.6c1.4 2.3-.8 5.5-3.9 4.1l-11-14.6c-.8-1-2.2-1-3 0l-11 14.6c-3.1 1.4-5.3-1.8-3.9-4.1Z"/>}
  </svg>
}
export function Stacks() {
  const urls=['https://learn.microsoft.com/aspnet/core/','https://react.dev/','https://angular.dev/','https://docs.expo.dev/']
  return <section id="stacks" className="stack-strip page-width" aria-label="Supported frameworks">
    {stacks.map(({name,className},i)=><a key={name} className={className} href={urls[i]} target="_blank" rel="noreferrer">
      <Mark name={className}/>{name}
    </a>)}
  </section>
}
