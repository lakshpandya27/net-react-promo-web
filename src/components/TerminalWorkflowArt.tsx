export function TerminalSwitchingArt() {
  return (
    <svg
      className="workflow-art workflow-art--switching"
      viewBox="0 0 520 250"
      role="img"
      aria-labelledby="terminal-switch-title terminal-switch-description"
    >
      <title id="terminal-switch-title">Three separate terminals competing for attention</title>
      <desc id="terminal-switch-description">Overlapping API, frontend, and logs terminals sit behind Alt and Tab keycaps to show repeated window switching.</desc>
      <g className="art-window art-window--back">
        <rect x="22" y="12" width="374" height="132" rx="11" />
        <path d="M22 46h374" />
        <circle cx="40" cy="29" r="4" />
        <circle cx="54" cy="29" r="4" />
        <circle cx="68" cy="29" r="4" />
        <text x="84" y="33" className="art-window-label">01 / API</text>
        <text x="40" y="76" className="art-prompt">$ dotnet run</text>
        <text x="40" y="101" className="art-output">Waiting for API logs...</text>
        <text x="40" y="123" className="art-output">localhost:5083</text>
      </g>
      <g className="art-window art-window--middle">
        <rect x="78" y="48" width="374" height="132" rx="11" />
        <path d="M78 82h374" />
        <circle cx="96" cy="65" r="4" />
        <circle cx="110" cy="65" r="4" />
        <circle cx="124" cy="65" r="4" />
        <text x="140" y="69" className="art-window-label">02 / FRONTEND</text>
        <text x="96" y="112" className="art-prompt">$ npm run dev</text>
        <text x="96" y="137" className="art-output">Vite is ready...</text>
        <text x="96" y="159" className="art-output">localhost:5173</text>
      </g>
      <g className="art-window art-window--front">
        <rect x="137" y="84" width="365" height="132" rx="11" />
        <path d="M137 118h365" />
        <circle cx="155" cy="101" r="4" />
        <circle cx="169" cy="101" r="4" />
        <circle cx="183" cy="101" r="4" />
        <text x="199" y="105" className="art-window-label">03 / LOGS</text>
        <text x="155" y="148" className="art-prompt">$ find the error...</text>
        <text x="155" y="174" className="art-output">Wait—which window?</text>
        <text x="155" y="198" className="art-output">Switching context again.</text>
      </g>
      <g className="art-keycaps" aria-hidden="true">
        <rect x="24" y="204" width="70" height="31" rx="7" />
        <text x="59" y="224" textAnchor="middle">ALT</text>
        <text x="105" y="225" textAnchor="middle" className="art-plus">+</text>
        <rect x="117" y="204" width="72" height="31" rx="7" />
        <text x="153" y="224" textAnchor="middle">TAB</text>
        <path d="M199 219h35m-8-8 8 8-8 8" className="art-switch-arrow" />
        <text x="249" y="224" className="art-switch-label">again. and again.</text>
      </g>
    </svg>
  )
}

export function NetReactDashboardArt() {
  return (
    <svg
      className="workflow-art workflow-art--dashboard"
      viewBox="0 0 520 250"
      role="img"
      aria-labelledby="netreact-dashboard-title netreact-dashboard-description"
    >
      <title id="netreact-dashboard-title">NetReact dashboard showing both development services</title>
      <desc id="netreact-dashboard-description">One terminal window shows the ASP.NET Core API and React frontend running together, with their local URLs and service tabs.</desc>
      <rect x="13" y="12" width="494" height="224" rx="13" className="dashboard-shell" />
      <path d="M13 51h494" className="dashboard-divider" />
      <circle cx="33" cy="32" r="4" className="art-dot art-dot--red" />
      <circle cx="47" cy="32" r="4" className="art-dot art-dot--yellow" />
      <circle cx="61" cy="32" r="4" className="art-dot art-dot--green" />
      <text x="80" y="36" className="dashboard-title">netreact start</text>
      <circle cx="471" cy="32" r="4" className="dashboard-live-dot" />
      <text x="457" y="39" textAnchor="end" className="dashboard-live-text">LIVE</text>

      <rect x="29" y="65" width="97" height="27" rx="6" className="dashboard-tab dashboard-tab--active" />
      <text x="77" y="83" textAnchor="middle" className="dashboard-tab-text dashboard-tab-text--active">NetReact</text>
      <text x="151" y="83" className="dashboard-tab-text">.NET</text>
      <text x="211" y="83" className="dashboard-tab-text">React</text>

      <rect x="29" y="105" width="462" height="46" rx="8" className="dashboard-row" />
      <rect x="42" y="116" width="39" height="23" rx="5" className="dashboard-service dashboard-service--api" />
      <text x="61.5" y="131" textAnchor="middle" className="dashboard-service-text dashboard-service-text--api">API</text>
      <text x="93" y="124" className="dashboard-service-name">ASP.NET Core</text>
      <text x="93" y="140" className="dashboard-service-url">localhost:5083</text>
      <circle cx="447" cy="128" r="4" className="dashboard-live-dot" />
      <text x="482" y="132" textAnchor="end" className="dashboard-state">RUNNING</text>

      <rect x="29" y="160" width="462" height="46" rx="8" className="dashboard-row" />
      <rect x="42" y="171" width="39" height="23" rx="5" className="dashboard-service dashboard-service--web" />
      <text x="61.5" y="186" textAnchor="middle" className="dashboard-service-text dashboard-service-text--web">WEB</text>
      <text x="93" y="179" className="dashboard-service-name">React · Vite</text>
      <text x="93" y="195" className="dashboard-service-url">localhost:5173/</text>
      <circle cx="447" cy="183" r="4" className="dashboard-live-dot" />
      <text x="482" y="187" textAnchor="end" className="dashboard-state">RUNNING</text>

      <text x="30" y="224" className="dashboard-footer">Ctrl+U · service URLs</text>
      <text x="491" y="224" textAnchor="end" className="dashboard-footer">2 services in one session</text>
    </svg>
  )
}
