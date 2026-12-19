import {
  Activity,
  Command,
  Eye,
  FileCode2,
  Gauge,
  Layers3,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import type { CommandExample, FaqItem, Feature, FrontendDemo, FrontendStackName, Stack } from '../types'

export const frontendDemos: Record<FrontendStackName, FrontendDemo> = {
  React: {
    url: 'http://localhost:5173/',
    args: '[run, dev]',
    logs: ['> npm run dev', 'Vite development server ready', 'Local: http://localhost:5173/'],
  },
  Angular: {
    url: 'http://localhost:4200/',
    args: '[start]',
    logs: ['> npm start', 'Angular development server started', 'Local: http://localhost:4200/'],
  },
  Expo: {
    url: 'exp://192.168.1.12:8081',
    args: '[start]',
    logs: ['> npm start', 'Starting Metro Bundler', 'Metro waiting on exp://192.168.1.12:8081'],
  },
}

export const frontendStackNames: FrontendStackName[] = ['React', 'Angular', 'Expo']

export const features: Feature[] = [
  {
    icon: Layers3,
    title: 'Automatic project detection',
    description: 'Find your API and frontend up to three folders deep. If several match, choose which ones to run.',
    shortcut: 'netreact init',
    docs: '/docs/detection/',
  },
  {
    icon: RotateCcw,
    title: 'Restart one service',
    description: 'Restart the API while your frontend keeps running. Use Ctrl+D on a service tab to stop or start it.',
    shortcut: 'restart backend',
    docs: '/docs/launch/',
  },
  {
    icon: Search,
    title: 'Search service logs',
    description: 'Filter a service’s output by an error message or request path. Press Esc to clear the filter.',
    shortcut: '/',
    docs: '/docs/shortcuts/',
  },
  {
    icon: Activity,
    title: 'Service status at a glance',
    description: 'Check which services are ready, see their URLs and spot warnings or errors in the Services panel.',
    shortcut: 'Ctrl + U',
    docs: '/docs/shortcuts/',
  },
  {
    icon: Gauge,
    title: '.NET Hot Reload',
    description: 'Run your API in watch mode to apply supported C# changes as you save.',
    shortcut: '--watch',
    docs: '/docs/launch/#hot-reload',
  },
  {
    icon: ShieldCheck,
    title: 'Check your setup',
    description: 'Check project paths, the .NET SDK and npm scripts before starting your services.',
    shortcut: 'netreact doctor',
    docs: '/docs/troubleshooting/',
  },
]

export const stacks: Stack[] = [
  { name: 'ASP.NET Core', detail: '.NET 10 & 11', className: 'dotnet' },
  { name: 'React', detail: 'npm run dev', className: 'react' },
  { name: 'Angular', detail: 'npm start', className: 'angular' },
  { name: 'Expo', detail: 'npm start', className: 'expo' },
]

export const commandExamples: CommandExample[] = [
  {
    id: 'quickstart',
    label: 'Quick start',
    title: 'Get a project running',
    description: 'Generate a starter config, check it, then launch both services.',
    code: 'dotnet tool install -g NetReact.DevRunner\nnetreact init\nnetreact doctor\nnetreact start',
  },
  {
    id: 'watch',
    label: 'Hot Reload',
    title: 'Work with .NET watch',
    description: 'Start both services with the backend in .NET watch mode.',
    code: 'netreact start --watch\n\n# Or run just the backend:\nnetreact start backend --watch',
  },
  {
    id: 'config',
    label: 'Custom config',
    title: 'Choose a config file',
    description: 'Validate a config or launch from an alternate YAML path.',
    code: 'netreact validate --config ./configs/dev.yaml\nnetreact start --config ./configs/dev.yaml',
  },
  {
    id: 'commands',
    label: 'CLI commands',
    title: 'Inspect and manage',
    description: 'Check your setup, run a single service or stream labeled logs.',
    code: 'netreact doctor\nnetreact start frontend\nnetreact start --plain\nnetreact --info\nnetreact --version',
  },
]

export const faqItems: FaqItem[] = [
  {
    question: 'What do I need before installing?',
    answer: 'Install the .NET 10 or 11 SDK, plus Node.js and npm versions required by your frontend. Your backend also needs its compatible SDK and runtime.',
  },
  {
    question: 'Does NetReact create my app?',
    answer: 'No. The init command looks for an existing ASP.NET Core web project and frontend npm project, then creates a devrunner.yaml starter config. Review the paths and commands before running it.',
  },
  {
    question: 'What if my repository has several APIs or frontends?',
    answer: 'Run netreact init in an interactive terminal. It lists matching projects and lets you select one backend and one frontend. With redirected input or output it lists ambiguous matches and exits without writing a file.',
  },
  {
    question: 'Which frontend projects can I use?',
    answer: 'NetReact detects React projects with a dev script, Angular workspaces with angular.json and a start script, and Expo projects with the expo dependency and a start script. YAML can also configure other local services.',
  },
  {
    question: 'Can I restart one service without stopping the other?',
    answer: 'Yes. Use the session command restart NAME, such as restart backend, or use the service controls to stop and start an individual service.',
  },
  {
    question: 'Can I use a different config file?',
    answer: 'Yes. Pass --config <path> to start, validate, or doctor. Service paths in the YAML are resolved relative to the config file.',
  },
  {
    question: 'Is it free and open source?',
    answer: 'NetReact DevRunner is distributed under the MIT license. It is published as the NetReact.DevRunner package on NuGet.',
  },
]

export const problemPoints = [
  { icon: Terminal, text: 'API, frontend, and logs in separate windows' },
  { icon: FileCode2, text: 'Alt+Tab to find which one needs attention' },
  { icon: Eye, text: 'Lose your place while switching context' },
]

export const solutionPoints = [
  { icon: Command, text: 'Install once as a global .NET tool' },
  { icon: Activity, text: 'Start both services with netreact start' },
  { icon: RotateCcw, text: 'Switch logs, check URLs, restart a service' },
]
