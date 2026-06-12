/**
 * Playwright script to screenshot the hero globe and save as hero-poster.webp
 * Also captures full-page evidence screenshots.
 */
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import { writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');

const PORT = process.env.PORT || '3001';
const BASE_URL = `http://localhost:${PORT}`;

async function run() {
  console.log('Launching Chromium...');
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-web-security',
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  // Capture console errors for debugging
  const pageErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      pageErrors.push(text);
      console.log('PAGE ERROR:', text);
    }
  });
  page.on('pageerror', err => {
    console.log('PAGE CRASH:', err.message);
  });

  console.log(`Navigating to ${BASE_URL}...`);

  try {
    await page.goto(BASE_URL, { waitUntil: 'load', timeout: 30000 });
  } catch (e) {
    console.log('Navigation warning (may be ok):', e.message);
  }

  // Check WebGL availability before anything else
  const webglAvailable = await page.evaluate(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch { return false; }
  }).catch(() => false);
  console.log('WebGL available:', webglAvailable);

  const windowWidth = await page.evaluate(() => window.innerWidth).catch(() => 0);
  console.log('Window width:', windowWidth);

  // Wait for page to be somewhat settled
  await page.waitForTimeout(3000);

  // Check the hero section state
  const heroState = await page.evaluate(() => {
    const section = document.querySelector('section');
    if (!section) return { found: false };

    const posterImg = section.querySelector('img[aria-hidden]');
    const canvas = section.querySelector('canvas');
    const globeDiv = section.querySelector('div[aria-hidden]');

    return {
      found: true,
      posterSrc: posterImg?.getAttribute('src'),
      posterOpacity: posterImg ? window.getComputedStyle(posterImg).opacity : null,
      hasCanvas: !!canvas,
      canvasWidth: canvas?.width,
      canvasHeight: canvas?.height,
      hasGlobeDiv: !!globeDiv,
      globeDivOpacity: globeDiv ? window.getComputedStyle(globeDiv).opacity : null,
    };
  }).catch(e => ({ error: e.message }));
  console.log('Hero state at 3s:', JSON.stringify(heroState, null, 2));

  // Wait more for globe to potentially render
  console.log('Waiting up to 8 more seconds for globe...');
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(1000);
    const state = await page.evaluate(() => {
      const section = document.querySelector('section');
      const canvas = section?.querySelector('canvas');
      const posterImg = section?.querySelector('img[aria-hidden]');
      let canvasPixelCount = 0;
      if (canvas) {
        try {
          const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
          if (gl) {
            const p = new Uint8Array(4);
            gl.readPixels(Math.floor(canvas.width/2), Math.floor(canvas.height/2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
            canvasPixelCount = p[3]; // alpha
          }
        } catch {}
      }
      return {
        posterOpacity: posterImg ? window.getComputedStyle(posterImg).opacity : 'no-img',
        hasCanvas: !!canvas,
        canvasPixelAlpha: canvasPixelCount,
      };
    }).catch(() => ({}));
    console.log(`t+${i+4}s:`, JSON.stringify(state));
    if (state.canvasPixelAlpha > 0) {
      console.log('Globe has rendered pixels!');
      break;
    }
  }

  // Additional settle time
  await page.waitForTimeout(2000);

  console.log('Taking screenshots...');

  // Full page screenshot for evidence
  const fullPagePath = join(repoRoot, 'docs/superpowers/evidence/full-page.png');
  await page.screenshot({
    path: fullPagePath,
    fullPage: true,
  });
  console.log('Full-page screenshot saved:', fullPagePath);

  // Globe region screenshot for evidence
  // md:w-[55%] container on the right
  const heroGlobePath = join(repoRoot, 'docs/superpowers/evidence/hero-globe.png');

  // Get the hero's right-side globe container bounding rect
  const globeContainerRect = await page.evaluate(() => {
    const section = document.querySelector('section');
    if (!section) return null;
    // The globe container is the first absolute div in section
    const absDiv = section.querySelector('div.absolute');
    if (!absDiv) return section.getBoundingClientRect();
    return absDiv.getBoundingClientRect().toJSON();
  }).catch(() => null);

  console.log('Globe container rect:', globeContainerRect);

  if (globeContainerRect && globeContainerRect.width > 0 && globeContainerRect.height > 0) {
    await page.screenshot({
      path: heroGlobePath,
      clip: {
        x: Math.max(0, globeContainerRect.x),
        y: Math.max(0, globeContainerRect.y),
        width: Math.min(globeContainerRect.width, 1440),
        height: Math.min(globeContainerRect.height, 900),
      },
    });
  } else {
    // Fallback: full hero viewport
    await page.screenshot({ path: heroGlobePath });
  }
  console.log('Hero-globe screenshot saved:', heroGlobePath);

  // Hero section screenshot for the poster source
  const heroPosterPngPath = join(repoRoot, 'docs/superpowers/evidence/hero-poster-source.png');
  const heroEl = await page.$('section');
  if (heroEl) {
    await heroEl.screenshot({ path: heroPosterPngPath });
  } else {
    await page.screenshot({ path: heroPosterPngPath });
  }
  console.log('Hero poster source PNG saved:', heroPosterPngPath);

  await browser.close();
  console.log('Browser closed.');

  // Convert PNG to WebP
  const posterDest = join(repoRoot, 'public/clients/prime-shipping/hero-poster.webp');

  // Try sharp (node module)
  const sharpScript = `
const sharp = require('sharp');
const path = require('path');
sharp(${JSON.stringify(heroPosterPngPath)})
  .webp({ quality: 82 })
  .toFile(${JSON.stringify(posterDest)})
  .then(info => {
    console.log('WebP saved. Info:', JSON.stringify(info));
    const fs = require('fs');
    const size = fs.statSync(${JSON.stringify(posterDest)}).size;
    console.log('File size:', size, 'bytes (' + (size/1024).toFixed(1) + 'KB)');
  })
  .catch(err => { console.error('sharp error:', err.message); process.exit(1); });
`;
  writeFileSync('/tmp/convert-to-webp.js', sharpScript);

  let converted = false;
  try {
    execFileSync('node', ['/tmp/convert-to-webp.js'], {
      cwd: repoRoot,
      stdio: 'inherit',
      timeout: 30000,
    });
    converted = true;
    console.log('Converted with sharp.');
  } catch (e) {
    console.log('sharp conversion failed:', e.message);
  }

  if (!converted) {
    // Try ffmpeg
    try {
      execFileSync('ffmpeg', ['-y', '-i', heroPosterPngPath, posterDest], { stdio: 'inherit', timeout: 30000 });
      converted = true;
      console.log('Converted with ffmpeg.');
    } catch (e) {
      console.log('ffmpeg failed:', e.message);
    }
  }

  if (!converted) {
    // Try ImageMagick convert
    try {
      execFileSync('convert', [heroPosterPngPath, '-quality', '82', posterDest], { stdio: 'inherit', timeout: 30000 });
      converted = true;
      console.log('Converted with ImageMagick.');
    } catch (e) {
      console.log('ImageMagick failed:', e.message);
    }
  }

  if (!converted) {
    console.error('ERROR: Could not convert PNG to WebP. PNG saved at:', heroPosterPngPath);
    process.exit(1);
  }

  console.log('Done! Poster saved to:', posterDest);
}

run().catch(err => {
  console.error('Script failed:', err);
  process.exit(1);
});
