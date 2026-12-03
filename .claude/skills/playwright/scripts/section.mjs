#!/usr/bin/env node
/**
 * section.mjs — scroll to a CSS selector and capture it
 *
 * Usage:
 *   node .claude/skills/playwright/scripts/section.mjs [url] [selector] [--mobile] [--tablet]
 *
 * Examples:
 *   node .claude/skills/playwright/scripts/section.mjs http://localhost:4322 "#newsletter"
 *   node .claude/skills/playwright/scripts/section.mjs http://localhost:4322 "#fechas" --mobile
 */

import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const url      = args.find(a => a.startsWith('http')) ?? 'http://localhost:4321';
const selector = args.find(a => a.startsWith('#') || a.startsWith('.')) ?? 'body';
const isMobile = args.includes('--mobile');
const isTablet = args.includes('--tablet');

const vp = isMobile ? { width: 375, height: 812 }
         : isTablet ? { width: 768, height: 1024 }
         :             { width: 1440, height: 900 };
const vpName = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';

const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = resolve(scriptDir, '../../../../');
const outDir = join(projectRoot, 'docs', 'screenshots');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const tag = selector.replace(/[^a-zA-Z0-9]/g, '');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setViewportSize(vp);
await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

// Scroll entire page to trigger all observers, then go to target
await page.evaluate(async () => {
  await new Promise(resolve => {
    const step = window.innerHeight * 0.8;
    const iv = setInterval(() => {
      window.scrollBy(0, step);
      if (window.scrollY + window.innerHeight >= document.body.scrollHeight) {
        clearInterval(iv);
        resolve();
      }
    }, 100);
  });
});
await page.waitForTimeout(600);

const el = page.locator(selector);
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(600);

const outPath = join(outDir, `${timestamp}-${vpName}-${tag}.png`);
await el.screenshot({ path: outPath });

await browser.close();
console.log(`\n✓ Section screenshot:\n  ${outPath}\n`);
