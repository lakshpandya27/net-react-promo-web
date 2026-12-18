import type { ReactNode } from 'react'

interface SectionHeadingProps {
  id?: string
  eyebrow: string
  title: ReactNode
  description?: string
  centered?: boolean
}

export function SectionHeading({ id, eyebrow, title, description, centered = false }: SectionHeadingProps) {
  return (
    <div className={`section-heading${centered ? ' section-heading--center' : ''}`}>
      <p className="eyebrow"><span aria-hidden="true" />{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}
