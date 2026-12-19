// Newest first. Dates are NuGet publication dates (UTC). Summaries use the
// release notes or, where absent, the README bundled in that package.
export const packageUrl = 'https://www.nuget.org/packages/NetReact.DevRunner'
export const releases = [
  {
    version:'0.7.3', date:'2026-11-29', title:'Service diagnostics',
    summary:'See warning and error counts for each service and the latest diagnostic when space allows. The Services panel fits narrow terminals and Expo logs have their own tab.'
  },
  {
    version:'0.7.2', date:'2026-11-29', title:'Interactive console',
    summary:'Monitor and manage services from the console. This release improves how processes inherit their environment and handles backend selection during setup.'
  },
  {
    version:'0.7.1', date:'2026-11-28', title:'Backend selection',
    summary:'When netreact init finds multiple ASP.NET Core projects, choose one in the terminal. NetReact saves the selected .csproj in devrunner.yaml.'
  },
  {
    version:'0.7.0', date:'2026-11-27', title:'Build from the dashboard',
    summary:'Build one service or all of them from the NetReact tab. Confirm before stopping a running service, scroll logs with the mouse wheel and use the slimmer prompt.'
  },
  {
    version:'0.6.0', date:'2026-11-25', title:'Angular support',
    summary:'Detect an Angular CLI workspace, run it alongside your ASP.NET Core API and follow its logs in a separate tab. The tool supports .NET 10 and 11.'
  },
  {
    version:'0.5.0', date:'2026-11-23', title:'ASP.NET Core and React',
    summary:'Start both development servers in one terminal, switch between their logs and restart one service while the other keeps running.'
  }
] as const
