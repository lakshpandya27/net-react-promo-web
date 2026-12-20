# NetReact website progress

## Completed locally

- Added three framework guides at /docs/react/, /docs/angular/ and /docs/expo/. Each reuses the YAML generator and opens its matching Playground sample at backend selection.
- /docs/cli/ filters terminal and dashboard commands by name, flag and purpose. /docs/internals/ demonstrates process IDs across launch, an API crash, recovery and shutdown, with links to the 0.7.3 source. The walkthrough uses sample data.

- Quick start and the builder share the framework, frontend install path and Hot Reload setting. The selection, setup, YAML edits and one previous draft survive navigation and reloads in the same tab. With session storage blocked, navigation still retains edits until reload.
- Playground titles reflect the services running. Use / on a service tab to search its log, Escape to clear, and Ctrl+U or Services to inspect the active services. Mobile controls have labels.
- Source previews and generated YAML use syntax highlighting. Hovering or focusing a diagram node highlights its connection. Docs includes Previous and Next links, with questions below the article on narrow screens.

- The architecture explorer keeps the selected component and sample output in view. Only the connectors animate, with reduced motion respected.
- /#validate checks pasted devrunner.yaml locally, with clickable line diagnostics. Use netreact validate for directory checks. The release badge opens What’s new. Each Docs page stores feedback locally and offers an optional GitHub issue draft.

- The Docs header shares the star count with Project stats. Errors & fixes is in the Docs sidebar at /docs/errors/. Searching for a log message like “Unexpected closing tag” opens the matching explanation. The /why/ walkthrough is still available.

- The interactive diagram at /#architecture links each stack to the Playground and shares its selection with the configuration builder at /#config. The builder validates project filenames and ports. Hot Reload uses the launch command netreact start --watch.
- The Playground’s Error scenarios dropdown supports five simulated incidents. Use /playground/?scenario=crash or replace crash with port, dependencies, compile or reload. Add &stack=angular or &stack=expo to change the sample. The copy session button has been removed. Existing scenario links still open.
- Press Ctrl+K or Cmd+K to search pages, documentation, commands and recovery scenarios. Press / inside Docs for the sidebar search. The Errors & fixes guide at /why/ explains the five scenarios and compares workflows. /#stats uses the public GitHub star badge, falls back to the repository API and labels saved readings if both sources fail.

- Added combined output for netreact start --plain and alternate YAML selection via --config for start, doctor and validate. The included configs/dev.yaml runs Orders.Api without replacing the default setup.
- Docs search indexes chapter text, examples, keyboard shortcuts and the version history locally. Press / to focus, Enter to open a result and Escape to clear.
- Version history summarizes the six listed NuGet releases through 0.7.3. Each entry links to the corresponding NuGet page. The release data is a local snapshot in src/data/releases.ts.

- One React Router app serves the homepage, /playground/ and /docs/. Old .html links and #demo bookmarks redirect. The production build emits static route directories for GitHub Pages refreshes.
- Playground has three independent samples for React, Angular and Expo. Run netreact init, select Store.Api or Orders.Api with the arrow keys and Enter, click a choice or type 1 or 2. Escape cancels. A single candidate is selected automatically.
- The selected backend determines the generated devrunner.yaml, sample URL, build output and logs. Store.Api uses port 5083 and Orders.Api uses 5091. Reset the current sample to choose again.
- Docs has its own pinned header, a sidebar toggle beside desktop search, framework logos, compact question cards and grouped mobile menu. Only the selected chapter is visible. Direct links such as /docs/detection/ and browser history work.
- Reduced the text size across the site and kept the service list visible when the project tree scrolls.

- Contributors and the gradient footer heading link to /docs/contribute/. The guide covers forking, cloning, branching, checks, pushing and submitting a pull request. The clone command uses the optional username typed locally.
- Replaced the last download banner with a footer meter sourced from NuGet. If unavailable, the page shows a dated count of 771. The scale ends at the next thousand downloads.
- The homepage navbar hides on downward page scroll and returns on upward scroll. The theme switch remains in the top bar only.

## Verification

- Checked all 14 Docs topics, the landing page, the Playground and /why/ at five widths from 320 to 1440 pixels. Tested the process diagram, guide links, command filters and Docs search navigation.

- npm run build passed. Vite produced a React app and static route entry points in dist.
- npm test passed 48 checks across the new Docs routes, CLI filters, Playground, configuration, YAML validation, Docs search, routes and star count handling. Browser checks covered all five recovery paths, manual tag correction, command search, YAML download, the diagram, narrow and wide layouts, and a shared Angular port conflict using Orders.Api. GitHub reported an exhausted anonymous quota. On Dec 19, 2026 the public repository and the badge both returned 4 stars. The stats panel displayed 4 using the successful badge response.
- Rechecked 14 routes at 320, 390, 768, 1024 and 1440 pixels, including the missing-page view. Found no horizontal page overflow or uncaught browser errors. Verified 41 internal anchor targets and all nine Docs topics. Tested draft recovery, log filtering, single-service sessions, fullscreen controls and framework selection with session storage disabled.
- Served the production build under a local project subpath. Checked all eight Docs topics at 320, 390 and 1360 pixels, the homepage navigation, command tabs and the three Playground samples. Confirmed all six version links returned the matching package pages.
- Browser checks covered the original seven Docs chapters, Back, a direct chapter link, the mobile menu, Orders.Api selection by keyboard, YAML preview, restart logs, fullscreen, reset and Store.Api with Expo at phone width.

- Checked the new guide, personalized clone command, footer links, menu, and scroll direction in the browser. Checked homepage and guide widths from 320px to desktop. Verified the live NuGet response and the fallback using a simulated HTTP 503.

## Continue here

Run npm run dev in this directory. See README.md for the presentation walkthrough. The command logic lives in src/playground.ts. The console UI is in src/components/TerminalMockup.tsx and the page entry point is src/playground-page.tsx. Documentation lives in src/docs.tsx. Shared layout styles live in src/layout.css.

The playground uses temporary browser memory and simulated services. It does not run .NET or npm on the visitor’s device. No CLI package, backend or public deployment was changed.
