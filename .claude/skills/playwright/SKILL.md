---
name: playwright
description: "Browser screenshot and visual audit skill using Playwright/Chromium. Use when the user wants to take screenshots of the site, visually review sections, capture viewport states (desktop, tablet, mobile), or perform visual QA. Triggers: 'screenshot', 'visual review', 'audit the site visually', 'how does it look', 'capture mobile', 'full-page screenshot', 'Phase 1H'."
version: 1.0.0
allowed-tools:
  - Bash(node .claude/skills/playwright/scripts/*)
  - Bash(npx playwright *)
---

# Playwright Browser Skill

Headless Chromium screenshots for visual QA, viewport review, and design audit.
All scripts write to `docs/screenshots/` and print absolute paths.

## Prerequisites

- `@playwright/test` installed as devDependency ✓
- Chromium downloaded via `npx playwright install chromium` ✓
- A running dev server OR `astro build` + `astro preview` for the built site

## Scripts

### `screenshot.mjs` — single-page capture at one or more viewports

```bash
node .claude/skills/playwright/scripts/screenshot.mjs [url] [--desktop] [--tablet] [--mobile] [--full]
```

- Default URL: `http://localhost:4321`
- `--desktop` — 1440×900 (default if no flag given)
- `--tablet`  — 768×1024
- `--mobile`  — 375×812
- `--full`    — full-page (no viewport clipping)
- Combine flags: `--desktop --mobile --full` takes 3 shots

### `audit.mjs` — full homepage capture across all viewports

```bash
node .claude/skills/playwright/scripts/audit.mjs [url]
```

Takes 6 screenshots: desktop, tablet, mobile (above the fold), then full-page for each.
Prints all paths on exit.

## Workflow

1. Start the server: `npm run dev` (background) or `npm run preview`
2. Wait for ready (check terminal or poll port 4321)
3. Run script: `node .claude/skills/playwright/scripts/audit.mjs`
4. Read each screenshot file and review visually
5. Note issues, fix code, re-screenshot to verify

## Viewports

| Name    | Width | Height | Device  |
|---------|-------|--------|---------|
| desktop | 1440  | 900    | MacBook |
| tablet  | 768   | 1024   | iPad    |
| mobile  | 375   | 812    | iPhone  |
