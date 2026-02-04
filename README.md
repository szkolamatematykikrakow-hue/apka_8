<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1j3J65npoN54zOdHnQJKmd3OOzR-02_0y

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key (for local dev) — *do NOT* set a `VITE_` prefixed key for production.

3. For Netlify deployment:
   - In your Netlify site settings go to **Build & deploy → Environment → Environment variables** and add `GEMINI_API_KEY` with your key (do NOT use `VITE_` prefix).
   - Add `netlify.toml` (included) so Netlify will pick up serverless functions from `netlify/functions`.
   - The app uses a Netlify Function (`/.netlify/functions/gemini-proxy`) as a secure server-side proxy for the Gemini API so the secret stays on the server.

Deployment steps (brief):
   1. Push your repo to GitHub.
   2. Create a new site on Netlify and connect your GitHub repo.
   3. Add `GEMINI_API_KEY` in Build & deploy → Environment variables.
   4. Trigger a deploy (Netlify will run `npm run build` and publish `dist`).

Local testing of functions:
   - Install Netlify CLI: `npm i -g netlify-cli` and run `netlify dev` to run site + functions locally.

   Local proxy (recommended for safe local development):
   1. Create `.env.local` at the project root and add your secret (do NOT prefix with `VITE_`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_PROXY_URL=http://localhost:3456/gemini-proxy
```

   2. Start the local proxy (it reads `GEMINI_API_KEY` from env):

```bash
npm run dev:proxy
```

   3. Or run both proxy + frontend in one terminal:

```bash
npm run dev:all
```

   4. In a second terminal (if you didn't use `dev:all`) start the frontend dev server:

```bash
npm run dev
```

   5. Quick sanity check (ping the local proxy):

```bash
curl -X POST -H "Content-Type: application/json" -d '{"type":"ping"}' http://localhost:3456/gemini-proxy
# Expected response: {"ok":true}
```

   Troubleshooting:
   - If you see an error that the proxy can't start because the port is already used (EADDRINUSE), either stop the process using that port or change the proxy port. Helpful commands:

```bash
# Find process using port 3456
ss -ltnp | grep 3456
# or
lsof -i :3456 -sTCP:LISTEN -n -P

# Kill it (replace <PID> with the PID shown)
kill <PID>
```

   - To run the proxy on a different port, set `PORT` env var and update `VITE_GEMINI_PROXY_URL` accordingly. Example:

```bash
PORT=3457 VITE_GEMINI_PROXY_URL=http://localhost:3457/gemini-proxy npm run dev:proxy
```

   - The local proxy will try to bind to port 3456 and if it is in use will automatically try subsequent ports up to 3465. When it starts it writes the actual proxy URL to `.local-proxy.url` so other tools and the `npm run test:proxy` script can pick it up automatically.

   - Quick test script:

```bash
# Either ensure VITE_GEMINI_PROXY_URL is set in .env.local, or let the test script read .local-proxy.url (auto-selected)
npm run test:proxy
```

   Note: With this setup the key stays server-side (used only by the proxy) and is never packaged into the browser bundle.

Adding custom sounds
   - Place sound files in `public/sounds/` (files copied to root on build).
   - The app looks for sounds by a logical key (e.g., `success`, `error`, `damage`) and will:
     - first try exact filenames like `success.mp3` or `success.wav`,
     - then consult an optional `public/sounds/manifest.json` which maps logical keys to real filenames (supports arrays),
     - then try substring matching against manifest filenames (helpful when files include timestamps or descriptions).
   - Example `public/sounds/manifest.json`:

```json
{
  "success": ["udana odpowiedz poczatek 04tlx7wsagwb-sci-fi-sfx-6.mp3"],
  "error": ["bledna odpowiedz uafmd7dkpsa-sci-fi-sfx-0.mp3"]
}
```

   - If nothing matches, the app falls back to synthesized sounds.

Security notes:
   - Keep `GEMINI_API_KEY` only in Netlify env vars or a secret manager and rotate it regularly.
   - Avoid exposing secrets in front-end code (no `VITE_` for secrets).

3. Run the app:
   `npm run dev`
