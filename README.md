# Before This Year Ends

Milestone 01 checks the toolchain, library imports and WebGL 2 context creation.
This temporary diagnostic page will be replaced as the experience develops.

## Windows setup

Extract the ZIP into an empty D:\projects\before-this-year-ends directory.
Open that folder in VS Code and use Git Bash. Node 22.22.2 and npm 10.9.7 were used for testing.

1. Run `git init -b main`, then `npm ci`.
2. Run `npm run build` for strict type checking and a production build.
3. Run `npm run dev` and visit http://127.0.0.1:5173 in Brave.
4. Expect “Setup ready”, Three.js r188, GSAP 3.15.1 and WebGL 2 Available.
5. Select Check again. Use Ctrl+C in the terminal to stop the server.

If WebGL 2 is unavailable, the page still loads with an explanatory status.
This check does not measure rendering performance.

## Files

- index.html provides the accessible setup page.
- src/main.ts connects Three.js and GSAP to the diagnostics.
- src/core/graphics.ts checks a temporary WebGL 2 context and releases it.
- src/styles/global.css handles layout and typography.
- public/ is for publishable static assets only.
- package-lock.json pins the dependency tree. Keep it in Git.

Keep original photos and recordings outside this directory. Everything under public/
is copied into production builds even if Git ignores it. No private assets are included.
Do not publish the diagnostic project. No remote or hosting is configured.
