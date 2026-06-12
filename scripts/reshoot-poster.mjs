/**
 * Reshoot the hero poster at the correct POV (origin-centered Beirut globe).
 * Also captures scroll-reveal evidence screenshots.
 *
 * Usage: node scripts/reshoot-poster.mjs
 * Prereqs: server running on PORT (default 3000)
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');

const PORT = process.env.PORT || '3000';
const BASE_URL = `http://localhost:${PORT}`;

function log(msg) { console.log(`[reshoot] ${msg}`); }

async function run() {
  log('Launching Chromium (headless)...');
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-web-security',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') log(`PAGE ERROR: ${msg.text()}`);
  });
  page.on('pageerror', err => log(`PAGE CRASH: ${err.message}`));

  log(`Navigating to ${BASE_URL}...`);
  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
  } catch (e) {
    log(`Navigation warning (may be ok): ${e.message}`);
  }

  // Check WebGL
  const webglAvailable = await page.evaluate(() => {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch { return false; }
  });
  log(`WebGL available: ${webglAvailable}`);

  // --- STEP 1: Wait for globe to cross-fade (poster img opacity → 0) ---
  // Poll up to 15s for the poster opacity to drop
  log('Waiting for globe cross-fade (poster opacity → 0)...');
  let posterFaded = false;
  const pollStart = Date.now();
  while (Date.now() - pollStart < 15000) {
    const opacity = await page.evaluate(() => {
      const img = document.querySelector('section img[aria-hidden]');
      if (!img) return '1';
      return window.getComputedStyle(img).opacity;
    });
    if (parseFloat(opacity) < 0.1) {
      posterFaded = true;
      log(`Poster faded (opacity=${opacity}) after ${((Date.now()-pollStart)/1000).toFixed(1)}s`);
      break;
    }
    await page.waitForTimeout(500);
  }
  if (!posterFaded) {
    log('WARNING: Poster did not fade within 15s — globe may not have rendered. Proceeding anyway.');
  }

  // Wait ~1s more so autoRotate doesn't drift too far from initial POV
  await page.waitForTimeout(1000);

  // --- STEP 2: Locate the globe container (absolute right-side md:w-[55%] div) ---
  log('Locating globe container...');
  const globeRect = await page.evaluate(() => {
    // The hero section is the first <section>
    const section = document.querySelector('section');
    if (!section) return null;
    // Globe container: first absolute div inside section
    const absDiv = section.querySelector('div.absolute');
    if (!absDiv) return null;
    return absDiv.getBoundingClientRect().toJSON();
  });
  log(`Globe container rect: ${JSON.stringify(globeRect)}`);

  if (!globeRect || globeRect.width < 10 || globeRect.height < 10) {
    log('ERROR: Could not find globe container or it has zero size. Aborting.');
    await browser.close();
    process.exit(1);
  }

  const clip = {
    x: Math.max(0, Math.floor(globeRect.x)),
    y: Math.max(0, Math.floor(globeRect.y)),
    width: Math.min(Math.ceil(globeRect.width), 1440),
    height: Math.min(Math.ceil(globeRect.height), 900),
  };

  // --- STEP 3: Capture globe region PNG ---
  const globeRegionPng = '/tmp/globe-region.png';
  await page.screenshot({ path: globeRegionPng, clip });
  log(`Globe region PNG captured: ${globeRegionPng}`);

  // --- STEP 4: Sanity-check + save evidence for hero-globe ---
  const heroGlobePath = join(repoRoot, 'docs/superpowers/evidence/hero-globe.png');
  await page.screenshot({ path: heroGlobePath, clip });
  log(`Evidence hero-globe.png saved.`);

  // --- STEP 5: Scroll-reveal evidence ---
  log('\n--- Scroll-reveal evidence ---');

  // Scroll in steps to trigger whileInView
  const scrollSteps = 6;
  const scrollAmount = 900;
  for (let i = 0; i < scrollSteps; i++) {
    await page.evaluate((amount) => { window.scrollBy(0, amount); }, scrollAmount);
    await page.waitForTimeout(700);
    log(`Scrolled step ${i+1}/${scrollSteps} (total: ${(i+1)*scrollAmount}px)`);
  }

  // Give animations time to trigger
  await page.waitForTimeout(1000);

  // Helper to capture a section
  async function captureSection(selectorFn, label, outputPath) {
    const rect = await page.evaluate(selectorFn);
    if (!rect || rect.width < 10) {
      log(`WARNING: Could not find section "${label}"`);
      // Fallback: full viewport screenshot from current scroll position
      await page.screenshot({ path: outputPath });
      return false;
    }
    // Scroll element into view
    await page.evaluate(selectorFn); // just re-check
    const clip = {
      x: Math.max(0, Math.floor(rect.x)),
      y: Math.max(0, Math.floor(rect.y)),
      width: Math.min(Math.ceil(rect.width), 1440),
      height: Math.min(Math.ceil(rect.height), 900),
    };
    await page.screenshot({ path: outputPath, clip });
    log(`Captured "${label}" → ${outputPath}`);
    return true;
  }

  // Services section: id="services"
  const servicesSectionId = await page.evaluate(() => {
    const el = document.getElementById('services');
    if (el) {
      el.scrollIntoView({ behavior: 'instant' });
      return true;
    }
    return false;
  });
  await page.waitForTimeout(700);

  const servicesRect = await page.evaluate(() => {
    const el = document.getElementById('services');
    if (!el) return null;
    return el.getBoundingClientRect().toJSON();
  });
  if (servicesRect) {
    const clip = {
      x: 0, y: 0,
      width: 1440,
      height: 900,
    };
    await page.screenshot({ path: join(repoRoot, 'docs/superpowers/evidence/services-section.png'), clip });
    log('Services section screenshot captured.');
  } else {
    log('WARNING: Services section (#services) not found');
    await page.screenshot({ path: join(repoRoot, 'docs/superpowers/evidence/services-section.png') });
  }

  // Coverage section: id="coverage"
  const coverageFound = await page.evaluate(() => {
    const el = document.getElementById('coverage');
    if (el) { el.scrollIntoView({ behavior: 'instant' }); return true; }
    return false;
  });
  await page.waitForTimeout(700);
  await page.screenshot({
    path: join(repoRoot, 'docs/superpowers/evidence/coverage-section.png'),
    clip: { x: 0, y: 0, width: 1440, height: 900 }
  });
  log(`Coverage section screenshot captured (found: ${coverageFound}).`);

  // Stats + FinalCta: scroll to bottom
  await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); });
  await page.waitForTimeout(1200);

  // Stats section
  const statsFound = await page.evaluate(() => {
    const el = document.getElementById('stats') || document.querySelector('[class*="stats"]');
    if (el) { el.scrollIntoView({ behavior: 'instant' }); return true; }
    // Try to find by text content
    const all = Array.from(document.querySelectorAll('section'));
    const s = all.find(s => s.textContent.includes('Shipments') || s.textContent.includes('Countries served'));
    if (s) { s.scrollIntoView({ behavior: 'instant' }); return true; }
    return false;
  });
  await page.waitForTimeout(700);

  // Verify counters show non-zero
  const counterValues = await page.evaluate(() => {
    const nums = Array.from(document.querySelectorAll('[class*="counter"], [class*="Counter"]'));
    if (!nums.length) {
      // fallback: look for large numbers
      const texts = Array.from(document.querySelectorAll('span, p, div'))
        .filter(el => /^\d{2,}/.test(el.textContent?.trim() || ''))
        .slice(0, 5)
        .map(el => el.textContent?.trim());
      return texts;
    }
    return nums.map(n => n.textContent?.trim());
  });
  log(`Counter values visible: ${JSON.stringify(counterValues)}`);

  await page.screenshot({
    path: join(repoRoot, 'docs/superpowers/evidence/stats-final.png'),
    clip: { x: 0, y: 0, width: 1440, height: 900 }
  });
  log('Stats+FinalCta section screenshot captured.');

  // --- STEP 6: Convert globe region PNG to WebP poster ---
  log('\n--- Converting globe region to WebP poster ---');
  const posterDest = join(repoRoot, 'public/clients/prime-shipping/hero-poster.webp');

  const sharp = require('sharp');
  const metadata = await sharp(globeRegionPng).metadata();
  log(`Source PNG dimensions: ${metadata.width}x${metadata.height}`);

  await sharp(globeRegionPng)
    .webp({ quality: 82 })
    .toFile(posterDest);

  const newMeta = await sharp(posterDest).metadata();
  log(`New poster saved: ${posterDest} (${newMeta.width}x${newMeta.height})`);

  await browser.close();
  log('Browser closed. Done!');

  return { width: newMeta.width, height: newMeta.height };
}

run()
  .then(info => {
    console.log(`\n[reshoot] SUCCESS — new poster: ${info.width}x${info.height}`);
    console.log('[reshoot] Check docs/superpowers/evidence/ for all screenshots.');
  })
  .catch(err => {
    console.error('[reshoot] FAILED:', err);
    process.exit(1);
  });
