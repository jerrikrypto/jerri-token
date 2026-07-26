# STAND UP ($JERRI)

A story-first, comic-inspired landing site. Plain HTML/CSS/JS — no build step, no frameworks.

## Structure
```
index.html      All markup/content, organized by section with comments
css/style.css   Design tokens (colors/type/spacing) + all styles
js/script.js    Loader, particles, mouse glow, scroll reveals, dashboard + buy/copy logic
```

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo.
2. Repo → Settings → Pages → Source: deploy from branch → `main` / root.
3. Site goes live at `https://<username>.github.io/<repo>/`.

## Go-live checklist (edit `js/script.js` → `CONFIG`)
- `contractAddress` — your SPL/contract address
- `pumpFunUrl` — direct pump.fun coin link
- `chartUrl` — DexScreener/Birdeye chart link
- `dataApiUrl` — a public endpoint (e.g. DexScreener pair API) for live price/mcap/liquidity/volume/holders. Adjust the field mapping inside `fetchLiveData()` in `script.js` to match whatever API you connect.

Until these are set, the site shows clean placeholders ("Coming at launch", pre-launch status pill) instead of broken links or fake numbers.

## Cinematic Edition — what's new
- **Chapter rail** (right edge, desktop only) tracks scroll position like a film reel / comic issue spine, and re-tints the whole viewport ("scene grade") per section.
- **Page-turn dividers** between sections instead of straight lines.
- **"Why JERRI Exists"** rewritten as literary narration (Fraunces serif) instead of marketing bullet points.
- **"Why People Relate"** now crossfades one question at a time like a slow film montage, then pays off with "Welcome Home."
- Custom cursor, magnetic buttons, film-grain overlay, parallax hero layers, and a staggered letter-by-letter title reveal on load.
- All motion respects `prefers-reduced-motion`; custom cursor auto-disables on touch devices.

## Notes
- Mobile nav collapses under 720px; chapter rail hides under 900px.
- Socials wired: X, Telegram, GitHub (Discord and DexScreener intentionally omitted per brief).
