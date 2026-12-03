#!/usr/bin/env node
/**
 * screenshot.mjs — single-page Playwright capture
 *
 * Usage:
 *   node .claude/skills/playwright/scripts/screenshot.mjs [url] [flags]
 *
 * Flags:
 *   --desktop  1440×900
 *   --tablet   768×1024
 *   --mobile   375×812
 *   --full     full-page (both above-fold + full for each selected viewport)
 *
 * Defaults to --desktop if no viewport flag provided.
 * Writes to docs/screenshots/. Prints absolute paths on completion.
 */

import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet:  { width: 768,  height: 1024 },
  mobile:  { width: 375,  height: 812 },
};

const args = process.argv.slice(2);
const url = args.find(a => a.startsWith('http')) ?? 'http://localhost:4321';
const wantsDesktop = args.includes('--desktop') || !args.some(a => ['--tablet','--mobile'].includes(a));
const wantsTablet  = args.includes('--tablet');
const wantsMobile  = args.includes('--mobile');
const wantsFull    = args.includes('--full');

// Output dir: project root / docs / screenshots
const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = resolve(scriptDir, '../../../../');
const outDir = join(projectRoot, 'docs', 'screenshots');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

const shots = [];
if (wantsDesktop) shots.push('desktop');
if (wantsTablet)  shots.push('tablet');
if (wantsMobile)  shots.push('mobile');

const taken = [];

const browser = await chromium.launch({ headless: true });

for (const name of shots) {
  const vp = VIEWPORTS[name];
  const page = await browser.newPage();
  await page.setViewportSize(vp);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

  // Wait for fonts and initial animations to settle
  await page.waitForTimeout(800);

  // Above-fold screenshot
  const aboveFoldPath = join(outDir, `${timestamp}-${name}-fold.png`);
  await page.screenshot({ path: aboveFoldPath, fullPage: false });
  taken.push(aboveFoldPath);

  // Full-page screenshot
  if (wantsFull) {
    const fullPath = join(outDir, `${timestamp}-${name}-full.png`);
    await page.screenshot({ path: fullPath, fullPage: true });
    taken.push(fullPath);
  }

  await page.close();
}

await browser.close();

console.log('\n✓ Screenshots saved:\n');
taken.forEach(p => console.log(' ', p));
console.log('');
