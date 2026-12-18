# NetReact website progress

## Completed locally

- The static React site has three pages. The homepage links to Playground and Docs. Old #demo bookmarks redirect to playground.html.
- Playground has three independent samples for React, Angular and Expo. Run netreact init, select Store.Api or Orders.Api with the arrow keys and Enter, click a choice or type 1 or 2. Escape cancels. A single candidate is selected automatically.
- The selected backend determines the generated devrunner.yaml, sample URL, build output and logs. Store.Api uses port 5083 and Orders.Api uses 5091. Reset the current sample to choose again.
- Docs uses a desktop grid and mobile topic navigation. Only the selected chapter renders. Direct links such as docs.html#detection and browser history work.
- Reduced the text size across the site and kept the service list visible when the project tree scrolls.

## Verification

- npm run build passed. Vite produced index.html, docs.html and playground.html in dist.
- node --test tests/playground.test.mjs passed all 10 tests.
- Browser checks covered all seven Docs chapters, Back, a direct chapter link, the mobile menu, Orders.Api selection by keyboard, YAML preview, restart logs, fullscreen, reset and Store.Api with Expo at phone width.

## Continue here

Run npm run dev in this directory. See README.md for the presentation walkthrough. The command logic lives in src/playground.ts. The console UI is in src/components/TerminalMockup.tsx and the page entry point is src/playground-page.tsx. Documentation lives in src/docs.tsx. Shared layout styles live in src/layout.css.

The playground uses temporary browser memory and simulated services. It does not run .NET or npm on the visitor’s device. No CLI package, backend or public deployment was changed.
