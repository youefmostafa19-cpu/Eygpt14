// 1. اسم الكاش الحالي (كل ما تعمل تعديل جديد في المستقبل غير الرقم ده لـ v3 أو v4 وهكذا)
const CACHE_NAME = 'civilization-encyclopedia-v5'; 

// 2. قائمة الملفات الأساسية اللي التطبيق هيحفظها على الموبايل عشان يشتغل أوفلاين 100%
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// 3. مرحلة التثبيت (Install): حفظ الملفات في ذاكرة الموبايل لأول مرة
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('جاري حفظ ملفات الموسوعة في كاش الموبايل...');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  // إجبار السيرفس وركر الجديد على التنشيط فوراً بدون انتظار إغلاق المتصفح
  self.skipWaiting();
});

// 4. مرحلة التفعيل (Activate): مسح الكاش القديم تلقائياً وبث التحديث الجديد للمستخدمين
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          // لو لقينا كاش قديم مش متوافق مع الاسم الجديد (v2)، احذفه فوراً
          if (cache !== CACHE_NAME) {
            console.log('تم العثور على نسخة قديمة! جاري حذف الكاش القديم وتثبيت الجديد:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  // جعل السيرفس وركر الجديد يتحكم في التطبيق فوراً
  return self.clients.claim();
});

// 5. مرحلة الجلب (Fetch): تشغيل التطبيق من الكاش بسرعة البرق حتى لو المستخدم معندوش نت
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // لو الملف متخزن على الموبايل افتحه فوراً، لو مش متخزن (زي روابط صور خارجية مثلاً) هاته من النت
      return response || fetch(event.request);
    })
  );
});