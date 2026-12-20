import type { FrontendStackName } from './types'

export const initialSetup = {
  backend: './Backend', frontend: './frontend', project: '', apiPort: '', clientPort: '', watch: false,
}

export type EditorState = { draft?: string; previous?: string }
export type WorkflowState = EditorState & { setup: typeof initialSetup }

// Keep an in-memory copy for route changes when session storage is unavailable.
const sessionKey = 'netreact-workflow-v1'
let current: WorkflowState | undefined

export function readWorkflow(): WorkflowState {
  if (current) return current
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null')
    if (saved?.setup && Object.entries(initialSetup).every(([key,value]) =>
      typeof saved.setup[key] === typeof value) &&
      [saved.draft, saved.previous].every(value => value === undefined || typeof value === 'string')) {
      return saved
    }
  } catch { /* No readable session */ }
  return {setup: initialSetup}
}

export function saveWorkflow(state: WorkflowState) {
  current = state
  try { sessionStorage.setItem(sessionKey, JSON.stringify(state)) } catch { /* In-memory only */ }
}

// An absent draft follows the live builder. An empty string is a real edit.
export function replaceDraft({draft}: EditorState): EditorState {
  return {previous: draft}
}

export function restoreDraft({draft, previous}: EditorState): EditorState {
  return {draft: previous, previous: draft}
}

function installCommand(folder: string) {
  const path = folder.startsWith('-') ? './' + folder : folder
  if (/^[\w./-]+$/.test(path)) return 'npm install --prefix ' + path
  // Only emit a single literal argument compatible with both Bash and PowerShell.
  if (/^[\w./ :#()&'+-]+$/.test(path)) return 'npm install --prefix "' + path + '"'
  if (!/['‘’‚‛\x00-\x1f\x7f\u2028\u2029]/.test(path)) return "npm install --prefix '" + path + "'"
  return null
}

export function generateConfig(stack: FrontendStackName, setup: typeof initialSetup) {
  const {backend, watch} = setup
  const frontend = setup.frontend.trim() || initialSetup.frontend
  const project = setup.project.trim()
  const api = setup.apiPort.trim()
  const client = setup.clientPort.trim()
  const errors: Partial<Record<keyof typeof setup, string>> = {}
  for (const key of ['apiPort', 'clientPort'] as const) {
    const port = setup[key].trim()
    if (port && (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535)) {
      errors[key] = 'Use a port from 1 to 65535.'
    }
  }
  if (api && api === client && !errors.clientPort) errors.clientPort = 'Choose a different port from the API.'
  if (project && !/^[^/\\]+\.csproj$/i.test(project)) errors.project = 'Enter just the .csproj file name.'

  // The CLI enables watch mode at launch. A YAML-only watch flag would be ignored.
  const launch = watch ? 'netreact start --watch' : 'netreact start'
  const clientArgs = stack === 'React' ? ['run', 'dev'] : ['start']
  const commands = {launch, frontend, install: installCommand(frontend), script: 'npm ' + clientArgs.join(' ')}
  if (Object.keys(errors).length) return {errors, ...commands, yaml: ''}

  // JSON quoting keeps spaces, quotes, Windows paths and YAML punctuation in one argument.
  const quote = JSON.stringify
  const apiArgs = ['run']
  if (project) apiArgs.push('--project', quote(project))
  if (api) apiArgs.push('--', '--urls', quote('http://localhost:' + api))
  if (client) clientArgs.push('--', '--port', quote(client))

  const yaml = [
    'version: 1',
    'services:',
    '  backend:',
    '    workingDirectory: ' + quote(backend.trim() || initialSetup.backend),
    '    command: dotnet',
    '    args: [' + apiArgs.join(', ') + ']',
    '  frontend:',
    '    workingDirectory: ' + quote(frontend),
    '    command: npm',
    '    args: [' + clientArgs.join(', ') + ']',
    '# Launch with ' + launch,
    '',
  ].join('\n')
  return {errors, ...commands, yaml}
}
