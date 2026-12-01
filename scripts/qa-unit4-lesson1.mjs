/* Browser acceptance checks for the Reflection of Light student notebook.
   Optional one-off browser tooling (kept out of package.json):
     npm install --no-save --package-lock=false playwright-core @sparticuz/chromium
   Start the static site on port 4175, then run this script. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium as playwright } from 'playwright-core';
import chromium from '@sparticuz/chromium';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:4175/unit4-lesson-1.html';
const outputDir = 'qa-visual/unit4-lesson1/recovery';
const viewports = [[1366, 768], [1440, 900]];
const groups = [
  [125, 127, 'الجزء الأول · أساسيات انعكاس الضوء'],
  [128, 130, 'الجزء الثاني · المرايا والصورة المحرقية'],
  [131, 134, 'الجزء الثالث · تكوّن الأخيلة'],
  [135, 136, 'الجزء الرابع · القوانين وتطبيقاتها'],
  [137, 138, 'الجزء الخامس · مراجعة واختبر نفسي'],
];
const browser = await playwright.launch({
  args: chromium.args,
  executablePath: await chromium.executablePath(),
  headless: true,
});
const reports = [];
await mkdir(outputDir, { recursive: true });

function groupFor(pageNumber) {
  return groups.find(([first, last]) => pageNumber >= first && pageNumber <= last)?.[2];
}

try {
  for (const [width, height] of viewports) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const consoleErrors = [];
    const failedRequests = [];
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
    page.on('requestfailed', (request) => failedRequests.push(`${request.url()} — ${request.failure()?.errorText}`));
    page.on('response', (response) => { if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`); });

    const deepLinkPage = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    deepLinkPage.on('pageerror', (error) => consoleErrors.push(error.message));
    deepLinkPage.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
    deepLinkPage.on('requestfailed', (request) => failedRequests.push(`${request.url()} — ${request.failure()?.errorText}`));
    deepLinkPage.on('response', (response) => { if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`); });
    await deepLinkPage.goto(`${baseUrl}#p135`, { waitUntil: 'networkidle' });
    assert.equal(await deepLinkPage.locator('.page[aria-current="step"]').getAttribute('id'), 'p135', 'direct page-135 links load the requested page on a fresh browser tab');
    assert.equal(await deepLinkPage.locator('#progress-meter').getAttribute('aria-valuenow'), '11');
    await deepLinkPage.close();

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.page:not([hidden])').count(), 1, 'only one source page is visible at startup');
    assert.equal(await page.locator('.page[aria-current="step"]').getAttribute('id'), 'p125');
    assert.equal(await page.locator('.map-link[aria-current="step"]').getAttribute('data-target'), 'p125');
    assert.equal(await page.locator('#progress-meter').getAttribute('aria-valuenow'), '1');
    assert.equal(await page.locator('#previous-step').isDisabled(), true, 'previous is disabled at the first page');
    assert.equal(await page.locator('#next-step').isDisabled(), false, 'next is available at the first page');
    assert.equal(await page.locator('.map-link').count(), 14, 'all fourteen printed pages have navigation links');
    await page.screenshot({ path: `${outputDir}/${width}x${height}-hero.png`, animations: 'disabled' });

    // Exercise both directions and the URL-backed progress state through the whole lesson.
    await page.locator('#next-step').click();
    assert.equal(new URL(page.url()).hash, '#p126');
    assert.equal(await page.locator('#page-number').textContent(), '126');
    await page.locator('#previous-step').click();
    assert.equal(new URL(page.url()).hash, '#p125');
    await page.locator('a.map-link[data-target="p127"]').click();
    assert.equal(new URL(page.url()).hash, '#p127');
    assert.equal(await page.locator('#section-kicker').textContent(), groupFor(127));
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#p125');
    await page.locator('a.map-link[data-target="p127"]').click();

    const pageChecks = [];
    for (let number = 125; number <= 138; number += 1) {
      const section = page.locator(`#p${number}`);
      await page.locator(`.map-link[data-target="p${number}"]`).click();
      assert.equal(new URL(page.url()).hash, `#p${number}`, `page ${number} updates the URL`);
      assert.equal(await section.isVisible(), true, `page ${number} is active`);
      assert.equal(await page.locator('.page:not([hidden])').count(), 1, `page ${number} is the only visible lesson section`);
      assert.equal(await section.getAttribute('aria-current'), 'step', `page ${number} has active semantics`);
      assert.equal(await page.locator('.map-link[aria-current="step"]').getAttribute('data-target'), `p${number}`, `page ${number} is active in the map`);
      assert.equal(await page.locator('#page-number').textContent(), String(number));
      assert.equal(await page.locator('#progress-meter').getAttribute('aria-valuenow'), String(number - 124));
      assert.equal(await page.locator('#section-kicker').textContent(), groupFor(number));
      assert.equal(await page.locator('#previous-step').isDisabled(), number === 125);
      assert.equal(await page.locator('#next-step').isDisabled(), number === 138);

      // Decode both the lesson illustration and original scan, not merely the HTML references.
      const sourceSummary = section.locator('details.source summary');
      await sourceSummary.click();
      const images = await section.locator('img').evaluateAll(async (elements) => {
        for (const image of elements) {
          image.loading = 'eager';
          await image.decode();
        }
        return elements.map((image) => ({
          alt: image.alt,
          width: image.naturalWidth,
          height: image.naturalHeight,
          complete: image.complete,
        }));
      });
      assert.ok(images.length > 0, `page ${number} contains an illustration or source scan`);
      assert.ok(images.every((image) => image.complete && image.width > 0 && image.height > 0 && image.alt.trim()), `page ${number} images load and have alternatives`);
      const metrics = await page.evaluate(() => ({
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        activePageWidth: document.querySelector('.page[aria-current="step"]').clientWidth,
        mainWidth: document.querySelector('.lesson-main').clientWidth,
        overflowingTables: [...document.querySelectorAll('.page[aria-current="step"] .table-wrap')]
          .filter((wrap) => wrap.clientWidth > document.querySelector('.lesson-main').clientWidth + 1).length,
      }));
      assert.equal(metrics.documentWidth, width, `page ${number} does not cause horizontal document overflow`);
      assert.ok(metrics.activePageWidth <= metrics.mainWidth, `page ${number} fits the lesson panel`);
      assert.equal(metrics.overflowingTables, 0, `page ${number} tables remain within their scroll containers`);
      pageChecks.push({ page: number, heading: await page.locator('#page-heading').textContent(), images, ...metrics });

      await sourceSummary.click();
      const capture = async (suffix, selector) => {
        await section.locator(selector).first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${outputDir}/${width}x${height}-${suffix}.png`, animations: 'disabled' });
      };
      if (number === 127) await capture('reflection-diagram', '.science-figure');
      if (number === 130) {
        await capture('concave-focus-diagram', '.science-figure:nth-of-type(1)');
        await capture('convex-focus-diagram', '.science-figure:nth-of-type(2)');
      }
      if (number === 135) {
        await capture('mirror-equations', '.equation');
        await capture('sign-table', '.table-wrap');
      }
      if (number === 138) await capture('assessment', '.quiz');
    }
    assert.equal(await page.locator('#next-step').isDisabled(), true, 'next is disabled at the final page');
    assert.equal(await page.locator('#previous-step').isDisabled(), false, 'previous works at the final page');

    // Traverse the complete sequence with the previous/next controls, rather than
    // relying only on direct page-map jumps.
    await page.locator('.map-link[data-target="p125"]').click();
    for (let number = 126; number <= 138; number += 1) {
      await page.locator('#next-step').click();
      assert.equal(new URL(page.url()).hash, `#p${number}`, `next reaches page ${number}`);
      assert.equal(await page.locator('.page[aria-current="step"]').getAttribute('id'), `p${number}`);
      assert.equal(await page.locator('#progress-meter').getAttribute('aria-valuenow'), String(number - 124));
    }
    for (let number = 137; number >= 125; number -= 1) {
      await page.locator('#previous-step').click();
      assert.equal(new URL(page.url()).hash, `#p${number}`, `previous returns to page ${number}`);
      assert.equal(await page.locator('.page[aria-current="step"]').getAttribute('id'), `p${number}`);
    }
    await page.locator('#page-heading').focus();
    await page.keyboard.press('PageDown');
    assert.equal(new URL(page.url()).hash, '#p126', 'Page Down moves forward outside form controls');
    await page.keyboard.press('PageUp');
    assert.equal(new URL(page.url()).hash, '#p125', 'Page Up moves backward outside form controls');

    // Quiz behavior: empty check, incorrect choice, change clears stale feedback,
    // correct answer, subsequent wrong choice, and reset all have distinct states.
    const quizChecks = [];
    for (const [pageNumber, quizIndex] of [[137, 0], [137, 1], [138, 0]]) {
      await page.locator(`.map-link[data-target="p${pageNumber}"]`).click();
      const quiz = page.locator(`#p${pageNumber} .quiz`).nth(quizIndex);
      const feedback = quiz.locator('.feedback');
      const expected = await quiz.getAttribute('data-answer');
      await quiz.locator('.check').click();
      assert.equal(await feedback.getAttribute('data-state'), 'hint', 'checking without a selection gives a prompt');
      const wrong = quiz.locator(`input[type="radio"]:not([value="${expected}"])`).first();
      await wrong.check();
      assert.equal(await feedback.textContent(), '', 'changing a choice clears stale feedback');
      await quiz.locator('.check').click();
      assert.equal(await feedback.getAttribute('data-state'), 'incorrect', 'wrong choice is identified without locking the question');
      await quiz.locator(`input[type="radio"][value="${expected}"]`).check();
      assert.equal(await feedback.textContent(), '', 'editing after an incorrect answer clears feedback');
      await quiz.locator('.check').click();
      assert.equal(await feedback.getAttribute('data-state'), 'correct', 'correct choice gives explanatory feedback');
      assert.match(await feedback.textContent(), /^إجابة صحيحة/);
      await page.screenshot({ path: `${outputDir}/${width}x${height}-quiz${quizIndex + 1}-page${pageNumber}.png`, animations: 'disabled' });
      await wrong.check();
      assert.equal(await feedback.textContent(), '', 'changing a correct answer clears success feedback');
      await quiz.locator('.check').click();
      assert.equal(await feedback.getAttribute('data-state'), 'incorrect', 'the changed wrong answer is re-evaluated');
      await quiz.locator('.reset').click();
      assert.equal(await feedback.textContent(), '', 'reset clears feedback');
      assert.equal(await feedback.getAttribute('data-state'), null, 'reset clears feedback state');
      assert.equal(await quiz.locator('input:checked').count(), 0, 'reset unchecks every answer');
      quizChecks.push({ page: pageNumber, question: quizIndex + 1, result: 'empty, incorrect, changed, correct, changed again, reset verified' });
    }

    const returnLinks = await page.locator('a[href="./"]').count();
    assert.ok(returnLinks >= 3, 'visible return-to-home links exist in the header, page controls and footer');
    const homeRoute = await page.locator('.topbar-links a[href="./"]').first().evaluate((link) => new URL(link.href).pathname);
    assert.equal(homeRoute, '/', 'the persistent header return path resolves to the application home route');
    const homeIsAvailable = await page.evaluate(async () => (await fetch('./', { method: 'HEAD' })).ok);
    assert.equal(homeIsAvailable, true, 'the return path responds successfully from the running application');
    const summary = {
      viewport: `${width}x${height}`,
      pageNavigation: '14/14 pages, active section, hash history, previous/next edge states, category and progress verified',
      pageChecks,
      quizChecks,
      consoleErrors,
      failedRequests,
    };
    assert.deepEqual(consoleErrors, [], 'browser console and runtime contain no errors');
    assert.deepEqual(failedRequests, [], 'all requested local assets load successfully');
    reports.push(summary);
    await page.close();
  }

  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const mobileErrors = [];
  mobilePage.on('pageerror', (error) => mobileErrors.push(error.message));
  mobilePage.on('console', (message) => { if (message.type() === 'error') mobileErrors.push(message.text()); });
  await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' });
  assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth), 390, 'the mobile layout has no horizontal document overflow');
  await mobilePage.screenshot({ path: `${outputDir}/390x844-mobile-hero.png`, animations: 'disabled' });
  await mobilePage.locator('.map-link[data-target="p138"]').click();
  assert.equal(await mobilePage.locator('.page[aria-current="step"]').getAttribute('id'), 'p138', 'the final page remains reachable on mobile');
  assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth), 390, 'the final assessment has no horizontal document overflow on mobile');
  await mobilePage.locator('#p138 .quiz').scrollIntoViewIfNeeded();
  await mobilePage.screenshot({ path: `${outputDir}/390x844-mobile-assessment.png`, animations: 'disabled' });
  assert.deepEqual(mobileErrors, [], 'mobile browser console and runtime contain no errors');
  reports.push({ viewport: '390x844', responsiveSmokeTest: 'mobile landing, page 138 navigation and assessment layout; no horizontal overflow or browser errors', consoleErrors: mobileErrors });
  await mobilePage.close();

  await writeFile(`${outputDir}/report.json`, `${JSON.stringify(reports, null, 2)}\n`);
  console.log(`Browser QA passed at ${viewports.map(([width, height]) => `${width}x${height}`).join(' and ')} plus 390x844 mobile smoke test.`);
  console.log(`Screenshots and report: ${outputDir}/`);
} finally {
  await browser.close();
}
