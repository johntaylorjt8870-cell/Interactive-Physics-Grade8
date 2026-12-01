import { tex, formula } from './math.js';

function hydrateMath() {
  for (const el of document.querySelectorAll('.math-tex[data-tex]')) {
    const source = el.dataset.tex;
    const label = el.dataset.label || source;
    el.outerHTML = tex(source, label);
  }
  for (const el of document.querySelectorAll('.math-tex-display[data-tex]')) {
    const source = el.dataset.tex;
    const label = el.dataset.label || source;
    el.outerHTML = formula(source, label);
  }
}

hydrateMath();

const pages = [...document.querySelectorAll('.page[data-source-page]')];
const pageMap = document.querySelector('#page-map');
const pageHeading = document.querySelector('#page-heading');
const pageNumber = document.querySelector('#page-number');
const sectionKicker = document.querySelector('#section-kicker');
const progressMeter = document.querySelector('#progress-meter');
const progressFill = document.querySelector('#progress-fill');
const progressCount = document.querySelector('#progress-count');
const progressCaption = document.querySelector('#progress-caption');
const mobileFill = document.querySelector('#mobile-progress-fill');
const previousButton = document.querySelector('#previous-step');
const nextButton = document.querySelector('#next-step');
const previousLabel = document.querySelector('#previous-label');
const nextLabel = document.querySelector('#next-label');
const controlCenter = document.querySelector('#control-center');
const groups = [
  { first: 125, last: 127, label: 'الجزء الأول · أساسيات انعكاس الضوء' },
  { first: 128, last: 130, label: 'الجزء الثاني · المرايا والصورة المحرقية' },
  { first: 131, last: 134, label: 'الجزء الثالث · تكوّن الأخيلة' },
  { first: 135, last: 136, label: 'الجزء الرابع · القوانين وتطبيقاتها' },
  { first: 137, last: 138, label: 'الجزء الخامس · مراجعة واختبر نفسي' },
];
let activeIndex = 0;

function indexFromHash(hash) {
  const match = /^#p(\d{3})$/.exec(hash || '');
  if (!match) return -1;
  return pages.findIndex((page) => page.id === `p${match[1]}`);
}

function titleFor(page) {
  return page.querySelector('h2')?.textContent.trim() ?? '';
}

function renderPage(index, { updateHistory = false, focusHeading = false } = {}) {
  if (!Number.isInteger(index) || index < 0 || index >= pages.length) return false;
  activeIndex = index;
  const page = pages[index];
  const sourcePage = Number(page.dataset.sourcePage);
  const group = groups.find((item) => sourcePage >= item.first && sourcePage <= item.last);
  const completion = ((index + 1) / pages.length) * 100;

  pages.forEach((item, itemIndex) => {
    item.hidden = itemIndex !== activeIndex;
    if (itemIndex === activeIndex) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  pageMap.querySelectorAll('.map-link').forEach((link) => {
    if (link.dataset.target === page.id) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });

  pageHeading.textContent = titleFor(page);
  pageNumber.textContent = String(sourcePage);
  sectionKicker.textContent = group?.label ?? 'الوحدة الرابعة · الدرس الأول';
  progressMeter.setAttribute('aria-valuenow', String(index + 1));
  progressMeter.setAttribute('aria-valuetext', `الصفحة ${sourcePage} من ${pages.at(-1).dataset.sourcePage}`);
  progressFill.style.width = `${completion}%`;
  if (mobileFill) mobileFill.style.width = `${completion}%`;
  progressCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
  progressCaption.textContent = `الصفحة ${sourcePage} من ${pages.at(-1).dataset.sourcePage}`;
  controlCenter.textContent = `الصفحة ${index + 1} من ${pages.length}`;

  const previous = pages[index - 1];
  const next = pages[index + 1];
  previousButton.disabled = !previous;
  nextButton.disabled = !next;
  previousLabel.textContent = previous ? titleFor(previous) : 'بداية الدرس';
  nextLabel.textContent = next ? titleFor(next) : 'نهاية الدرس';

  if (updateHistory) window.history.pushState({ page: page.id }, '', `#${page.id}`);
  if (focusHeading) {
    pageHeading.focus({ preventScroll: true });
    pageHeading.scrollIntoView({ block: 'start' });
  }
  return true;
}

function goToHash({ focusHeading = true } = {}) {
  const index = indexFromHash(window.location.hash);
  if (index >= 0) renderPage(index, { focusHeading });
}

document.addEventListener('click', (event) => {
  const pageLink = event.target.closest('a[href^="#p"]');
  if (!pageLink) return;
  const index = indexFromHash(pageLink.hash);
  if (index < 0) return;
  event.preventDefault();
  renderPage(index, { updateHistory: true, focusHeading: true });
});

previousButton.addEventListener('click', () => {
  if (activeIndex > 0) renderPage(activeIndex - 1, { updateHistory: true, focusHeading: true });
});
nextButton.addEventListener('click', () => {
  if (activeIndex < pages.length - 1) renderPage(activeIndex + 1, { updateHistory: true, focusHeading: true });
});

window.addEventListener('popstate', () => goToHash());
window.addEventListener('hashchange', () => goToHash());
document.addEventListener('keydown', (event) => {
  if (!['PageUp', 'PageDown'].includes(event.key)) return;
  if (event.target.closest('input, textarea, button, select, [contenteditable="true"]')) return;
  const nextIndex = activeIndex + (event.key === 'PageDown' ? 1 : -1);
  if (nextIndex < 0 || nextIndex >= pages.length) return;
  event.preventDefault();
  renderPage(nextIndex, { updateHistory: true, focusHeading: true });
});

// Keep quiz feedback explicit: students decide when to check; changing an answer
// or resetting clears stale feedback so it can never describe a different choice.
document.querySelectorAll('.quiz').forEach((quiz) => {
  const feedback = quiz.querySelector('.feedback');
  const clearFeedback = () => {
    feedback.textContent = '';
    feedback.removeAttribute('data-state');
  };
  quiz.querySelectorAll('input[type="radio"]').forEach((input) => {
    input.addEventListener('change', clearFeedback);
  });
  quiz.querySelector('.check')?.addEventListener('click', () => {
    const selected = quiz.querySelector('input[type="radio"]:checked');
    if (!selected) {
      feedback.dataset.state = 'hint';
      feedback.textContent = 'اختر إجابة أولاً، ثم اضغط «تحقق».';
      return;
    }
    if (selected.value === quiz.dataset.answer) {
      feedback.dataset.state = 'correct';
      feedback.textContent = `إجابة صحيحة. ${quiz.dataset.explanation}`;
    } else {
      feedback.dataset.state = 'incorrect';
      feedback.textContent = 'ليست هذه الإجابة؛ راجع القاعدة وحاول مرة أخرى.';
    }
  });
  quiz.querySelector('.reset')?.addEventListener('click', () => {
    quiz.querySelectorAll('input[type="radio"]').forEach((input) => { input.checked = false; });
    clearFeedback();
  });
});

if (pages.length) {
  const initialIndex = indexFromHash(window.location.hash);
  renderPage(initialIndex >= 0 ? initialIndex : 0);
  if (initialIndex < 0 && window.location.hash.startsWith('#p')) {
    window.history.replaceState({ page: pages[0].id }, '', `#${pages[0].id}`);
  }
}
