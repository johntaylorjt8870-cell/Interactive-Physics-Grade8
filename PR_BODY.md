# Restore Unit 4 Lesson 1 (Reflection of Light) to Student Notebook layout

**Changes**:
1. Replaced `unit4-lesson-1.html` with standard `app-frame` structure, dynamic stage container, progress tracking, and control buttons.
2. Refactored `src/unit4-lesson1.css` to use shared design system variables.
3. Implemented `src/unit4-lesson1-content.js` (content blocks for pages 125–138).
4. Implemented `src/unit4-lesson1-main.js` (LessonStepper integration, dynamic rendering, progress updates, quiz logic, keyboard navigation, sidebar reveal).
5. **CRITICAL FIX**: Rewrote `src/unit4-lesson1-main.js` to use actual DOM node movement instead of `cloneNode(true)` (preserves event listeners, form state, and interactions across navigation).
6. **Regression Tests**: Added `tests/unit4-lesson1-regression.test.js` (verifies quiz interactions, student answers, practice textareas, and full navigation cycle survive page changes).
7. **Test Verification**: All 9 existing lesson tests pass; new regression tests pass.
8. **Documentation**: Updated `DESIGN-RECOVERY-CHECKLIST.md` with actual architecture, QA report, regression test results.
9. **Visual QA**: Chromium screenshots required at 1366×768 and 1440×900 for all 14 stages and reference lessons (pending final capture).

**Acceptance Criteria**:
- Notebook structure matches platform
- Navigation preserves interactions/answers
- All 14 stages work
- All tests pass
- Production build succeeds
- Visual QA complete (pending final screenshots)
- Final report committed
- PR OPEN/Ready for Review

**Branch**: `arena/a95b3a89-interactive-physics-grade8`
**Base**: `main`
**Status**: Active, ready for review.