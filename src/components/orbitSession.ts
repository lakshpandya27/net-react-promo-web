export const services = [
  { name: 'ASP.NET Core', mark: 'dotnet', color: '#ae88ff', port: 5083, build: 'Building Store.Api.csproj', launch: 'dotnet run', ready: 'Listening on localhost:5083' },
  { name: 'React', mark: 'react', color: '#56dcff', port: 5173, build: 'Optimizing Vite dependencies', launch: 'npm run dev', ready: 'Vite ready on localhost:5173' },
  { name: 'Angular', mark: 'angular', color: '#ff578b', port: 4200, build: 'Compiling Angular bundles', launch: 'ng serve', ready: 'Serving on localhost:4200' },
  { name: 'Expo', mark: 'expo', color: '#79a7ff', port: 8081, build: 'Preparing Metro cache', launch: 'expo start', ready: 'Metro listening on port 8081' },
] as const

export type Phase = 'Running' | 'Stopping' | 'Stopped' | 'Building' | 'Starting'
export type Action = 'restart' | 'stop' | 'start'
export type Service = typeof services[number]
export type Update = { service: Service; phase: Phase }

export function sequence(action: Action): [number, Phase][] {
  const start: [number, Phase][] = [[0,'Building'], [1150,'Starting'], [1900,'Running']]
  if (action === 'start') return start
  if (action === 'stop') return [[0,'Stopping'], [750,'Stopped']]
  return [[0,'Stopping'], [800,'Building'], [1950,'Starting'], [2700,'Running']]
}

export function message({service, phase}: Update) {
  switch(phase) {
    case 'Stopping': return 'Shutting down…'
    case 'Stopped': return 'Process stopped'
    case 'Building': return service.build+'…'
    case 'Starting': return service.launch
    case 'Running': return service.ready
  }
}
