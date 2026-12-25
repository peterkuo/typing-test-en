// Lightweight headless smoke verification for CI and post-deploy checks.
import {createServer} from 'node:http';
import {existsSync, readFileSync, mkdtempSync, copyFileSync, rmSync} from 'node:fs';
import {extname, join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {versionOf} from './history.mjs';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

async function checkRemoteUrl(baseUrl) {
  const expected = versionOf(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, worker, offline, hist] = await Promise.all([
    fetch(target),
    fetch(target + 'sw.js'),
    fetch(target + 'typing-test-en.html'),
    fetch(target + 'history/index.json')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!worker.ok) issues.push(`sw.js HTTP ${worker.status}`);
  if (!offline.ok) issues.push(`typing-test-en.html HTTP ${offline.status}`);
  if (!hist.ok) issues.push(`history/index.json HTTP ${hist.status}`);
  const homeText = home.ok ? await home.text() : '';
  const offText = offline.ok ? await offline.text() : '';
  if (home.ok && !homeText.includes(`const APP_VERSION = '${expected}'`)) {
    issues.push(`live index mismatch: expected ${expected}`);
  }
  if (offline.ok && !offText.includes(`const APP_VERSION = '${expected}'`)) {
    issues.push(`live offline mismatch: expected ${expected}`);
  }
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected}, index/sw/offline/history 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed.');
    process.exit(1);
  }

  const root = new URL('../', import.meta.url);
  const server = createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    const full = new URL(file, root);
    if (/^(?:(?:js|history|icons)\/)?[\w.-]+$/.test(file) && mime[extname(file)] && existsSync(full)) {
      res.writeHead(200, {'Content-Type': mime[extname(file)]});
      res.end(readFileSync(full));
      return;
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const {port} = server.address();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch({
    headless: true,
    ...(process.env.BROWSER_CHANNEL ? {channel: process.env.BROWSER_CHANNEL} : {})
  });
  const failures = [];
  const viewports = [
    {name: 'desktop', width: 1280, height: 800},
    {name: 'mobile', width: 390, height: 844}
  ];
  const tempDir = mkdtempSync(join(tmpdir(), 'typing-smoke-'));

  try {
    for (const vp of viewports) {
      const ctx = await browser.newContext({viewport: {width: vp.width, height: vp.height}});
      const page = await ctx.newPage();
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(baseUrl, {waitUntil: 'domcontentloaded'});
      await page.waitForSelector('#typingStream .ch.current');
      const check = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const shareRect = document.getElementById('btnShareApp')?.getBoundingClientRect();
        const helpRect = document.getElementById('appHelp')?.getBoundingClientRect();
        return {
          overflow,
          shareVisible: !!(shareRect && shareRect.width >= 44 && shareRect.height >= 44),
          helpVisible: !!(helpRect && helpRect.width >= 44 && helpRect.height >= 44)
        };
      });
      if (check.overflow) failures.push(`[${vp.name}] horizontal overflow`);
      if (!check.shareVisible) failures.push(`[${vp.name}] #btnShareApp missing or < 44px`);
      if (!check.helpVisible) failures.push(`[${vp.name}] #appHelp missing or < 44px`);

      // Test core typing + R053 share fallback toast + settings persistence
      await page.click('#typingViewport');
      const firstChar = await page.locator('.ch.current').textContent();
      await page.keyboard.type(firstChar);
      if (await page.locator('.ch.correct').count() !== 1) failures.push(`[${vp.name}] typing input did not score`);

      await page.evaluate(() => {
        Object.defineProperty(navigator, 'share', {value: undefined, configurable: true});
      });
      await page.click('#btnShareApp');
      await page.waitForTimeout(100);
      const toastActive = await page.locator('#appToast.show').count();
      if (!toastActive) failures.push(`[${vp.name}] share toast did not appear`);

      await page.selectOption('#langSelect', 'zh-TW');
      await page.reload({waitUntil: 'domcontentloaded'});
      await page.waitForSelector('#typingStream .ch.current');
      const langAfter = await page.evaluate(() => document.documentElement.lang);
      if (langAfter !== 'zh-TW') failures.push(`[${vp.name}] localStorage lang failed to restore: ${langAfter}`);
      await ctx.close();
    }

    // Standalone file:// cold offline smoke
    const single = join(tempDir, 'typing-test-en.html');
    copyFileSync(new URL('../typing-test-en.html', root), single);
    const offCtx = await browser.newContext({offline: true});
    const offPage = await offCtx.newPage();
    offCtx.on('request', req => {
      if (!/^(file:|data:|blob:|chrome:|edge:)/.test(req.url())) failures.push(`[file://] external request: ${req.url()}`);
    });
    offPage.on('console', msg => { if (msg.type() === 'error') failures.push(`[file://] console.error: ${msg.text()}`); });
    offPage.on('pageerror', err => failures.push(`[file://] pageerror: ${err.message}`));
    await offPage.goto(pathToFileURL(single).href, {waitUntil: 'domcontentloaded'});
    await offPage.waitForSelector('#typingStream .ch.current');
    await offPage.click('#typingViewport');
    const c = await offPage.locator('.ch.current').textContent();
    await offPage.keyboard.type(c);
    if (await offPage.locator('.ch.correct').count() !== 1) failures.push('[file://] typing failed');
    await offCtx.close();
  } finally {
    await browser.close();
    server.close();
    rmSync(tempDir, {recursive: true, force: true});
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844) + file://, 0 errors, 0 overflow, R053 share & storage PASS');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
