import { UNIT4_PAGES } from './unit4-lesson1-content.js';
import { UNIT4_DIAGRAMS } from './unit4-lesson1-diagrams.js';
import { unit4SimulationMarkup, mountUnit4Simulations } from './unit4-lesson1-simulation.js';
import { mountUnit4Practice } from './unit4-lesson1-practice.js';
import { railMaxHeight, revealScrollTop } from './sidebar-reveal.js';
import { assessmentRuntime } from './assessment-runtime.js';

// Initialize LessonStepper from shared module
import { LessonStepper } from './lesson-steps.js';
const stepper = new LessonStepper(UNIT4_PAGES, 0);

let activeIndex = 0;
const visited = new Set();
const pageCache = new Map(); // Stores actual DOM nodes, not clones

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

function renderPlatformBlock(block) {
  if (block.type === 'student-notebook') return block.html;
  if (block.type === 'simulation') return unit4SimulationMarkup(block.id);
  if (block.type === 'diagram') {
    const diagram = UNIT4_DIAGRAMS[block.id];
    if (!diagram) return '';
    const key = Array.isArray(diagram.legend) ? `<ol class="u4-diagram-key" aria-label="مفتاح تسميات الشكل">${diagram.legend.map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ol>` : '';
    return `<aside class="platform-explanation diagram-explanation" data-diagram-id="${escapeHtml(block.id)}" aria-label="رسم توضيحي من المنصة"><div class="platform-heading"><span class="platform-label">رسم توضيحي من المنصة · مطابق للشكل والبيانات</span></div><h3>${escapeHtml(diagram.title)}</h3><figure class="diagram-figure"><div class="diagram-canvas">${diagram.svg}</div><figcaption>${escapeHtml(diagram.description)}</figcaption>${key}</figure></aside>`;
  }
  return `<aside class="platform-explanation" aria-label="شرح المنصة: ${escapeHtml(block.title)}"><div class="platform-heading"><span class="platform-label">شرح من المنصة · ليس نصاً من الكتاب</span></div><h3>${escapeHtml(block.title)}</h3><div class="platform-copy platform-body">${block.html}</div></aside>`;
}

function buildPage(page, index) {
  const view = document.createElement('article');
  view.className = 'page-view';
  view.dataset.pageView = String(page.page);
  view.setAttribute('aria-label', `صفحة الكتاب ${page.page}`);
  let previousType = null;
  view.innerHTML = page.blocks.map((block) => {
    if (block.type !== 'book') {
      previousType = block.type;
      return renderPlatformBlock(block);
    }
    const marker = previousType !== 'book' ? `<p class="source-marker" role="note"><span>من الكتاب · الصفحة ${page.page}</span></p>` : '';
    previousType = 'book';
    return `${marker}<div class="book-copy" data-source-page="p${page.page}">${block.html}</div>`;
  }).join('');
  
  // Mount interactions ONCE during initial build
  mountUnit4Simulations(view);
  mountUnit4Practice(view);
  assessmentRuntime(view); // Initialize quiz interactions
  
  return view;
}

function updateNavigation() {
  const currentPage = stepper.pages[activeIndex];
  
  // Update sidebar navigation - use runtime selector
  const nav = document.querySelector('#page-nav');
  if (nav) {
    nav.innerHTML = stepper.pages.map((page, i) => `
      <button class="page-nav-button ${i === activeIndex ? 'is-active' : ''}" data-index="${i}" aria-label="الانتقال إلى الصفحة ${page.page}">
        <span class="ltr" dir="ltr">${page.page}</span> ${page.navLabel}
      </button>
    `).join('');
  }

  // CRITICAL FIX: Move cached node instead of cloning
  // This preserves event listeners, form state, and interactions
  const cached = pageCache.get(activeIndex);
  const pageContent = document.querySelector('#page-content');
  if (pageContent) {
    pageContent.innerHTML = '';
    
    if (cached) {
      // Move the actual cached node back to DOM (preserves listeners and state)
      pageContent.appendChild(cached);
    } else {
      // Build new page and cache the actual node (not a clone)
      const view = buildPage(currentPage, activeIndex);
      pageContent.appendChild(view);
      pageCache.set(activeIndex, view); // Store the actual node
    }
  }

  // Update other UI elements
  const pageHeading = document.querySelector('#page-heading');
  if (pageHeading) pageHeading.textContent = currentPage.heading;
  
  const pageNumber = document.querySelector('#page-number');
  if (pageNumber) pageNumber.textContent = currentPage.page;
  
  const progressText = document.querySelector('#progress-text');
  if (progressText) progressText.textContent = `${activeIndex + 1} / ${stepper.pages.length}`;
  
  const progressTrack = document.querySelector('#progress-track');
  const progressFill = document.querySelector('#progress-fill');
  const mobileProgressFill = document.querySelector('#mobile-progress-fill');
  
  if (progressTrack && progressFill) {
    const progress = ((activeIndex + 1) / stepper.pages.length) * 100;
    progressFill.style.width = `${progress}%`;
  }
  
  if (mobileProgressFill) {
    const progress = ((activeIndex + 1) / stepper.pages.length) * 100;
    mobileProgressFill.style.width = `${progress}%`;
  }
  
  const previousButton = document.querySelector('#previous-button');
  const nextButton = document.querySelector('#next-button');
  const previousLabel = document.querySelector('#previous-label');
  const nextLabel = document.querySelector('#next-label');
  
  if (previousButton) {
    previousButton.disabled = activeIndex === 0;
    if (previousLabel) previousLabel.textContent = stepper.pages[activeIndex - 1]?.navLabel || '';
  }
  
  if (nextButton) {
    nextButton.disabled = activeIndex === stepper.pages.length - 1;
    if (nextLabel) nextLabel.textContent = stepper.pages[activeIndex + 1]?.navLabel || '';
  }
  
  const controlCenter = document.querySelector('#control-center');
  const sectionKicker = document.querySelector('#section-kicker');
  
  // Update simulation controls if present
  if (controlCenter) {
    controlCenter.style.display = currentPage.type === 'simulation' ? 'block' : 'none';
  }
  
  // Update section kicker
  if (sectionKicker) {
    sectionKicker.textContent = currentPage.sectionKicker || '';
  }
  
  // Trigger reveal scroll top if needed
  if (typeof revealScrollTop === 'function') {
    revealScrollTop();
  }
}

// Navigation event listeners
const nav = document.querySelector('#page-nav');
if (nav) {
  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.page-nav-button');
    if (btn) {
      const index = Number(btn.dataset.index);
      if (index !== activeIndex) {
        activeIndex = index;
        updateNavigation();
      }
    }
  });
}

const previousButton = document.querySelector('#previous-button');
const nextButton = document.querySelector('#next-button');

if (previousButton) {
  previousButton.addEventListener('click', () => {
    if (activeIndex > 0) {
      activeIndex--;
      updateNavigation();
    }
  });
}

if (nextButton) {
  nextButton.addEventListener('click', () => {
    if (activeIndex < stepper.pages.length - 1) {
      activeIndex++;
      updateNavigation();
    }
  });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'PageDown') {
    if (activeIndex < stepper.pages.length - 1) {
      activeIndex++;
      updateNavigation();
      e.preventDefault();
    }
  } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
    if (activeIndex > 0) {
      activeIndex--;
      updateNavigation();
      e.preventDefault();
    }
  }
});

// Initial render
updateNavigation();

// Sidebar reveal behavior
if (nav && typeof revealScrollTop === 'function') {
  revealScrollTop(nav, railMaxHeight);
}
