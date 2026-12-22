# LINEGYM لاين جم

موقع عرض أجهزة رياضية مع لوحة تحكم عربية. مبني بـ Next.js وTypeScript وTailwind CSS، وقاعدة البيانات داخلية (SQLite) لا تحتاج أي خدمة خارجية.

## التشغيل على جهازك

يحتاج [Node.js](https://nodejs.org) إصدار 22.13 أو أحدث.

```bash
npm install
npm run build
npm start
```

- الموقع: http://localhost:3000
- لوحة التحكم: http://localhost:3000/admin

عند أول دخول للوحة التحكم تظهر صفحة «إنشاء حساب المدير». تظهر مرة واحدة، ثم تتحول إلى صفحة تسجيل دخول.

## أين تُحفظ البيانات

قاعدة البيانات ملف SQLite واحد يديره الموقع بنفسه.

| مكان التشغيل | القاعدة | الصور المرفوعة |
| --- | --- | --- |
| Vercel | الملف `linegym.db` في Vercel Blob (خاص) | مجلد `uploads` في Vercel Blob |
| جهازك أو VPS | `data/linegym.db` | `data/uploads` |

للنسخ الاحتياطي على Vercel: افتح Storage ثم المخزن ونزّل الملف `linegym.db`. وعلى جهازك: أوقف الموقع وانسخ مجلد `data`.

## النشر على Vercel

كل دفع (push) إلى الفرع `main` ينشر الموقع تلقائياً. يحتاج المشروع إلى:

1. مخزن Vercel Blob من نوع **Private** مربوط بالمشروع.
2. المتغير `SETUP_CODE`: رمز يُطلب مرة واحدة عند إنشاء حساب المدير في `/admin`.
3. المتغير `SITE_URL` (اختياري): عنوان الموقع، مثل `https://linegym.fitness`.

على استضافة أخرى فيها قرص دائم، اضبط `DATA_DIR` على مسار القرص بدلاً من Blob، واضبط `SETUP_CODE` أيضاً.

## إذا نسيت كلمة المرور

عند التشغيل على جهازك أو على VPS: أوقف الموقع ثم نفّذ الأمر التالي، وبعد التشغيل ستظهر صفحة إنشاء حساب المدير من جديد. المنتجات لا تتأثر.

```bash
node -e "new (require('node:sqlite').DatabaseSync)((process.env.DATA_DIR||'data')+'/linegym.db').exec('DELETE FROM sessions; DELETE FROM admins')"
```
