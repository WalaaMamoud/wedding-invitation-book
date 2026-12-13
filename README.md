# دعوة زفاف إلكترونية: أحمد & سارة

دعوة فرح تفاعلية على شكل **كتاب عربي بيتقلّب صفحة صفحة**، معمولة كمشروع بورتفوليو.
(الأسماء والقاعة وهمية.)

**التقنيات:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · Motion · Supabase (Realtime) · Vercel

## المميزات
- غلاف عليه كتابة **مطرّزة بالخيط** بـ SVG (غرز ساتان، حدود متقطعة، ملمس خيط بـ feTurbulence، ظل بارز)، والحروف بتتطرّز قدام الضيف
- تقليب صفحات 3D بالاتجاه العربي، بالسحب أو بالضغط أو بأسهم الكيبورد، ويتحوّل لـ fade مع Reduce Motion
- صفحة بجع متحركة: بتلات بتقع، وأشعة نور، وذرات لامعة، ودواير مية، والبجع بيتمايل
- عدّاد تنازلي، وتقويم مارس 2027، وملف ‎.ics لـ «أضف للتقويم»
- خريطة مدمجة، وحائط تهاني لحظي (Supabase Realtime)
- أغنية بتشتغل مع فتح الغلاف (fade in)، وبتقف لما الضيف يخرج من التاب
- صورة Open Graph لمعاينة الواتساب

## التشغيل محلياً
```bash
npm install
cp .env.example .env.local   # واملا القيم (تحت)
npm run dev
```
- `npm run images`: يجهّز الصور من `assets-src/` إلى `public/images/` (قص، وعكس الغلاف، وتعديل التقويم، وWebP)
- `node scripts/make-og.mjs`: يعمل `public/og.jpg`
- الأغنية: حط `song.mp3` في `public/audio/` (شوف الـ README اللي هناك)

## إعداد Supabase
1. اعمل حساب على supabase.com، وبعدين **New project** (أقرب منطقة: Frankfurt `eu-central-1`).
2. من **SQL Editor**: الصق محتوى `supabase/schema.sql` واضغط **Run**.
3. من **Project Settings → API** خد:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. حطهم في `.env.local`.

> الـ anon key معمول إنه يبقى في المتصفح، والحماية بتيجي من سياسات RLS اللي في ملف الـ SQL:
> الضيوف يقدروا يضيفوا تهنئة ويقروا التهاني بس، ومايقدروش يعدّلوا أو يمسحوا.

## النشر على Vercel
1. ارفع المشروع على GitHub.
2. على vercel.com: **Add New → Project**، واختار الريبو (Vercel هيتعرّف على Next.js لوحده).
3. في **Environment Variables** ضيف:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` = لينك الموقع النهائي (مثلاً `https://ahmed-sara.vercel.app`)، علشان صورة الواتساب
4. **Deploy**.

## هيكل المشروع
```
src/
  app/            layout (RTL والخطوط والـ OG)، الصفحة، invite.ics
  components/
    Book.tsx        محرك تقليب الصفحات
    Embroidery.tsx  الكتابة المطرزة
    pages/          صفحات الكتاب
  hooks/          الصوت، والعدّاد، والتهاني
  lib/event.ts    كل بيانات الفرح في مكان واحد
supabase/schema.sql
scripts/          تجهيز الصور وصورة الـ OG
assets-src/       الصور الأصلية
```
