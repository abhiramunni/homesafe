# HomeSafe — Your Home, Safe While You're Away

A single-file web app that audits your home's security in plain words and plans
your trips away: 36 checks across 8 areas, a live security score, an away-mode
countdown with a before-you-go list, a valuables ledger, one-tap emergency
numbers and plain-language safety guides. No backend, no signup — everything
is saved on your device.

**Live:** https://abhiramunni.github.io/homesafe/

## What it does

- **Security score** — 36 checks across 8 areas (Doors & locks, Windows &
  balcony, Keys, Lights & looking lived-in, Valuables & documents, Fire &
  gas, Water & electricity, Neighbours & society). Each check says why it
  matters in plain words. The score ring, grade (Well guarded / Mostly safe /
  A few gaps / Needs attention) and weakest-area callout update as you tick.
- **Away Mode** — a trip countdown (days / hours / minutes / seconds, ticking)
  with an 8-job before-you-go list (tell a neighbour, stop the paper, timer
  light, gas and water off, valuables to the locker). Trip name and dates are
  editable.
- **Valuables ledger** — log items with value and where they are kept (at home
  / bank locker), with totals, add/remove, and a home-insurance callout.
- **Emergency numbers** — one-tap tel: links for 112, 100, 101, 108, 1906
  (LPG leak) and 1912 (KSEB), plus two ICE contacts with editable numbers and
  a "came home to a break-in" warning card.
- **Know the signs** — 4 situations to recognise in seconds (gas smell,
  break-in signs, smoke alarm at night, stranger at the door), each with
  exactly what to do.
- **Guides** — 6 plain-language guides (deadbolt vs latch, CCTV on a budget,
  the holiday trick, gas safety, fire safety, neighbours are your alarm).
- **Settings** — rename your home, copy a plain-text safety summary for
  WhatsApp, remove the sample data, or erase everything (two-tap).

## The numbers (seeded sample data)

- Audit: 15 of 36 checks done — 42% (A FEW GAPS). Ring dashoffset 197.9
  (C = 339.3). Weakest area: Lights & looking lived-in, 1 of 4 (tied with
  Neighbours & society — Lights comes first).
- Per-area: Doors 3/5 (60%), Windows 2/5 (40%), Keys 2/4 (50%), Lights 1/4
  (25%), Valuables 2/5 (40%), Fire 2/5 (40%), Water 2/4 (50%),
  Neighbours 1/4 (25%).
- Trip away: Ooty road trip — leaving Sat 19 Dec 2026, back Sun 27 Dec 2026,
  8 nights, 21 days to go from 28 Nov 2026. Away jobs 2 of 8 (25%).
- Valuables: ₹2,08,000 total — ₹1,48,000 at home (laptop ₹85,000, camera
  ₹45,000, watch ₹18,000), ₹60,000 in the locker (gold chain). No home
  insurance on file.

## Tech

- One self-contained `index.html` (HTML + CSS + JS, localStorage only).
- Warm editorial palette (ivory paper, espresso ink, bronze / amber / gold /
  terracotta), Fraunces + Inter, cinematic intro with tap-to-skip (quick on
  return visits), 3-step onboarding coach, Ken Burns photography.
- Two AI-generated warm-editorial photos (`homesafe-hero.webp`,
  `homesafe-flatlay.webp`) referenced from the repo root; the QA build embeds
  them as base64.
- QA: 97/97 headless jsdom assertions, `node --check` clean, zero uncaught
  JS errors. Two real bugs caught and fixed pre-publish: the seeded trip date
  was labelled Friday (19 Dec 2026 is a Saturday) and date formatting used
  locale output — now a fixed manual formatter.
