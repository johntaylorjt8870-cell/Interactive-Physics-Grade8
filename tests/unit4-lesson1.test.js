import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const read = (p) => readFile(new URL(`../${p}`, import.meta.url), 'utf8');
const lesson = await read('unit4-lesson-1.html');
const runtime = await read('src/unit4-lesson1.js');

test('unit 4 lesson 1 is registered on home and in production build', async () => {
  assert.match(await read('index.html'), /الوحدة الرابعة[\s\S]*الضوء[\s\S]*unit4-lesson-1\.html/);
  assert.match(await read('scripts/build.mjs'), /'unit4-lesson-1\.html'/);
  assert.match(lesson, /<html lang="ar" dir="rtl">/);
  assert.match(lesson, /انعكاس الضوء/);
});
test('all original pages are present in order and referenced assets exist', async () => {
  const pages = [...lesson.matchAll(/data-source-page="(\d+)"/g)].map(m => Number(m[1]));
  assert.deepEqual(pages, Array.from({ length: 14 }, (_, i) => i + 125));
  for (const p of pages) {
    assert.match(lesson, new RegExp(`href="#p${p}"`));
    assert.match(lesson, new RegExp(`src="\\./src/unit4-lesson1-source/p${p}\\.png"`));
    await access(new URL(`../src/unit4-lesson1-source/p${p}.png`, import.meta.url));
  }
});
test('source concepts, questions, formulas and limitations remain visible', () => {
  for (const item of ['الحسن بن الهيثم','الناظم','غير المنتظم','معكوس الجوانب','المقعرة','المحدبة','f = R / 2','1/f = 1/d + 1/d′','d′/d = h′/h','30°','22.5 cm','80 cm','قضية للبحث','الصورة المتاحة مقطوعة','وهمي في اللانهاية']) assert.ok(lesson.includes(item), item);
  assert.equal((lesson.match(/class="quiz"/g) || []).length, 3);
  assert.match(lesson, /data-answer="50"/); assert.match(lesson, /data-answer="30"/); assert.match(lesson, /data-answer="side"/);
  assert.ok(lesson.includes('−d′/d'));
});
test('numbered exercise solution obeys mirror equation and dimensions', () => {
  const f=15, d=45, image=1/(1/f-1/d);
  assert.ok(Math.abs(image-22.5)<1e-9);
  assert.ok(Math.abs(image/d-0.5)<1e-9);
  assert.equal(160/2,80);
});

test('page 126 keeps only visible experiment steps and explicitly marks the source gap', () => {
  const page = lesson.match(/<section class="page" id="p126"[\s\S]*?<\/section>/)?.[0];
  assert.ok(page);
  assert.match(page, /أحدد نقطة أمام المرآة وأُسلِّط ضوء الليزر نحو المرآة/);
  assert.match(page, /الصورة المتاحة مقطوعة أسفل الخطوة الثالثة/);
  const steps = page.match(/<ol>([\s\S]*?)<\/ol>/)?.[1];
  assert.equal((steps.match(/<li>/g) ?? []).length, 3);
});

test('page 131 questions and the printed page 135 sign table remain accessible as text', () => {
  const p131 = lesson.match(/<section class="page" id="p131"[\s\S]*?<\/section>/)?.[0];
  const p135 = lesson.match(/<section class="page" id="p135"[\s\S]*?<\/section>/)?.[0];
  assert.match(p131, /أسئلة الجدول الأربعة/);
  assert.match(p131, /يبدو كأنه مار من مركز المرآة المحدبة/);
  assert.match(p131, /موازياً للمحور الرئيسي للمرآة المقعرة/);
  assert.match(p135, /جدول الإشارات في الكتاب/);
  assert.match(p135, /<th scope="row">بعد الجسم<\/th><td>\+<\/td><td>−<\/td><td>\+<\/td><td>−<\/td>/);
  assert.match(p135, /<th scope="row">البعد المحرقي<\/th><td colspan="2">\+<\/td><td colspan="2">−<\/td>/);
  assert.match(p135, /كما طُبع/);
});

test('source-page descriptions and educational diagrams are available with accessible alternatives', async () => {
  for (const diagram of ['reflection', 'plane-mirror', 'concave-focus', 'convex-focus']) {
    const svg = await read(`src/unit4-lesson1-diagrams/${diagram}.svg`);
    assert.match(svg, /<title/); assert.match(svg, /<desc/);
    assert.match(lesson, new RegExp(`src="\\./src/unit4-lesson1-diagrams/${diagram}\\.svg" alt="[^"]+"`));
  }
  assert.equal((lesson.match(/وصف توضيحي من المنصة:/g) ?? []).length, 14);
});

test('the page 132 activity preserves the four printed rows and original partial entries', () => {
  const page = lesson.match(/<section class="page" id="p132"[\s\S]*?<\/section>/)?.[0];
  for (const value of ['d &gt; 2f', 'd = 2f', 'd = f', 'd &lt; f', 'أصغر من الجسم', 'مقلوب', 'وهمي']) assert.ok(page.includes(value), value);
  assert.match(page, /الخانات الفارغة لإكمال الطالب/);
});

test('signed mirror distances and magnification match the stated convention', () => {
  const image = (f,d) => 1/(1/f-1/d);
  const real = image(15,45), virtual = image(-15,45);
  assert.ok(Math.abs(real-22.5)<1e-9);
  assert.ok(Math.abs(virtual+11.25)<1e-9);
  assert.ok(Math.abs(-real/45+0.5)<1e-9);
  assert.ok(Math.abs(-virtual/45-0.25)<1e-9);
  assert.match(lesson, /m = h′\/h = −d′\/d/);
  assert.match(lesson, /d′ &lt; 0/);
});

test('the new lesson map accounts for every page, uses one-page-at-a-time semantics and exposes the home route', () => {
  const links = [...lesson.matchAll(/class="map-link" href="#p(\d+)" data-target="p\d+"/g)].map((match) => Number(match[1]));
  assert.deepEqual(links, Array.from({ length: 14 }, (_, index) => index + 125));
  assert.equal((lesson.match(/class="map-group"/g) ?? []).length, 5);
  assert.equal((lesson.match(/class="page"[^>]* aria-current="step"/g) ?? []).length, 0, 'active state is applied by the runtime, not falsely pre-marked on hidden sections');
  assert.equal((lesson.match(/class="page"[^>]* hidden/g) ?? []).length, 13, 'the thirteen inactive pages are hidden before JavaScript boots');
  assert.match(lesson, /id="progress-meter"[^>]*role="progressbar"[^>]*aria-valuemin="1"[^>]*aria-valuemax="14"[^>]*aria-valuenow="1"/);
  assert.match(lesson, /id="previous-step"[^>]*disabled/);
  assert.match(lesson, /id="next-step"/);
  assert.ok((lesson.match(/href="\.\/"/g) ?? []).length >= 3, 'header, page controls and footer return to the home application');
});

test('navigation runtime updates URL, active section, progress and edge controls on user actions', () => {
  assert.match(runtime, /function renderPage\(index/);
  assert.match(runtime, /item\.hidden = itemIndex !== activeIndex/);
  assert.match(runtime, /setAttribute\('aria-current', 'step'\)/);
  assert.match(runtime, /history\.pushState\(\{ page: page\.id \}/);
  assert.match(runtime, /addEventListener\('popstate'/);
  assert.match(runtime, /previousButton\.addEventListener\('click'/);
  assert.match(runtime, /nextButton\.addEventListener\('click'/);
  assert.match(runtime, /event\.key === 'PageDown'/);
});

test('assessment interaction provides empty, correct and incorrect feedback states and a complete reset path', () => {
  assert.equal((lesson.match(/class="quiz"/g) ?? []).length, 3);
  for (const state of ['hint', 'correct', 'incorrect']) assert.ok(runtime.includes(`'${state}'`), `feedback state ${state}`);
  assert.match(runtime, /quiz\.querySelector\('\.check'\).*addEventListener\('click'/);
  assert.match(runtime, /quiz\.querySelector\('\.reset'\).*addEventListener\('click'/);
  assert.match(runtime, /input\.checked = false/);
  assert.ok(runtime.includes("input.addEventListener('change', clearFeedback);"), 'a changed answer clears stale feedback');
});
