export type Command = {
  id:string
  scope:'Terminal' | 'Session'
  example:string
  action:string
  result:string
}

export const commands:Command[] = [
  {id:'init',scope:'Terminal',example:'netreact init',action:'Detect projects and write devrunner.yaml',result:'Choose one API and one frontend if prompted. Existing files are preserved.'},
  {id:'validate',scope:'Terminal',example:'netreact validate',action:'Check YAML settings and project folders',result:'On success the CLI prints “devrunner.yaml is valid.” Invalid settings return exit code 1.'},
  {id:'doctor',scope:'Terminal',example:'netreact doctor',action:'Check executables, the .NET SDK and npm scripts',result:'Look for “Service checks passed.” Fix any reported paths or missing scripts before launch.'},
  {id:'start',scope:'Terminal',example:'netreact start',action:'Launch all configured services',result:'In an interactive terminal, switch between service tabs with the arrow keys. Press Ctrl+C to end the session.'},
  {id:'service',scope:'Terminal',example:'netreact start frontend',action:'Run one service by its YAML name',result:'Only frontend starts. Substitute backend to work on the API alone.'},
  {id:'watch',scope:'Terminal',example:'netreact start backend --watch',action:'Enable .NET Hot Reload for the API',result:'NetReact launches dotnet watch run. Save a compatible C# edit to apply it. Omit backend to include the frontend too.'},
  {id:'plain',scope:'Terminal',example:'netreact start --plain',action:'Stream labelled output without the dashboard',result:'Lines include the service name and stream, such as [backend stdout]. Redirecting input or output also selects plain mode.'},
  {id:'config',scope:'Terminal',example:'netreact start --config configs/dev.yaml',action:'Choose a different YAML file',result:'Service folders resolve from configs/. The same --config option works with netreact validate and netreact doctor.'},
  {id:'info',scope:'Terminal',example:'netreact --info',action:'Inspect the local environment',result:'Shows the tool version, .NET runtime, operating system and config path.'},
  {id:'version',scope:'Terminal',example:'netreact --version',action:'Identify the installed version',result:'Compare the printed version with the release notes for your installation.'},
  {id:'help',scope:'Terminal',example:'netreact start --help',action:'Read usage and options for a command',result:'Also accepts netreact help start. Use netreact -h or netreact --help for the overview.'},
  {id:'status',scope:'Session',example:'status',action:'List services and their current states',result:'Use the configured name from this list when targeting a service.'},
  {id:'restart',scope:'Session',example:'restart backend',action:'Restart the API independently',result:'The frontend stays up. Substitute frontend to restart just the client.'},
  {id:'restart-all',scope:'Session',example:'restart all',action:'Restart every service',result:'NetReact stops the running services and launches the configured set again.'},
  {id:'build',scope:'Session',example:'build backend',action:'Build a selected service',result:'Confirm any stop prompt first. The API uses dotnet build. An npm project needs a build script.'},
  {id:'build-all',scope:'Session',example:'build all',action:'Build every service with a build command',result:'Review the stop prompt before continuing. After the build, restart the services you need.'},
  {id:'check',scope:'Session',example:'validate',action:'Recheck the configuration during a session',result:'Review any validation errors in session activity.'},
  {id:'clear',scope:'Session',example:'clear',action:'Clear session activity',result:'The service processes continue running. The alias cls works here too.'},
  {id:'select',scope:'Session',example:'select',action:'Pause the display to copy terminal output',result:'Drag to select text. Press Esc to return to the live display.'},
  {id:'session-help',scope:'Session',example:'help',action:'List the available session commands',result:'Use help start for launch options or shortcuts for the keyboard guide.'},
  {id:'keys',scope:'Session',example:'shortcuts',action:'Open keyboard shortcuts',result:'The dashboard displays its keyboard guide. Press Esc to return to the session.'},
]

export const scopes=['All','Terminal','Session'] as const
export function filterCommands(query:string,scope:typeof scopes[number]){
  const words=query.toLowerCase().trim().split(/\s+/)
  return commands.filter(({scope:mode,example,action,result})=>{
    const text=[example,action,result].join(' ').toLowerCase()
    return (scope==='All'||scope===mode) && words.every(word=>text.includes(word))
  })
}
