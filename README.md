# NetReact DevRunner website

A static, frontend-only React and TypeScript site for NetReact DevRunner. It uses Vite, Tailwind CSS and Lucide. The CLI runs on the user's machine separately. The playground uses simulated processes, sample addresses and log messages. No local applications are started or inspected.

## Run locally

Use Node.js and npm. From this folder run the following commands.

```sh
npm ci
npm run dev
```

Use the address Vite prints. For an offline classroom presentation, install dependencies in advance. Fonts and the workflow illustration are bundled locally. The contributor cards load public GitHub avatars online and use initials if the images are unavailable. External links also require internet access.

## Production build

```sh
npm run build
npm run preview
```

The build checks TypeScript and bundles one React Router app. Serve the entire `dist` folder over HTTP or HTTPS. The Vite build writes directory indexes for `/docs/`, `/playground/`, all Docs topics and individual releases. GitHub Pages can load each URL directly. The old `.html` bookmarks redirect to the new routes. Asset URLs are relative to support project subpaths. Clipboard access requires a secure context such as localhost or HTTPS.

## Presentation walkthrough

1. Explain the problem of switching terminals to manage an ASP.NET Core API and a frontend.
2. Open **Playground**, choose React, Angular or Expo and inspect the sample files. Run `netreact init`, select Store.Api or Orders.Api with the arrow keys and Enter, then open `devrunner.yaml`, and return to Terminal. Try `netreact doctor`, `netreact start`, `status`, `restart backend` and `build backend`. Answer `y` to stop only the API. Select the frontend tab to see its log. Type `exit` to leave the session.
3. Open Quick start on the homepage. Use the independent configuration builder to customize both working directories and download the YAML.
4. Show the difference between shell commands and in-session controls in the command reference.
5. Open Docs → Project detection. Select Orders.Api and the mobile client. The example shows how init records the chosen project file and the Expo start script. The browser only uses sample data.
6. Open Contributors → How to contribute. Enter a sample GitHub username to customize the clone command and the pull request comparison. This field works locally.
7. Visit the repository for the actual process supervision implementation and license.

The site does not validate files on disk. Review generated YAML before using it in a real project. The CLI's `netreact doctor` checks the installed environment.

## Browser playground

Each stack has its own in-memory sample with two ASP.NET Core projects. During initialization, you can click an API, type its number, or press ↑ / ↓ and Enter. Press Escape to cancel. The selected API determines the sample port, logs and YAML. Reset clears the selected sample. Reloading the page clears all three. The file explorer displays illustrative source snippets and lets you download the generated configuration. These snippets are not complete applications. No commands reach the host system.

Use `help` to see the supported subset of NetReact commands. The playground also provides `ls`, `cat PATH`, `start NAME`, `stop NAME` and `exit` as practice controls. Use the up and down arrows for history, Tab to complete suggested commands, and left and right arrows at an empty session prompt for service logs.

Try `netreact start --plain --config ./configs/dev.yaml` in any fresh sample. The preset uses Orders.Api. Press Ctrl+C to end the combined log stream. After choosing Store.Api in `netreact init`, a normal `netreact start` still uses Store.Api. Only files in the sample workspace are available.

In Docs, press Ctrl+K, Cmd+K or / to search, use arrow keys to move through results, Enter to open and Escape to clear. Version history is at `/docs/release/`. Link directly to an entry with `/docs/release/0.7.1/`.

Run `npm test` with Node 24 or later to check the command logic, search and release ordering.

## Maintenance

- Add releases to `src/data/releases.ts` newest first using the published NuGet dates and package notes or README. This snapshot powers the Docs and Playground version labels. Check release references in `index.html` and `src/sections/Hero.tsx`. The footer reads the all-version download count from NuGet on page load. Keep the offline count and its date together in `src/sections/DownloadMeter.tsx`.
- Edit log samples, features and common questions in `src/data/content.ts`.
- The hero illustration is drawn by `src/components/Waves.tsx`. The two-panel comparison uses a generated illustration. Geist and JetBrains Mono are distributed with their license files in `public/fonts`.
- [NetReact CLI source and documentation](https://github.com/Tanish15-gif/netreact-devrunner)
- [NuGet package](https://www.nuget.org/packages/NetReact.DevRunner)
