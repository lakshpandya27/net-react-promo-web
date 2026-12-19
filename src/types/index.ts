import type { LucideIcon } from 'lucide-react'

export interface Feature {
  icon: LucideIcon
  title: string
  description: string
  shortcut: string
  docs: string
}

export interface Stack {
  name: string
  detail: string
  className: string
}

export interface CommandExample {
  id: string
  label: string
  title: string
  description: string
  code: string
}

export interface FaqItem {
  question: string
  answer: string
}

export type FrontendStackName = 'React' | 'Angular' | 'Expo'

export interface FrontendDemo {
  args: string
  logs: string[]
  url: string
}

export interface StackControl {
  stackName: FrontendStackName
  setStackName: (name: FrontendStackName) => void
}
