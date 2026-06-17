# TacticalFit

Autoregulated tactical fitness PWA. Energy-state training, blocked sessions in the MTI/SOFLETE/O2X mold, dry-fire skill work, a 12-week phase progression, and a sleep + nutrition cycle. Installs to your home screen and runs offline.

## What's inside

- **Today** — morning readiness check → pick your energy state (Redlined / Steady / Primed) → a fully blocked session: Movement Prep → Strength → Work Capacity → Durability → Cool-down, with loading, rest, tempo, coaching intent, and a demo link on every movement.
- **Program** — the 12-week arc. One microcycle, three phases (Base / Build / Peak). The week stays the same; loading climbs. Tap your current phase and the strength prescriptions and work-capacity volume adjust.
- **Cycle** — sleep log vs. target, a bodyweight-based protein/water calculator, and circadian fuel/sleep guidance. This feeds your readiness score.
- **Timer** — rest, EMOM, and box-breathing presets.
- **Stats** — dual streaks (Build vs. Consistency) and your weekly state distribution.

### The guardrails
Redlined keeps a Consistency streak alive but **resets your Build streak**. Picking Redlined on a green-readiness day, or for a third time in a week, triggers a friction prompt. Resets stay possible — never frictionless.

## Install on your phone

1. Push this folder to a GitHub repo (e.g. `tacticalfit`).
2. Repo **Settings → Pages → Branch: main / root → Save**. Wait ~1 min.
3. On your phone, open `https://YOUR-USERNAME.github.io/tacticalfit/` in Chrome.
4. Menu (⋮) → **Add to Home screen / Install app**. It runs fullscreen and offline.

Data saves to your device via localStorage. Clearing site data resets it.

## Files

- `index.html` — shell (fonts, styles, registers the service worker)
- `app.js` — the application **with React bundled in** (self-contained, no CDN, no in-browser Babel)
- `app.jsx` — editable source for `app.js`
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`

## Editing the program

All training content lives in the `DAYS` array near the top of `app.jsx`; demo links live in `EX`. After editing, rebuild (React is bundled in, so install it once):

```
npm install react@18 react-dom@18
npx esbuild app.jsx --bundle --minify --jsx=transform --define:process.env.NODE_ENV='"production"' --outfile=app.js
```

Then bump `CACHE` in `sw.js` (e.g. `tacticalfit-v1` → `v2`) so phones pull the update, commit, and push.

## Note

Dry-fire content uses inert training aids (SIRT pistol, laser cartridge, MantisX). When a laser cartridge is in a real firearm, run the full safety protocol every time — the app gates each skill session with it.
