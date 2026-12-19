# NetReact website progress

## Completed locally

- Added combined output for netreact start --plain and alternate YAML selection via --config for start, doctor and validate. The included configs/dev.yaml runs Orders.Api without replacing the default setup.
- Docs search indexes chapter text, examples, keyboard shortcuts and the version history locally. Press / to focus, Enter to open a result and Escape to clear.
- Version history summarizes the six listed NuGet releases through 0.7.3. Each entry links to the corresponding NuGet page. The release data is a local snapshot in src/data/releases.ts.

- One React Router app serves the homepage, /playground/ and /docs/. Old .html links and #demo bookmarks redirect. The production build emits static route directories for GitHub Pages refreshes.
- Playground has three independent samples for React, Angular and Expo. Run netreact init, select Store.Api or Orders.Api with the arrow keys and Enter, click a choice or type 1 or 2. Escape cancels. A single candidate is selected automatically.
- The selected backend determines the generated devrunner.yaml, sample URL, build output and logs. Store.Api uses port 5083 and Orders.Api uses 5091. Reset the current sample to choose again.
- Docs has its own pinned header, collapsible desktop sidebar, grouped mobile menu and search via Ctrl+K, Cmd+K or /. Only the selected chapter is visible. Direct links such as /docs/detection/ and browser history work.
- Reduced the text size across the site and kept the service list visible when the project tree scrolls.

- Contributors and the gradient footer heading link to /docs/contribute/. The guide covers forking, cloning, branching, checks, pushing and submitting a pull request. The clone command uses the optional username typed locally.
- Replaced the last download banner with a footer meter sourced from NuGet. If unavailable, the page shows a dated count of 771. The scale ends at the next thousand downloads.
- The homepage navbar hides on downward page scroll and returns on upward scroll. The theme switch remains in the top bar only.

## Verification

- npm run build passed. Vite produced a React app and static route entry points in dist.
- npm test passed all 23 checks across the Playground, Docs search and route tests. The production build contains 16 route directories including the root. Checked the Docs drawer, pinned header, sidebar toggle, keyboard search, old bookmarks, Back and Forward on a local GitHub Pages-style preview.
- Served the production build under a local project subpath. Checked all eight Docs topics at 320, 390 and 1360 pixels, the homepage navigation, command tabs and the three Playground samples. Confirmed all six version links returned the matching package pages.
- Browser checks covered the original seven Docs chapters, Back, a direct chapter link, the mobile menu, Orders.Api selection by keyboard, YAML preview, restart logs, fullscreen, reset and Store.Api with Expo at phone width.

- Checked the new guide, personalized clone command, footer links, menu, and scroll direction in the browser. Checked homepage and guide widths from 320px to desktop. Verified the live NuGet response and the fallback using a simulated HTTP 503.

## Continue here

Run npm run dev in this directory. See README.md for the presentation walkthrough. The command logic lives in src/playground.ts. The console UI is in src/components/TerminalMockup.tsx and the page entry point is src/playground-page.tsx. Documentation lives in src/docs.tsx. Shared layout styles live in src/layout.css.

The playground uses temporary browser memory and simulated services. It does not run .NET or npm on the visitor’s device. No CLI package, backend or public deployment was changed.
