#!/usr/bin/env node
'use strict';

/*
Optional packaging renderer. Python build_gallery.py remains stdlib-only.

Run after build_gallery.py in a verification environment with Playwright and
Chromium already installed:
  node tools/render_overview.cjs
  node tools/render_overview.cjs --catalogue

The second form also records six actual gallery viewport images and a compact
catalogue_review.json under evidence/catalogue/. No artwork state or image is
rewritten to make those captures. No browser download or network access is used.
*/

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const {pathToFileURL} = require('node:url');

function options(argv) {
  const result = {root: path.resolve(__dirname, '..'), catalogue: false};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--catalogue') result.catalogue = true;
    else if (flag === '--help' || flag === '-h') {
      process.stdout.write(
        'Usage: node render_overview.cjs [--root DIR] [--svg FILE] [--output FILE] [--catalogue]\n' +
        'Defaults: qa-output/exhibition-overview.svg -> evidence/exhibition-overview.jpg\n' +
        '--catalogue also captures six gallery viewports under evidence/catalogue/.\n'
      );
      process.exit(0);
    } else if (['--root', '--svg', '--output'].includes(flag)) {
      if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('Missing value for ' + flag);
      result[flag.slice(2)] = argv[++i];
    } else throw new Error('Unknown option: ' + flag);
  }
  result.root = path.resolve(result.root);
  result.svg = path.resolve(result.root, result.svg || 'qa-output/exhibition-overview.svg');
  result.output = path.resolve(result.root, result.output || 'evidence/exhibition-overview.jpg');
  return result;
}

function digest(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function localRecordPath(root, value) {
  if (typeof value !== 'string' || !value || value.includes('\\') ||
      path.posix.isAbsolute(value) || value.split('/').includes('..')) {
    throw new Error('Manifest paths must be exhibition-relative POSIX paths');
  }
  const resolved = path.resolve(root, value);
  if (!resolved.startsWith(root + path.sep)) throw new Error('Manifest path leaves the exhibition');
  return resolved;
}

function attribute(tag, name) {
  const match = new RegExp('\\b' + name + '="([^"]*)"').exec(tag);
  return match ? match[1] : null;
}

async function verifyInputs(root, svgPath) {
  const svg = await fs.readFile(svgPath, 'utf8');
  const document = JSON.parse(await fs.readFile(path.join(root, 'evidence/selection.json'), 'utf8'));
  if (!Array.isArray(document.plates) || document.plates.length !== 9) {
    throw new Error('selection.json needs nine plates');
  }
  const records = new Map(document.plates.map(record => [record.key, record]));
  if (records.size !== 9) throw new Error('Plate keys must be unique');
  if (/<(?:script|foreignObject)\b/i.test(svg)) throw new Error('Overview must be a static image-and-text SVG');
  const rootTag = /<svg\b[^>]*>/.exec(svg);
  if (!rootTag) throw new Error('Overview has no root SVG element');
  const width = Number(attribute(rootTag[0], 'width'));
  const height = Number(attribute(rootTag[0], 'height'));
  if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || height < 1 || width > 6000 || height > 6000) {
    throw new Error('Invalid overview dimensions');
  }
  const images = [...svg.matchAll(/<image\b[^>]*>/g)].map(match => match[0]);
  if (images.length !== 9) throw new Error('Overview must contain all nine captured plates');
  const used = new Set();
  for (const tag of images) {
    const key = attribute(tag, 'data-art');
    const record = records.get(key);
    if (!record || used.has(key)) throw new Error('Unexpected or duplicate overview image: ' + key);
    used.add(key);
    if (attribute(tag, 'preserveAspectRatio') !== 'xMidYMid meet') {
      throw new Error('Overview images must remain uncropped: ' + key);
    }
    const href = attribute(tag, 'href');
    const prefix = 'data:image/jpeg;base64,';
    if (!href || !href.startsWith(prefix)) throw new Error('Overview image is not an embedded JPEG: ' + key);
    const embedded = Buffer.from(href.slice(prefix.length), 'base64');
    const source = await fs.readFile(localRecordPath(root, record.work));
    const capture = await fs.readFile(localRecordPath(root, record.image));
    if (digest(source) !== String(record.source_sha256).toLowerCase()) {
      throw new Error('Current artwork identity differs from the selection: ' + key);
    }
    if (digest(capture) !== String(record.image_sha256).toLowerCase() ||
        !embedded.equals(capture)) {
      throw new Error('Overview does not embed the exact selected JPEG bytes: ' + key);
    }
  }
  return {width, height, svgSha256: digest(Buffer.from(svg, 'utf8')), records};
}

async function offlineContext(browser, viewport, hasTouch = false) {
  const context = await browser.newContext({
    viewport, deviceScaleFactor: 1, hasTouch,
    offline: true, reducedMotion: 'reduce', colorScheme: 'light',
  });
  await context.route('**/*', async route => {
    const protocol = new URL(route.request().url()).protocol;
    if (protocol === 'file:' || protocol === 'data:' || protocol === 'blob:') {
      await route.continue();
    } else {
      await route.abort('internetdisconnected');
    }
  });
  return context;
}

async function paintSettled(page) {
  await page.evaluate(async () => {
    if (document.fonts) await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function decodeGalleryImages(page) {
  const images = page.locator('.plate img');
  if (await images.count() !== 9) throw new Error('The built gallery must expose nine image plates');
  const originalScroll = await page.evaluate(() => ({x: window.scrollX, y: window.scrollY}));
  const deadline = Date.now() + 20000;
  function remaining() {
    const milliseconds = deadline - Date.now();
    if (milliseconds <= 0) throw new Error('Timed out waiting for the gallery captures to decode');
    return milliseconds;
  }
  try {
    for (let i = 0; i < 9; i++) {
      const image = images.nth(i);
      const state = await image.evaluate(element => ({
        embedded: element.src.startsWith('data:image/jpeg;base64,'),
        loaded: element.complete && element.naturalWidth > 0 && element.naturalHeight > 0,
      }));
      if (!state.embedded) throw new Error('A gallery plate is not an embedded capture');
      // Scrolling lets the browser start any pending lazy image naturally.
      // Already loaded images keep the visitor's viewport where it is.
      if (!state.loaded) {
        await image.scrollIntoViewIfNeeded({timeout: Math.min(5000, remaining())});
      }
      await image.evaluate(async (element, timeoutMilliseconds) => {
        let timeout;
        try {
          await Promise.race([
            element.decode(),
            new Promise((resolve, reject) => {
              timeout = setTimeout(() => reject(new Error('A gallery capture did not decode in time')),
                timeoutMilliseconds);
            }),
          ]);
          if (!element.naturalWidth || !element.naturalHeight) {
            throw new Error('A gallery plate did not decode');
          }
        } finally {
          clearTimeout(timeout);
        }
      }, remaining());
    }
  } finally {
    await page.evaluate(position => window.scrollTo(position.x, position.y), originalScroll);
    await paintSettled(page);
  }
}

async function jpeg(page, target, options = {}) {
  await fs.mkdir(path.dirname(target), {recursive: true});
  const temporary = target + '.tmp-' + process.pid + '.jpg';
  try {
    await page.screenshot({
      path: temporary, type: 'jpeg', quality: 92, fullPage: false,
      animations: 'disabled', caret: 'hide', ...options,
    });
    await fs.rename(temporary, target);
  } finally {
    await fs.rm(temporary, {force: true});
  }
  const bytes = await fs.readFile(target);
  return {sha256: digest(bytes), bytes: bytes.length};
}

async function renderOverview(browser, args, verified) {
  const context = await offlineContext(browser, {width: verified.width, height: verified.height});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  try {
    await page.goto(pathToFileURL(args.svg).href, {waitUntil: 'load', timeout: 30000});
    await page.evaluate(async () => {
      const images = [...document.querySelectorAll('svg image')];
      if (images.length !== 9) throw new Error('Nine SVG images must be present');
      await Promise.all(images.map(node => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => image.naturalWidth && image.naturalHeight
          ? resolve() : reject(new Error('Empty embedded plate'));
        image.onerror = () => reject(new Error('An embedded plate failed to decode'));
        image.src = node.getAttribute('href');
      })));
    });
    await paintSettled(page);
    if (errors.length) throw new Error(errors.join('\n'));
    const image = await jpeg(page, args.output);
    return {
      file: path.relative(args.root, args.output).split(path.sep).join('/'),
      viewport: {width: verified.width, height: verified.height, deviceScaleFactor: 1},
      svg_sha256: verified.svgSha256,
      ...image,
    };
  } finally {
    await context.close();
  }
}

async function reviewCatalogue(browser, root) {
  const indexPath = path.join(root, 'index.html');
  const indexBytes = await fs.readFile(indexPath);
  const destination = path.join(root, 'evidence/catalogue');
  const manifest = {
    purpose: 'Visual review of the built gallery using actual Chromium viewport captures.',
    index_sha256: digest(indexBytes),
    browser: 'chromium',
    browser_version: browser.version(),
    limits: 'Desktop and emulated narrow viewports at one device pixel per CSS pixel. These captures are visual evidence, not an additional functional test suite or physical-device test.',
    images: [],
  };
  await fs.mkdir(destination, {recursive: true});
  for (const variant of [
    {name: 'desktop', width: 1440, height: 900, hasTouch: false},
    {name: 'mobile', width: 390, height: 844, hasTouch: true},
  ]) {
    const viewport = {width: variant.width, height: variant.height};
    const context = await offlineContext(browser, viewport, variant.hasTouch);
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(String(error)));
    async function capture(name, encounter) {
      await decodeGalleryImages(page);
      const file = name + '.jpg';
      const image = await jpeg(page, path.join(destination, file));
      const geometry = await page.evaluate(() => ({
        scroll_x: window.scrollX,
        scroll_y: window.scrollY,
        document_width: document.documentElement.scrollWidth,
        document_height: document.documentElement.scrollHeight,
      }));
      manifest.images.push({
        name, file, encounter,
        viewport: {...viewport, deviceScaleFactor: 1, hasTouch: variant.hasTouch},
        ...geometry, ...image,
      });
    }
    try {
      await page.goto(pathToFileURL(indexPath).href, {waitUntil: 'load', timeout: 30000});
      await decodeGalleryImages(page);
      await capture('opening-' + variant.name, 'Unaltered gallery opening');
      if (variant.name === 'desktop') {
        for (const id of ['living', 'material', 'narrative']) {
          await page.locator('#' + id).evaluate(section => section.scrollIntoView({block: 'start'}));
          await capture(id + '-desktop', 'Gallery section #' + id);
        }
      } else {
        const score = page.locator('details.score').first();
        await score.locator('summary').click();
        await score.scrollIntoViewIfNeeded();
        await capture('score-expanded-mobile', 'First native second-encounter disclosure, opened with a browser click');
        manifest.images[manifest.images.length - 1].disclosure =
          await score.locator('summary').getAttribute('aria-label');
      }
      const route=page.locator('details.route').first();
      await route.locator('summary').click();
      await page.locator('#routes').evaluate(section=>section.scrollIntoView({block:'start'}));
      await capture('routes-' + variant.name, 'The first cross-direction route opened with a browser click');
      if (variant.name === 'desktop') {
        await page.setViewportSize({width:680,height:900});
        await page.locator('[data-art="sediment"]').evaluate(plate=>plate.closest('article').scrollIntoView({block:'start'}));
        await decodeGalleryImages(page);
        const image=await jpeg(page,path.join(destination,'material-intermediate.jpg'));
        manifest.images.push({name:'material-intermediate',file:'material-intermediate.jpg',encounter:'Material card in the intermediate two-column gallery layout',viewport:{width:680,height:900,deviceScaleFactor:1},...image});
      }
      if (pageErrors.length) throw new Error('Gallery capture page error: ' + pageErrors.join('\n'));
    } finally {
      await context.close();
    }
  }
  if (digest(await fs.readFile(indexPath)) !== manifest.index_sha256) {
    throw new Error('Gallery source bytes changed during review');
  }
  const manifestPath = path.join(destination, 'catalogue_review.json');
  const temporary = manifestPath + '.tmp-' + process.pid;
  try {
    await fs.writeFile(temporary, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    await fs.rename(temporary, manifestPath);
  } finally {
    await fs.rm(temporary, {force: true});
  }
  return {
    manifest: path.relative(root, manifestPath).split(path.sep).join('/'),
    index_sha256: manifest.index_sha256,
    images: manifest.images.length,
  };
}

async function main() {
  const args = options(process.argv.slice(2));
  const verified = await verifyInputs(args.root, args.svg);
  const {chromium} = require('playwright');
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    process.env.CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch({
    headless: true, args: ['--disable-dev-shm-usage'],
    ...(executablePath ? {executablePath} : {}),
  });
  try {
    const overview = await renderOverview(browser, args, verified);
    const catalogue = args.catalogue ? await reviewCatalogue(browser, args.root) : null;
    process.stdout.write(JSON.stringify({
      browser_version: browser.version(), overview, ...(catalogue ? {catalogue} : {}),
    }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  process.stderr.write('render_overview: ' + (error.stack || error.message || String(error)) + '\n');
  process.exitCode = 1;
});
