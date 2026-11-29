/* Optional QA dependencies: npm install --no-save --no-package-lock playwright-core @sparticuz/chromium.
   Set LD_LIBRARY_PATH if Chromium's Linux libraries are not already installed.
   Run against the local static server: node scripts/qa-unit4-lesson1.mjs */
import { chromium as playwright } from 'playwright-core';
import chromium from '@sparticuz/chromium';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const folder = 'qa-visual/unit4-lesson1/final';
await mkdir(folder, { recursive: true });
const browser = await playwright.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
const reports = [];
try {
  for (const [width, height] of [[1366, 768], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const errors = []; const missing = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400) missing.push(`${r.status()} ${r.url()}`); });
    await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'افتح الدرس' }).click();
    assert.match(page.url(), /unit4-lesson-1\.html$/);
    await page.screenshot({ path: `${folder}/${width}x${height}-home.png` });
    const pageInfo = [];
    for (let number = 125; number <= 138; number++) {
      const section = page.locator(`#p${number}`);
      await page.locator(`aside a[href="#p${number}"]`).click();
      assert.equal(await section.count(), 1);
      await section.locator('details.source summary').click();
      await section.locator('img').evaluateAll(async images => { await Promise.all(images.map(image => image.decode())); });
      const metrics = await section.evaluate(el => ({
        page: el.dataset.sourcePage,
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: innerWidth,
        sectionWidth: el.clientWidth,
        sectionScrollWidth: el.scrollWidth,
        brokenImages: [...el.querySelectorAll('img')].filter(img => !img.complete || !img.naturalWidth).length,
        tablesOverflowing: [...el.querySelectorAll('table')].filter(table => table.scrollWidth > table.parentElement.clientWidth + 1).length,
      }));
      assert.equal(metrics.documentWidth, width, `document overflow on ${number}`);
      assert.equal(metrics.brokenImages, 0, `missing image on ${number}`);
      assert.ok(metrics.sectionScrollWidth <= metrics.sectionWidth + 2, `section overflow on ${number}`);
      assert.equal(metrics.tablesOverflowing, 0, `table overflow on ${number}`);
      pageInfo.push(metrics);
      await section.screenshot({ path: `${folder}/${width}x${height}-p${number}.png`, animations: 'disabled' });
      await section.locator('details.source summary').click();
    }
    const quizResults = [];
    let quizNumber = 0;
    for (const quiz of await page.locator('.quiz').all()) {
      quizNumber += 1;
      const feedback = quiz.locator('.feedback');
      assert.equal(await feedback.textContent(), '');
      await quiz.locator('.check').click();
      assert.equal(await feedback.textContent(), 'اختر إجابة أولاً.');
      const expected = await quiz.getAttribute('data-answer');
      const wrong = quiz.locator(`input:not([value="${expected}"])`).first();
      await wrong.check(); assert.equal(await feedback.textContent(), '');
      await quiz.locator('.check').click(); assert.match(await feedback.textContent(), /^حاول مرة أخرى/);
      await quiz.locator(`input[value="${expected}"]`).check(); assert.equal(await feedback.textContent(), '');
      await quiz.locator('.check').click(); assert.match(await feedback.textContent(), /^إجابة صحيحة/);
      const correct = await feedback.textContent();
      await quiz.screenshot({ path: `${folder}/${width}x${height}-quiz${quizNumber}-correct.png` });
      await wrong.check(); assert.equal(await feedback.textContent(), '');
      await quiz.locator('.check').click(); assert.match(await feedback.textContent(), /^حاول مرة أخرى/);
      await quiz.locator('.reset').click(); assert.equal(await feedback.textContent(), '');
      assert.equal(await quiz.locator('input:checked').count(), 0);
      quizResults.push({ expected, correct });
    }
    const linkIssues = await page.evaluate(async () => {
      const issues = []; const checked = new Set();
      for (const element of document.querySelectorAll('a[href],img[src],link[href],script[src]')) {
        const raw = element.getAttribute('href') || element.getAttribute('src');
        if (!raw || raw.startsWith('mailto:')) continue;
        const url = new URL(raw, location.href);
        if (url.origin !== location.origin) continue;
        if (url.pathname === location.pathname && url.hash && !document.getElementById(decodeURIComponent(url.hash.slice(1)))) issues.push(`missing target ${raw}`);
        url.hash = '';
        if (checked.has(url.href)) continue;
        checked.add(url.href);
        const response = await fetch(url.href, { method: 'HEAD' });
        if (!response.ok) issues.push(`${response.status} ${url.href}`);
      }
      return issues;
    });
    assert.deepEqual(linkIssues, []); assert.deepEqual(errors, []); assert.deepEqual(missing, []);
    reports.push({ viewport: `${width}x${height}`, pages: pageInfo, quizzes: quizResults, linkIssues, errors, missing });
    await page.close();
  }
  await writeFile(`${folder}/report.json`, JSON.stringify(reports, null, 2) + '\n');
  console.log(JSON.stringify(reports, null, 2));
} finally { await browser.close(); }
