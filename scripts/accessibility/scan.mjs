import { appendFileSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright-core';
import { deploymentOrigin, isVercelSignIn, localOrigin, verifyDocument } from './targets.mjs';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const routes = [
  { path: '/', menu: true },
  { path: '/innovation-pulse' },
  { path: '/innovation-pulse/archive', transcript: true, detail: /^\/innovation-pulse\/\d{4}-\d{2}-\d{2}$/ },
  { path: '/innovation-pulse/stories', detail: /^\/innovation-pulse\/story\/[^/]+$/ },
  { path: '/innovation-pulse/category/insights-and-trends' },
  { path: '/innovation-grants', signup: true },
  { path: '/innovation-grants/directory' },
  { path: '/ai-directory' },
  { path: '/ai-directory/chatgpt' },
  { path: '/prompts' },
  { path: '/podcast', detail: /^\/podcast\/[^/]+$/ },
  { path: '/feature-coverage', detail: /^\/feature-coverage\/[^/]+$/ },
  { path: '/educator-tools' },
  { path: '/tinker-lab' },
  { path: '/about' },
  { path: '/accessibility' },
  { path: '/advertise' },
  { path: '/email-preferences' },
  { path: '/privacy' },
  { path: '/terms' },
  { path: '/disclaimer' },
  { path: '/ai-disclosure' },
];
const profiles = [
  { theme: 'dark', width: 1280, height: 900 },
  { theme: 'light', width: 1280, height: 900 },
  { theme: 'dark', width: 390, height: 844 },
  { theme: 'light', width: 390, height: 844 },
];

function report(message) {
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, message + '\n');
  }
}

async function verifyGuestPause(context, origin) {
  const response = await context.request.get(origin + '/be-our-guest', {
    maxRedirects: 0,
    timeout: 10_000,
  });
  const headers = response.headers();
  if (
    response.status() !== 307 ||
    new URL(headers.location, origin).href !== origin + '/podcast' ||
    !/\bno-store\b/.test(headers['cache-control'] || '')
  ) {
    throw new Error('Paused guest intake must return a non-cacheable temporary redirect to /podcast.');
  }
}

async function openPage(page, origin, path, theme) {
  const intendedUrl = new URL(path, origin);
  const response = await page.goto(intendedUrl.href, { waitUntil: 'load', timeout: 15_000 });
  verifyDocument({
    status: response?.status(),
    headers: response?.headers() || {},
    url: page.url(),
  }, intendedUrl);

  await page.waitForFunction((expectedTheme) => {
    const heading = document.querySelector('#main-content h1');
    if (!heading?.textContent?.trim() ||
        document.documentElement.dataset.theme !== expectedTheme) return false;

    // PageTransition animates its entire subtree after hydration. Wait until the
    // heading and its ancestors are visible at full opacity for contrast checks.
    for (let element = heading; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (style.opacity !== '1' || style.visibility !== 'visible' || style.display === 'none') return false;
    }
    return true;
  }, theme, { timeout: 7_000 });
  await page.evaluate(() => document.fonts.ready);
}

async function scanPage(page, label, failures) {
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  if (!result.passes.length) {
    throw new Error('axe reported no passing checks. Verify the document and test harness.');
  }
  const violations = result.violations.flatMap((rule) => rule.nodes.map((node) => ({
    rule: rule.id,
    target: node.target,
  })));
  for (const violation of violations) {
    failures.push({ page: label, ...violation });
    console.error(JSON.stringify(failures.at(-1)));
  }
  console.log(JSON.stringify({
    page: label,
    axe: result.testEngine.version,
    violations: violations.length,
    needsReview: result.incomplete.map((rule) => rule.id),
  }));
}

async function findDetail(page, origin, pattern) {
  const links = await page.locator('#main-content a[href]').evaluateAll(
    (elements) => elements.map((element) => element.href),
  );
  const selected = links.map((link) => new URL(link))
    .find((link) => link.origin === origin && pattern.test(link.pathname));
  if (!selected) {
    throw new Error(`Missing representative detail route ${pattern}`);
  }
  return selected.pathname;
}

async function checkKeyboard(page, mobile, label, failures) {
  await page.keyboard.press('Tab');
  if (!await page.locator('a.skip-nav:focus-visible[href="#main-content"]').count()) {
    throw new Error('The first Tab does not show focus on the skip link.');
  }
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  if (!await page.locator('#main-content :focus').count()) {
    throw new Error('Tab after following the skip link does not continue in main content.');
  }

  if (mobile) {
    const toggle = page.getByRole('button', { name: 'Open navigation menu' });
    await toggle.focus();
    await page.keyboard.press('Enter');
    const close = page.getByRole('button', { name: 'Close navigation menu' });
    await close.waitFor({ state: 'visible' });
    if (await close.getAttribute('aria-expanded') !== 'true') {
      throw new Error('The mobile navigation toggle did not announce its expanded state.');
    }
    await scanPage(page, label + ' expanded navigation', failures);
    await page.keyboard.press('Escape');
    await toggle.waitFor({ state: 'visible' });
    if (!await toggle.evaluate((element) => element === document.activeElement)) {
      throw new Error('Closing the mobile navigation did not return focus to its toggle.');
    }
  }
}

async function verifyTranscriptArrival(page) {
  await page.waitForFunction(() => {
    const target = document.getElementById('edition-transcript');
    const summary = target?.querySelector('summary');
    const siteHeader = document.querySelector('header.site-header');
    if (!summary || !siteHeader || document.activeElement !== target) return false;
    const bounds = summary.getBoundingClientRect();
    const headerBottom = siteHeader.getBoundingClientRect().bottom;
    return bounds.height > 0 && bounds.width > 0 &&
      bounds.top >= Math.max(0, headerBottom) && bounds.bottom <= innerHeight &&
      bounds.left >= 0 && bounds.right <= innerWidth;
  }, undefined, { timeout: 7_000 });
}

async function checkHomeTranscriptLink(page, origin) {
  const link = page.getByRole('link', { name: 'Broadcast transcript', exact: true });
  const href = await link.getAttribute('href');
  if (!href || !/^\/innovation-pulse\/\d{4}-\d{2}-\d{2}#edition-transcript$/.test(href)) {
    throw new Error('The homepage transcript link must lead to the corresponding edition transcript.');
  }
  const url = new URL(href, origin);
  await link.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(url.href);
  await verifyTranscriptArrival(page);
  await page.keyboard.press('Tab');
  if (!await page.locator('#edition-transcript summary:focus').count()) {
    throw new Error('Tab after arriving at the transcript did not reach its disclosure.');
  }

  const direct = await page.context().newPage();
  try {
    const response = await direct.goto(url.href, { waitUntil: 'load', timeout: 15_000 });
    verifyDocument({
      status: response?.status(),
      headers: response?.headers() || {},
      url: direct.url(),
    }, url);
    await verifyTranscriptArrival(direct);
  } finally {
    await direct.close();
  }
}

async function checkSignup(page, label, failures) {
  const signup = page.locator('#email-signup');
  const choice = signup.getByRole('checkbox', { name: 'Innovation Pulse' });
  const opener = signup.getByRole('button', { name: 'Sign me up' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await signup.getByRole('alert').waitFor({ state: 'visible' });
  await choice.focus();
  await page.keyboard.press('Space');
  await opener.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible' });
  for (const name of ['First name', 'Last name', 'Email address']) {
    await dialog.getByRole('textbox', { name, exact: true }).waitFor({ state: 'visible' });
  }
  await scanPage(page, label + ' signup dialog', failures);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  if (!await opener.evaluate((element) => element === document.activeElement)) {
    throw new Error('Closing the signup dialog did not return focus to its opener.');
  }
}

async function checkTranscript(page, label, failures) {
  const transcript = page.locator('#edition-transcript');
  const link = page.getByRole('link', { name: 'Broadcast transcript', exact: true });
  await link.waitFor({ state: 'visible' });
  if (await link.getAttribute('href') !== '#edition-transcript') {
    throw new Error('The broadcast transcript link does not lead to its transcript.');
  }
  await transcript.locator('summary').press('Enter');
  const text = await transcript.locator('details[open] p').first().textContent();
  if (!text?.trim()) {
    throw new Error('The transcript opens without readable text.');
  }
  await scanPage(page, label + ' expanded transcript', failures);
}

async function scan(origin) {
  const browser = await chromium.launch();
  const failures = [];
  let scans = 0;
  try {
    for (const { theme, width, height } of profiles) {
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      });
      await context.addInitScript((savedTheme) => localStorage.setItem('ihe-theme', savedTheme), theme);
      await context.route('**/*', (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== origin || !['GET', 'HEAD'].includes(request.method())) {
          return route.abort();
        }
        return route.continue();
      });
      if (scans === 0) {
        await verifyGuestPause(context, origin);
      }
      const page = await context.newPage();
      page.setDefaultTimeout(7_000);
      for (const item of routes) {
        const label = `${item.path} ${theme} ${width}px`;
        try {
          await openPage(page, origin, item.path, theme);
          await scanPage(page, label, failures);
          scans += 1;
          if (item.menu) {
            await checkKeyboard(page, width === 390, label, failures);
            if (width === 390) scans += 1;
            await checkHomeTranscriptLink(page, origin);
          }
          if (item.signup) {
            await checkSignup(page, label, failures);
            scans += 1;
          }
          if (item.detail) {
            const detail = await findDetail(page, origin, item.detail);
            await openPage(page, origin, detail, theme);
            const detailLabel = `${detail} ${theme} ${width}px`;
            await scanPage(page, detailLabel, failures);
            scans += 1;
            if (item.transcript) {
              await checkTranscript(page, detailLabel, failures);
              scans += 1;
            }
          }
        } catch (error) {
          failures.push({ page: label, error: error.message });
          console.error(JSON.stringify(failures.at(-1)));
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  report(`${origin} — ${scans} completed scans, ${failures.length} failures. Axe scope covers rendered HTML and first-party assets; incomplete checks require manual review.`);
  if (failures.length) {
    process.exitCode = 1;
  }
}

const [mode, localPort] = process.argv.slice(2);
if (mode === '--local') {
  await scan(localOrigin(localPort));
} else if (mode === '--deployment') {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const origin = deploymentOrigin(event, process.env.GITHUB_SHA);
  const response = await fetch(origin + '/', {
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000),
  });
  if (isVercelSignIn(response, origin)) {
    report(`${origin} — hosted scan unavailable because the exact deployment requires Vercel sign-in. See the separate matching-revision scan.`);
  } else {
    verifyDocument({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      url: response.url,
    }, new URL(origin + '/'));
    await scan(origin);
  }
} else {
  throw new Error('Use --local or --deployment.');
}
