import { Link, useHref } from 'react-router-dom'

export function Brand({ footer = false }: { footer?: boolean }) {
  return <Link className="brand inline-flex items-center gap-2" to="/" aria-label="NetReact DevRunner home">
    <img src={useHref('/favicon.svg')} width="36" height="34" alt="" />
    NetReact{footer && <span className="font-normal text-sm tracking-normal">DevRunner</span>}
  </Link>
}
