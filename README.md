# Before This Year Ends

[v1.0.0 source](https://github.com/Chamindu18/before-this-year-ends/tree/v1.0.0)

A personal, interactive New Year story built with TypeScript, Three.js and Cloudflare Workers. Two shooting stars trace a heart and form a glass globe. Tapping the globe opens a journey through shared photographs, a sealed letter and three wishes, ending with fireworks above the water and a portrait made of stars.

The story combines timed scenes with moments the reader controls. They can explore the photo constellation, break the wax seal, turn the letter pages at their own pace and replay the experience.

> **Privacy**
> Personal photographs, music and credentials are excluded from Git. The repository still contains story text and artwork. The invitation gate protects the deployed site, so review repository visibility separately.

## Quick start

Use Node.js 22.12 or later in the 22.x line, or Node.js 24 or later, with npm. The commands below work in Git Bash on Windows. Run them from the repository root unless indicated otherwise.

```bash
git clone https://github.com/Chamindu18/before-this-year-ends.git
cd before-this-year-ends
npm ci
npm run dev
```

Open [the local story](http://127.0.0.1:5173/). Tap the globe to begin and enable audio. Use [manual mode](http://127.0.0.1:5173/?motion=off) to step through the story with reduced motion.

Vite serves the story directly and skips the invitation gate. A fresh clone can build and run tests without personal media. To see the complete experience, add the files below and use the Worker preview.

## Personal media

| File | Purpose |
| --- | --- |
| `public/images/memories/1.webp` through `10.webp` | Ten photographs for the story and interactive constellation |
| `public/images/memories/us.webp` | Source photograph for the final star portrait |
| `public/audio/story.mp3` | Background music started by the globe interaction |

Use media you have permission to share. Keep originals and backups outside the project. Vite copies files from `public/` into `dist/`, including Git-ignored files. Review the build contents before uploading.

## Preview the invitation locally

The Worker serves the compiled site from `dist/`. This is the preview to use when testing the date wheels, unlock animation, protected media and returning visits.

**Terminal 1** — Replace `DDMMYYYY` with an eight-digit date. The setup script creates `worker/.dev.vars` on first use and prints a private local link. It preserves existing credentials.

```bash
node worker/setup.mjs DDMMYYYY
npm run build
npx wrangler dev --config worker/wrangler.jsonc --port 8787
```

**Terminal 2** — Run this from the repository root while Wrangler is running.

```bash
node worker/preview.mjs
```

The helper verifies the gate and opens the local invitation in Brave on supported Windows installations. Otherwise it prints the link. Keep the full link private. Rebuild after changing the frontend.

### How access works

- The invitation contains a token in the URL fragment. The browser reads it, removes it from the address bar and submits it with the selected date to `POST /unlock`.
- A successful check sets a signed, HTTP-only session cookie valid for 12 hours. Reopening the original invitation displays the gate again. Refreshing the story during a valid session keeps access.
- The Worker checks requests before serving static assets. The configured rate limit is six unlock attempts per 60 seconds per IP.
- **Relive our story** returns to the globe. The original invitation link is required to repeat the full unlock sequence.

## Development and testing

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run check` | Run strict TypeScript checks |
| `node --experimental-strip-types --test tests/*.test.mjs` | Run the Node.js test suite |
| `npm run build` | Type-check and build the frontend into `dist/` |
| `npm run preview` | Preview the compiled frontend without Worker authentication |
| `node worker/check-release.mjs` | Compare required media with the build and check Git exclusions |

The release check requires all 26 media assets, including the private files. Missing private media on a fresh clone will cause this check to fail.

Before a release, test the full invitation on a phone and a laptop. Check audio after the first tap, photograph loading, letter scrolling, lantern interactions, the countdown, the persistent star portrait and replay.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Application startup, rendering and scene coordination |
| `src/core/` | Graphics setup and adaptive quality |
| `src/opening/` | Interactive snow globe |
| `src/effects/` | Star field, meteor shower and particle portrait |
| `src/environment/` and `src/shaders/` | Ocean, atmosphere, petals, fireworks and GLSL shaders |
| `src/story/` | Story timing, photo album, letter, wishes, transitions and audio |
| `src/styles/` | Scene styling and responsive layouts |
| `worker/` | Invitation gate, session validation, shared star animation and release utilities |
| `tests/` | Automated tests for story progression, rendering behavior and access controls |

To personalize the experience, start with [scenes.ts](src/story/scenes.ts), [pages.ts](src/story/pages.ts), [album.ts](src/story/album.ts) and [wishes.ts](src/story/wishes.ts). Review the opening artwork and its accessible label for embedded dates.

## Deploy to Cloudflare Workers

Deploy from a trusted machine that has the private media. The project uses [Wrangler configuration](worker/wrangler.jsonc) with `run_worker_first` enabled. Keep this setting enabled so the Worker can enforce access checks on asset requests. Do not publish `dist/` separately as a public static site.

### 1. Prepare production credentials

Existing deployments should reuse the private `worker/.env.production.json` file. For a new deployment, create this Git-ignored JSON file with three string values.

| Key | Value |
| --- | --- |
| `SPECIAL_DATE` | Eight digits in `DDMMYYYY` format |
| `INVITE` | 32 random bytes encoded as unpadded base64url, 43 characters |
| `SESSION_KEY` | A separate 32-byte random value encoded the same way |

Generate each random value independently using a cryptographically secure generator. Keep production credentials separate from local ones. Changing `INVITE` invalidates previously shared links. Never commit the credentials or include them in screenshots.

### 2. Verify the build

```bash
node --experimental-strip-types --test tests/*.test.mjs &&
npm run build &&
node worker/check-release.mjs &&
git check-ignore worker/.env.production.json &&
npx wrangler deploy --config worker/wrangler.jsonc --dry-run
```

### 3. Publish

Confirm the Cloudflare account and Worker name before deploying. The following command uploads the application, media and production secrets.

```bash
npx wrangler login &&
npx wrangler whoami
```

```bash
cd worker &&
npx wrangler deploy --config wrangler.jsonc --secrets-file .env.production.json
```

### 4. Verify the live invitation

Use the deployed origin followed by `/#invite=<INVITE>`. Replace the placeholder locally with the production invitation token. Keep the original link because the browser removes the fragment after opening it.

In a fresh private window, confirm that the bare site shows the gate and direct requests for private media return HTTP 404. Then open the full invitation, verify the correct date unlocks the story and check that the photos and audio load.

## Troubleshooting

- **Date wheels are missing** — Open the complete invitation link. The bare address has no invitation token.
- **The globe opens immediately** — An existing session may still be active. Reopen the original link to repeat the lock screen.
- **Colours appear unusually dark on Samsung Internet** — Disable forced dark mode for the site or compare it in another browser.
- **The Worker preview shows old changes** — Run `npm run build` again and restart Wrangler.
- **Music is silent** — Tap the globe, check the sound control and verify that `public/audio/story.mp3` is present.

---

Created by [Chamindu Hansana](https://github.com/Chamindu18).
