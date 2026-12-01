/* Unit 4 Lesson 1 Notebook — Reflection of Light (انعكاس الضوء)
 *
 * Pages 125–138 of the Grade 8 textbook, structured as student notebook stages.
 *
 * Source discipline:
 *   - Every definition, law, worked example, experiment step, activity and
 *     question below comes from the audited page scans archived in the
 *     repository (pages 125–138) and transcribed in the content module.
 *   - Explanations that the platform adds (reflection laws, mirror equations,
 *     magnification conventions, source limitations) are labelled
 *     «إثراء من المنصة» so a student can tell book content from enrichment.
 *   - No numeric value or experimental result is invented. Where the printed
 *     page is ambiguous (page 126 source gap, page 130 diagram labeling,
 *     page 135 sign table) the ambiguity is documented in place.
 *
 * Bidi discipline: every Latin symbol, unit, scale and point name is wrapped in
 * `<bdi dir="ltr">`, and every real equation is rendered by the shared KaTeX
 * layer (`formula`, `alignedSteps`), which isolates LTR math from RTL prose.
 */

import { DIAGRAMS } from './diagrams.js';
import {
  alignedSteps,
  formula,
  V_F,
  V_F_PRIME,
  V_R,
  S_F,
} from './math.js';

/** Latin token (symbol, unit, scale, point name) isolated inside RTL prose. */
const ltr = (text) => `<bdi dir="ltr">${text}</bdi>`;
const ENRICH = '<span class="student-notebook-tag">إثراء من المنصة</span>';

const definition = (term, body) => `
  <div class="student-notebook-definition"><strong>${term}:</strong> ${body}</div>`;

const subhead = (id, text) => `<h4 class="student-notebook-subhead" id="${id}">${text}</h4>`;

// Shared notebook components for Unit 4 Lesson 1
export const UNIT4_LESSON1_NOTEBOOK_BLOCK = {
  type: 'student-notebook',
  html: `
    <div class="student-notebook-container">
      ${definition('انعكاس الضوء', 'ارتداد الأشعة الضوئية عن سطح صقيل وفق اتجاه محدد.')}
      ${definition('زاوية الورود', 'الزاوية بين الشعاع الوارد والناظم العمودي على السطح.')}
      ${definition('زاوية الانعكاس', 'الزاوية بين الشعاع المنعكس والناظم العمودي على السطح.')}
      ${definition('المرآة المستوية', 'لوح من الزجاج أحد وجهيه عاكس والآخر عاتم.')}
      ${definition('المرآة الكروية', 'جزء من كرة زجاجية مفرغة من الداخل: مقعّرة أو محدّبة.')}
      ${definition('الخيال الحقيقي', 'يتكون على حاجز أمام السطح العاكس من تقاطع الأشعة المنعكسة.')}
      ${definition('الخيال الوهمي', 'يتكون من تقاطع امتدادات الأشعة؛ لا يمكن استقباله على حاجز.')}
      ${definition('المحرق', 'النقطة التي تتجمع فيها الأشعة المنعكسة (حقيقي) أو امتداداتها (وهمي).')}
      ${definition('البعد المحرقي', 'المسافة بين رأس المرآة والمحرق.')}
      ${definition('قانونا ديكارت', '1/f = 1/d + 1/d′ و d′/d = h′/h')}
    </div>
  `,
};

export const UNIT4_NOTEBOOK_TITLE = 'انعكاس الضوء';
