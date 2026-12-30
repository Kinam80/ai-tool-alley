# AI Tool Alley (AI 골목) — v1.0

A static, no-build 2.5D rainy-night neon alley where AI tools hang their signs — 41 spots
(24 signboards · 6 posters · 1 rooftop LED · 10 founding brass plaques).

**Live site:** https://ai-tool-alley.pages.dev/

## What is in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The alley page — a single HTML file with inline CSS/JS, a 2D canvas street and no external CDN, fonts, images or trackers |
| `ads.json` | Fallback slot data — 41 slots (6 house ads + 35 open paid spots). Public fields only (`id, tier, state, sponsored, name, tagline, url, color, start, end`) |
| `config.js` | Runtime configuration — the four Gumroad checkout URLs, contact email, and the live `ads.json` API switch |
| `_headers` | Cloudflare Pages cache headers (`ads.json` · `config.js` no-cache) |
| `docs/` | Design notes (`DEPLOY_NOTES.md`, `GUMROAD_LISTINGS.md`) |

## How the automated placement works (100% unattended)

1. Visitor clicks an open spot → the modal's **신청하기 ↗** button opens the matching Gumroad
   checkout in a new tab (URLs in `config.js` → `window.ALLEY_CONFIG.checkout`).
2. Buyer pays on Gumroad and fills the checkout custom fields `slot_id, name, tagline, url, color, confirm`.
3. Gumroad sends a signed Ping to `https://api.hancum.com/api/webhooks/gumroad`.
4. `office-server-v2` verifies the HMAC signature, validates the fields, assigns the slot and
   publishes it to `GET https://api.hancum.com/api/alley/ads.json`.
5. This page fetches that API on every load (`ads_api` in `config.js`): **remote API → `./ads.json` → inline snapshot**.
   Paid slots render with a `★ SPONSORED` tab (founding plaques with `★ FOUNDING`); refunds, cancellations and
   30-day expiries flip the slot back to `open` automatically.

Data-load policy: `fetch(url, {cache:"no-store", credentials:"omit"})`, 4000 ms timeout, 1 retry on 5xx/network,
tolerant normalizer (41 slots required, tier must match slot id, `https:` only, `#rrggbb` colour, expired paid →
open), and `buyer_email` / `sale_id` are never accepted or rendered — the public API does not include them.

## Gumroad products (4)

| Tier | Product title | Price | URL |
| --- | --- | --- | --- |
| `signboard` | AI Tool Alley — Storefront Signboard (1 month) | $15/mo (regular $29) | https://hancum.gumroad.com/l/ai-tool-alley-signboard |
| `poster` | AI Tool Alley — Backlit & Shutter Poster (1 month) | $39/mo (regular $79) | https://hancum.gumroad.com/l/ai-tool-alley-poster |
| `rooftop` | AI Tool Alley — Rooftop LED Billboard (1 month, 1 spot) | $99/mo (regular $199) | https://hancum.gumroad.com/l/ai-tool-alley-rooftop?slot_id=roof-01 |
| `founding` | AI Tool Alley — Founding Wall Brass Plaque (one-time) | $79 once | https://hancum.gumroad.com/l/ai-tool-alley-founding |

Checkout custom fields (Gumroad → Checkout → Checkout form, scoped to these four products):
`slot_id` (required) · `name` (required) · `tagline` (required) · `url` (required) · `color` (optional) · `confirm` (checkbox, required).
Product names contain `AI Tool Alley` + `Signboard / Poster / Rooftop / Founding`, and the slugs
(`ai-tool-alley-signboard` …) match the server catalog in `office-server-v2/services/gumroad_fulfillment/catalog.py`.

## House ads (6 — operator's own services, never labelled as paid)

`sign-01` Plainstack · `sign-02` hancum.com · `sign-03` play.hancum.com ·
`sign-07` resume.hancum.com · `poster-01` tools.hancum.com · `poster-02` mbti.hancum.com

No private services are listed. House links carry `utm_medium=house`; paid links carry `utm_medium=sponsored`.

## Hosting

Cloudflare Pages, Direct Upload project `ai-tool-alley` → https://ai-tool-alley.pages.dev .
A `push` to `main` does **not** redeploy automatically (no Git integration); upload the four site files
(`index.html`, `ads.json`, `config.js`, `_headers`) as a zip via the Cloudflare dashboard
(or connect the repository in Cloudflare Pages to make pushes deploy).

Local preview: `python3 -m http.server 8000` in this folder → http://127.0.0.1:8000/
(Opening `index.html` directly via `file://` uses the inline snapshot in `index.html`.)
