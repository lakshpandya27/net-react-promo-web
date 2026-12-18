export function Brand({ footer = false }: { footer?: boolean }) {
  return <a className="brand inline-flex items-center gap-2" href="./#top" aria-label="NetReact DevRunner home">
    <img src={import.meta.env.BASE_URL + 'favicon.svg'} width="36" height="34" alt="" />
    NetReact{footer && <span className="font-normal text-sm tracking-normal">DevRunner</span>}
  </a>
}
