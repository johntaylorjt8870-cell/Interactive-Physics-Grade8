# لقطات الشاشة — الوحدة الرابعة، الدرس الأول

> **تنبيه:** الصور في `final/` و`recovery/` تعود إلى **التصميم السابق** للدرس
> (الواجهة الداكنة ذات البطاقات المتداخلة) قبل إعادة المواءمة مع بقية الدروس
> في 2026-12-01. أُبقيت كمرجع «قبل» فقط.

## الحالة الحالية

صفحة الدرس `unit4-lesson-1.html` أُعيد بناؤها فوق نظام التصميم المشترك
(`src/styles.css` + `src/unit4-lesson1.css`) المطابق لباقي دروس الوحدتين الأولى
والثانية. لالتقاط صور «بعد» جديدة:

```bash
npm install --no-save --package-lock=false playwright-core @sparticuz/chromium
python3 -m http.server 4175 --bind 0.0.0.0   # في نافذة أخرى
node scripts/qa-unit4-lesson1.mjs             # يكتب إلى qa-visual/unit4-lesson1/recovery/
```

يتطلب السكربت متصفح Chromium مع مكتباته النظامية (`libnspr4`, `libnss3`, …).
في بيئة التحرير الحالية لم تتوفر هذه المكتبات ولا صلاحية تثبيتها، فلم تُحدَّث
الصور في هذا التغيير؛ التحقق المنفَّذ موصوف في
[`docs/unit-4-lesson-1-design-alignment-2026-12-01.md`](../../docs/unit-4-lesson-1-design-alignment-2026-12-01.md).
