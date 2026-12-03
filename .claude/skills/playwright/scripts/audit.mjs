#!/usr/bin/env node
/**
 * audit.mjs — full visual audit capture
 *
 * For each viewport: scrolls through the full page to trigger all
 * IntersectionObserver reveals and React client:visible islands, then
 * takes above-fold + full-page screenshots.
 *
 * Usage:
 *   node .claude/skills/playwright/scripts/audit.mjs [url]
 */

import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://localhost:4321';

const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = resolve(scriptDir, '../../../../');
const outDir = join(projectRoot, 'docs', 'screenshots');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

const viewports = [
  { name: 'desktop', width: 1440, height: 900  },
  { name: 'tablet',  width: 768,  height: 1024 },
  { name: 'mobile',  width: 375,  height: 812  },
];

const taken = [];
const browser = await chromium.launch({ headless: true });

for (const vp of viewports) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

  // Scroll through the page to trigger all IntersectionObserver reveals
  // and client:visible React islands, then return to top
  await page.evaluate(async () => {
    await new Promise(resolve => {
      const scrollStep = window.innerHeight * 0.8;
      const scrollInterval = setInterval(() => {
        window.scrollBy(0, scrollStep);
        if (window.scrollY + window.innerHeight >= document.body.scrollHeight) {
          clearInterval(scrollInterval);
          resolve();
        }
      }, 120);
    });
    window.scrollTo(0, 0);
  });

  // Wait for all animations and island hydration to settle
  await page.waitForTimeout(1200);

  // Above-fold screenshot
  const foldPath = join(outDir, `${timestamp}-${vp.name}-fold.png`);
  await page.screenshot({ path: foldPath, fullPage: false });
  taken.push({ label: `${vp.name} — above fold  (${vp.width}×${vp.height})`, path: foldPath });

  // Full-page screenshot
  const fullPath = join(outDir, `${timestamp}-${vp.name}-full.png`);
  await page.screenshot({ path: fullPath, fullPage: true });
  taken.push({ label: `${vp.name} — full page   (${vp.width}×∞)`, path: fullPath });

  await page.close();
}

await browser.close();

console.log('\n✓ Visual audit — 6 screenshots captured:\n');
taken.forEach(({ label, path }) => console.log(`  [${label}]\n   ${path}\n`));
