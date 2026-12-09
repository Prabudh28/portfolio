# Prabudh Raghuram · 3D portfolio

An interactive portfolio for a Data & Business Analyst:

- **Data City (home):** every project is a lit tower in a 3D city. Its height shows the size of the result. Click a rooftop, or take the guided tour.
- **Journey Globe:** Bengaluru → Awaji Island → London, with gold arcs drawn as each chapter plays.
- **Ask Prabudh:** a chat that answers only from my CV, run on Cloudflare Workers AI's free tier.

Every page also works without 3D: projects, journey, skills and contact are plain HTML, and the 3D code only loads when the browser supports WebGL.

## Stack

| Part | Tech |
|---|---|
| Site | Vite, vanilla JavaScript, Three.js, self-hosted fonts |
| Hosting | Cloudflare Pages (free plan) |
| Chat API | Cloudflare Pages Function (`functions/api/chat.js`) + Workers AI |
| Security | `public/_headers` (CSP, HSTS, frame and referrer policies), same-origin and per-visitor limits on the chat, Dependabot |

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Locally the chat uses its built-in offline answers, because the AI binding only exists on Cloudflare.

## Deploy on Cloudflare Pages (free)

1. Sign in at dash.cloudflare.com (a free account is enough).
2. **Workers & Pages → Create → Pages → Connect to Git**, then pick this repository.
3. Build settings: framework preset **None**, build command `npm run build`, output directory `dist`.
4. Deploy. The site goes live at `https://<project-name>.pages.dev`, with HTTPS automatically.
5. The chat's Workers AI binding (`AI`) is already declared in `wrangler.toml`, so Pages picks it up on deploy with nothing to click. The free plan gives 10,000 AI "neurons" a day and stops at the limit, so it can't run up a bill.
6. Optional: **Web Analytics** (free, cookieless) from the project's Metrics tab.

Every push to `main` redeploys automatically, and pull requests get their own preview URL.

### Custom domain later

Buy the domain in Cloudflare (**Domain Registration**, sold at cost with privacy included), then go to **Pages project → Custom domains → Set up a domain**. DNS and HTTPS are set up for you.

## Content

All text and figures live in `src/data.js`, and the chat's knowledge lives in `functions/api/chat.js` (`PROFILE`). Update both together when the CV changes.
