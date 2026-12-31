# تماريني

تطبيق ويب عربي للموبايل: أيام التمرين، حركة ثلاثية الأبعاد لكل تمرين، وتسجيل الأوزان والتكرارات على الجهاز نفسه.

## التشغيل

يحتاج Node.js 22 أو أحدث.

1. `npm install`
2. ضع جدولك في `src/schedule.json`. الملف مستثنى من المستودع لأنه شخصي، وشكله موصوف في أول `src/main.ts` (النوع `Schedule`).
3. حمّل نسخة من [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises)، ثم انسخ منها ملفات تمارينك فقط: `npm run data -- <مسار النسخة>`
4. `npm run dev` للتجربة، أو `npm run build` لبناء مجلد `dist`.

## الرخص

`src/player` وملفات الحركة من TalktoFit 3D Exercises، والأجهزة من gym3d، وكلاهما برخصة MIT. ينسخ `npm run data` نص الرخصتين إلى التطبيق.
