# Unslop Any Website

**A Claude Code plugin for people who sell website fixes.** Paste a link and get an audit, a redesigned concept, an "I fixed your website" before/after video, a PDF quote and ready-to-send outreach messages.

[Polski opis → README.pl.md](README.pl.md)

<p align="center"><img src="examples/media/demo-ifixed.gif" width="300" alt="A sloppy website gets red markers on every issue, then transforms into a clean redesign"></p>

```
/unslop-any-website https://some-local-business.com
```

## What you get

| | |
| --- | --- |
| **Visitor-eye capture** | Desktop and mobile screenshots of the public page, exactly what a visitor sees. Respects `robots.txt`, no logins, no scraping behind walls. |
| **Audit with a 0–100 score** | Detects AI slop and real problems: purple gradients, gradient text, glows, emoji icons, empty buzzwords (English and Polish), low contrast, tiny tap targets, missing viewport, no HTTPS, and more. Every issue says what it costs the owner. |
| **Redesigned concept** | A new single-file HTML page built from the visible content, with industry palettes, Polish-ready fonts and a mobile layout. Marked `noindex` and labelled as a concept. |
| **Videos** | `ifixed` (9:16, red markers → a wave of fixes → score jump → price card), `classic` (16:9 slider), `split` (side by side). Rendered frame by frame, so the motion is smooth on any machine. |
| **Before/after image** | Post 1080×1350, story 1080×1920 or wide 1920×1080. |
| **Your price, your brand** | Claude asks what price to quote (your packages or a custom amount, plus an optional discount) before it renders anything. Videos and images carry your name or logo as a watermark, and a faint repeated mark over the concept so it cannot be handed to someone else to build. |
| **PDF quote** | Your packages, discount, net and gross with VAT, payment terms, before/after thumbnails, findings. |
| **Outreach** | Permission-first email and DM, the offer after a yes, a follow-up, a call script and objection handling (PL and EN). |

## Commands

| Command | What it does |
| --- | --- |
| `/unslop-any-website <url>` | Everything at once |
| `/unslop-audit <url>` | Audit and sales opportunity only |
| `/unslop-fix <url>` | Redesigned concept |
| `/unslop-video <folder> [ifixed\|classic\|split\|all]` | Before/after videos |
| `/unslop-compare <folder> [post\|story\|wide]` | Before/after image |
| `/unslop-quote <folder> [quick\|unslop\|rebuild]` | PDF quote |
| `/unslop-price <folder> [amount] [discount]` | Change the price or discount and re-render the videos and quote |
| `/unslop-pitch <folder> [email\|dm\|linkedin\|phone]` | Messages to the owner |
| `/unslop-leads <file with URLs>` | Quick audit of up to 25 sites, ranked leads in a CSV |
| `/unslop-followup <folder> <their reply>` | Next message |
| `/unslop-case-study <folder>` | LinkedIn post, Instagram carousel, TikTok caption |
| `/unslop-setup` | Your details, prices and dependencies |

Flags for the main command: `--price 1500`, `--discount 10%`, `--watermark "Your Studio"`, `--no-price`, `--video all`, `--lang en`, `--package rebuild`, `--go` (no questions), `--no-video`, `--no-quote`, `--owner-ok`, `--music track.mp3`.

## Install

```bash
claude plugin marketplace add matusiek16/unslop-any-website
```

```bash
claude plugin install unslop-any-website@unslop-any-website
```

Then start a new Claude Code session and run `/unslop-setup`. It installs Playwright with Chromium into `~/.unslop`, checks ffmpeg, and saves your name, contact details and prices to `~/.unslop/config.json`.

Requirements: Node 18+, ffmpeg for videos (`brew install ffmpeg`, `sudo apt install ffmpeg` or `winget install ffmpeg`).

## Use it fairly

- It opens one public page like a normal browser. It stops when `robots.txt` disallows the path, and never logs in or bypasses paywalls or captchas.
- The concept is new code written from the visible content, never a copy of the original's code. Content, logos and photos belong to the site owner, so show the concept to them, not to the world.
- In the EU, the UK and many other places, unsolicited sales emails and DMs need prior consent. The templates start by asking permission and send the offer only after a yes. This is not legal advice.
- Post someone's site publicly only with their permission, or use `--anon`, which hides the domain in the captions but does not blur logos in the screenshots.

## Try it on the demo site

```bash
node skills/unslop-any-website/scripts/capture.mjs examples/demo-site/index.html demo/before
node skills/unslop-any-website/scripts/capture.mjs examples/demo-site/after/index.html demo/after/shots
node skills/unslop-any-website/scripts/video.mjs demo --style ifixed --lang en
```

## License

MIT © matusiek16
