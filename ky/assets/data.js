/* ============================================================
   KY APP — data layer
   ------------------------------------------------------------
   كل المحتوى هنا متطابق مع الموقع الحالي
   https://islamyasser8798-cmyk.github.io/  (نفس الأعمال والفيديوهات
   المنشورة هناك، مفيش أي محتوى مخترع).

   لتبديل المصدر لاحقًا لباك-إند حقيقي: غيّر API_BASE لباك-إند يرجّع
   نفس الشكل  { works:[...], services:[...] }  وباقي التطبيق مش هيتغير.
   لو النداء فشل أو مفيش باك-إند، التطبيق بيرجع للبيانات المحلية دي.
   ============================================================ */

const KY_API_BASE = null; // مثال: 'https://api.islamyasser.com/v1'
const KY_SITE = 'https://islamyasser8798-cmyk.github.io';
const KY_WHATSAPP = '201002114412';

/* ملفات الميديا على نفس الدومين، من جذر الموقع */
const M = (f) => '/' + f;

const WORKS = [
  {
    slug: 'xotic-xmas',
    group: 'ads',
    title: 'XOTIC XMAS — إعلان Exotic Events',
    eyebrow: 'إعلانات براندات — شريك جديد لعائلة IY',
    blurb: 'إعلان حفلة XOTIC XMAS من Exotic Events: بابا نويل بنظارة سودا، DJ وسترات لايت ورقص، وكارت نهاية بتفاصيل الليلة — ٢٤ ديسمبر في Nile Point، كورنيش النيل المعادي.',
    facts: [['البراند', 'EXOTIC EVENTS'], ['الشغل', 'إعلان ٩:١٦'], ['المدة', '٢٨ ثانية'], ['الحالة', 'شريك جديد لعائلة IY']],
    cover: M('xotic-xmas-cover.jpg'),
    videos: [{ src: M('xotic-xmas.mp4'), poster: M('xotic-xmas-poster.jpg'), label: 'الإعلان — ٢٨ ثانية ٩:١٦' }],
    images: [['xotic-xmas-poster.jpg', 'بابا نويل بنظارة سودا — كادر الإعلان'], ['xotic-xmas-shot1.jpg', 'بابا نويل بيمشي في الحفلة'], ['xotic-xmas-shot2.jpg', 'الـDJ على المسرح'], ['xotic-xmas-shot3.jpg', 'بابا نويل بيرقص وسط الناس']]
  },
  {
    slug: 'iy-film',
    group: 'films',
    title: 'فكرتك تستاهل فيلم.. مش مجرد إعلان',
    eyebrow: 'فيلم الشركة — إنتاج IY Creative Films',
    blurb: 'فيلم الشركة نفسها: مشهد سينمائي في مكتب، والحوار بيوصل للسؤال اللي كل عميل بيسأله — «عابر تعمل إعلانات؟» — والرد إن فكرته تستاهل فيلم مش مجرد إعلان.',
    facts: [['النوع', 'فيلم الشركة'], ['الإنتاج', 'IY Creative Films'], ['المدة', '٣٨ ثانية']],
    cover: M('iy-film-poster.jpg'),
    videos: [{ src: M('iy-film.mp4'), poster: M('iy-film-poster.jpg'), label: 'الفيلم — ٣٨ ثانية ١٦:٩' }],
    images: [['iy-film-poster.jpg', 'اللقطة الواسعة — المكتب'], ['iy-film-shot1.jpg', 'إسلام في المكتب'], ['iy-film-shot2.jpg', 'العميل والفلوس على المكتب'], ['iy-film-shot3.jpg', 'العميل بيضحك'], ['iy-film-shot4.jpg', 'العميل وإسلام في المكتب']]
  },
  {
    slug: 'aliqaa',
    title: 'حملة اللقاء لاونج — قهوة ومشروبات',
    eyebrow: 'إعلانات براندات — براند قهوة سعودي',
    blurb: 'حملة لبراند اللقاء لاونج: فيلم ٣٠ ثانية عن القهوة والمشروبات بستايل سينمائي، ونسخة رأسية ٥٥ ثانية بتحكي يوم شغل كامل بيتقلب بكوباية قهوة.',
    facts: [['البراند', 'اللقاء لاونج'], ['الشغل', 'فيلم ١٦:٩ + نسخة رأسية'], ['المدة', '٣٠ و٥٥ ثانية']],
    cover: M('aliqaa-drinks-poster.jpg'),
    videos: [
      { src: M('aliqaa-drinks-16x9.mp4'), poster: M('aliqaa-drinks-poster.jpg'), label: 'الفيلم — ٣٠ ثانية ١٦:٩' },
      { src: M('aliqaa-coffee-9x16.mp4'), poster: M('aliqaa-coffee-poster.jpg'), label: 'النسخة الرأسية — ٥٥ ثانية ٩:١٦' }
    ],
    images: [['aliqaa-drinks-poster.jpg', 'الكوب الأخضر بلوجو اللقاء لاونج'], ['aliqaa-drinks-shot1.jpg', 'صف المشروبات الباردة'], ['aliqaa-drinks-shot2.jpg', 'مانجو بالثلج'], ['aliqaa-drinks-shot3.jpg', 'قهوة بتتصب'], ['aliqaa-coffee-poster.jpg', 'العم صالح وكوباية القهوة'], ['aliqaa-coffee-shot1.jpg', 'المدير في المكتب']]
  },
  {
    slug: 'shalaby',
    title: 'شلبي',
    eyebrow: 'سلسلة كوميدية — شخصية طينية',
    blurb: 'شلبي واحد فاكر نفسه نجم هوليوود، وبيحاول يعمل فيلم بميزانية صفر في ٣٠ يوم. كل حلقة يوم من الأيام الثلاثين، وفي الآخر بيتضح إن الفيلم هو السلسلة نفسها.',
    facts: [['النوع', 'كوميديا — كلاي موشن'], ['الشخصية', 'شلبي'], ['الفكرة', 'فيلم في ٣٠ يوم'], ['الإنتاج', 'Islam Yasser Creative Films']],
    cover: M('shalaby-poster.jpg'),
    videos: [{ src: M('shalaby.mp4'), poster: M('shalaby-poster.jpg'), label: 'السلسلة كاملة — ٥:٤٥' }],
    images: [['shalaby-poster.jpg', 'شلبي على قهوته'], ['shalaby-shot1.jpg', 'شلبي بيشرب القهوة'], ['shalaby-shot2.jpg', 'شلبي في المكتب'], ['shalaby-shot3.jpg', 'السجادة الحمرا']]
  },
  {
    slug: 'waraqa-1',
    title: 'الورقة اللي متقلبتش',
    eyebrow: 'فيلم قصير — الجزء الأول',
    blurb: 'محمود قاعد على قهوته المعتادة، وورقة غامضة بتظهر قدامه وتقلب يومه كله. الدنيا بتتكتب قبل ما تحصل.',
    facts: [['النوع', 'دراما بلمسة فانتازيا'], ['المكان', 'قهوة بلدي في القاهرة القديمة'], ['الشغل', 'كتابة وإنتاج الاستوديو']],
    cover: M('waraqa1-title.png'),
    videos: [{ src: M('film-1.mp4'), poster: M('film-1-poster.jpg'), label: 'الفيلم' }],
    images: [['waraqa1-title.png', 'عنوان الفيلم'], ['waraqa1-shot2.png', 'محمود والورقة المضيئة'], ['waraqa1-shot3.png', 'الجرسون بيسلّم الورقة'], ['waraqa1-shot5.png', 'محمود جنب الشباك'], ['waraqa1-shot6.png', 'محمود بيبص من باب القهوة'], ['waraqa1-shot-paper.jpg', 'إيد محمود على الورقة'], ['waraqa1-shot-hug.jpg', 'محمود بيحضن أخته'], ['waraqa1-shot-sunset.jpg', 'محمود وأخته وقت الغروب']]
  },
  {
    slug: 'waraqa-2',
    title: 'الورقة اللي فضلت مقفولة',
    eyebrow: 'فيلم قصير — الجزء التاني',
    blurb: 'الرحلة بتكمل. الورقة اللي لسه مقفولة بتفتح لمحمود باب جديد، والمرة دي أخته الصغيرة في قلب الحكاية.',
    facts: [['النوع', 'دراما عائلية'], ['السلسلة', 'تكملة الورقة اللي متقلبتش'], ['الشغل', 'كتابة وإنتاج الاستوديو']],
    cover: M('waraqa2-poster.jpg'),
    videos: [],
    images: [['waraqa2-poster.jpg', 'بوستر الجزء التاني'], ['waraqa2-poster-alt.jpg', 'بوستر بديل'], ['waraqa2-shot1.jpg', 'محمود بيقرأ الورقة'], ['waraqa2-shot3.jpg', 'محمود بيعد الفلوس']]
  },
  {
    slug: 'nazmy',
    title: 'اسكتشات بيه نظمي وإسلام',
    eyebrow: 'سلسلة كوميدية',
    blurb: 'اسكتشات قصيرة من مواقف كل يوم: إسلام الشاب المستعجل وبيه نظمي صاحب الورق والختوم، وموقف رسمي من أي كارثة بسيطة.',
    facts: [['النوع', 'كوميديا من الحارة المصرية'], ['أول حلقة', 'شكوى النت اللي فصل'], ['الشغل', 'كتابة وإنتاج الاستوديو']],
    cover: M('nazmy-shot5.png'),
    videos: [],
    images: [['nazmy-shot5.png', 'مشدّة كلام على الترابيزة'], ['nazmy-shot1.png', 'بيه نظمي بيختم الورق']]
  },
  {
    slug: 'sascoffe',
    title: 'حملة sascoffe الإعلانية',
    eyebrow: 'إعلانات تجارية — براند قهوة',
    blurb: 'حملة كاملة لبراند القهوة sascoffe عن الطلب أونلاين والتوصيل على الواتساب: أربعة بوسترات وثمانية فيديوهات، كل واحد بأسلوب مختلف من عالم الألعاب لحد الكوميديا الشعبية.',
    facts: [['البراند', 'sascoffe'], ['الشغل', '٤ بوسترات و٨ فيديوهات'], ['الأساليب', 'ألعاب فيديو وسينمائي وكوميدي']],
    cover: M('sascoffe-mission.jpg'),
    videos: [
      { src: M('sascoffe-1.mp4'), poster: M('sascoffe-1-poster.jpg'), label: 'إعلان ١' },
      { src: M('sascoffe-2.mp4'), poster: M('sascoffe-2-poster.jpg'), label: 'إعلان ٢' },
      { src: M('sascoffe-3.mp4'), poster: M('sascoffe-3-poster.jpg'), label: 'إعلان ٣' },
      { src: M('sascoffe-4.mp4'), poster: M('sascoffe-4-poster.jpg'), label: 'إعلان ٤' },
      { src: M('sascoffe-5.mp4'), poster: M('sascoffe-5-poster.jpg'), label: 'إعلان ٥' },
      { src: M('sascoffe-6.mp4'), poster: M('sascoffe-6-poster.jpg'), label: 'إعلان ٦' },
      { src: M('sascoffe-7.mp4'), poster: M('sascoffe-7-poster.jpg'), label: 'إعلان ٧' },
      { src: M('sascoffe-8.mp4'), poster: M('sascoffe-8-poster.jpg'), label: 'إعلان ٨' }
    ],
    images: [['sascoffe-poster.jpg', 'بوستر الحملة'], ['sascoffe-mission.jpg', 'بوستر اطلب أونلاين'], ['sascoffe-kingo.jpg', 'بوستر كينجو كيوي مانجو'], ['sascoffe-frenchpress.jpg', 'بوستر القهوة الفرنساوي']]
  },
  {
    slug: 'satico',
    title: 'إعلانات Satico Fried Chicken',
    eyebrow: 'إعلانات — براند فراخ مقلية',
    blurb: 'حملة لبراند الفراخ المقلية Satico: أربعة بوسترات للفاميلي بوكس في مواقف مختلفة من لمّة العيلة لحد الجيم، وإعلان فيديو عائلي دافي.',
    facts: [['البراند', 'Satico Fried Chicken'], ['الشغل', '٤ بوسترات وإعلان فيديو'], ['مدة الفيديو', '٣٨ ثانية']],
    cover: M('satico-poster-familybox.jpg'),
    videos: [{ src: M('satico.mp4'), poster: M('satico-poster.jpg'), label: 'الإعلان' }],
    images: [['satico-poster-familybox.jpg', 'بوستر الفاميلي بوكس'], ['satico-poster-gym.jpg', 'بوستر الجيم'], ['satico-poster-familytable.jpg', 'بوستر سفرة العيلة'], ['satico-poster-kids.jpg', 'بوستر الأطفال']]
  },
  {
    slug: 'crepe',
    title: 'إعلان كريببو وتش',
    eyebrow: 'إعلان فيديو بأسلوب الألعاب',
    blurb: 'إعلان بروح ألعاب الفيديو الكلاسيكية: البطل بيتنقل جوه اللعبة مرحلة ورا مرحلة لحد ما يكسب كريب الفراولة والشوكولاتة.',
    facts: [['البراند', 'كريببو وتش — أصل الكريب'], ['النوع', 'إعلان فيديو'], ['المدة', '٤٠ ثانية']],
    cover: M('crepe-product.jpg'),
    videos: [{ src: M('crepe.mp4'), poster: M('crepe-poster.jpg'), label: 'الإعلان' }],
    images: [['crepe-tv.jpg', 'شاب قدام تلفزيون قديم'], ['crepe-game.jpg', 'جوه لعبة المنصات'], ['crepe-product.jpg', 'كريب الفراولة والشوكولاتة']]
  },
  {
    slug: 'hayati',
    title: 'حياتي ابتدت بلقاك',
    eyebrow: 'فيديو بصري — تصميم ثابت',
    blurb: 'فيديو بتصميم بصري ثابت من أوله لآخره: هلال مزخرف وعبارة حياتي ابتدت بلقاك بخط عربي على خلفية سماوية هادية.',
    facts: [['النوع', 'فيديو بخلفية فنية ثابتة'], ['المدة', 'حوالي ٣ دقايق']],
    cover: M('hayati-artwork.jpg'),
    videos: [{ src: M('hayati.mp4'), poster: M('hayati-poster.jpg'), label: 'الفيديو' }],
    images: [['hayati-artwork.jpg', 'تصميم الهلال المزخرف']]
  },
  {
    slug: 'sascoffe-ad',
    title: 'إعلان sascoffe — Play Mode On',
    eyebrow: 'إعلان فيديو — براند قهوة',
    blurb: 'إعلان جوه أسانسير في لوبي مبنى: روتين الصبح بيتقلب لما كوباية sascoffe تظهر، والفيلم بيقفل على شعار البراند Play Mode On.',
    facts: [['البراند', 'sascoffe'], ['النوع', 'إعلان فيديو'], ['المدة', '٢١ ثانية']],
    cover: M('sascoffe-ad-poster.jpg'),
    videos: [{ src: M('sascoffe-ad.mp4'), poster: M('sascoffe-ad-poster.jpg'), label: 'الإعلان' }],
    images: [['sascoffe-ad-poster.jpg', 'البطل بكوباية sascoffe'], ['sascoffe-ad-shot1.jpg', 'المجموعة مستنية الأسانسير'], ['sascoffe-ad-shot2.jpg', 'كوباية sascoffe في الإيد'], ['sascoffe-ad-shot3.jpg', 'لوجو sascoffe وشعار Play Mode On']]
  }
].map((w, i) => ({ ...w, n: i + 1, url: KY_SITE + '/projects/' + w.slug + '/' }));

/* حالات المواقع اللي بناها الاستوديو: بتتعرض كموبايل بيفتح الموقع نفسه.
   مش جزء من أعمال الفيديو، عشان كده ليها قسم لوحدها. */
const SITE_CASES = [
  {
    slug: 'sascoffe-site',
    title: 'موقع SASCOFFE',
    eyebrow: 'موقع طلب أونلاين لمقهى',
    blurb: 'موقع كامل لمقهى sascoffe: منيو بصور، سلة وطلب على واتساب، متجر بن بالكيلو، حجز مباريات وراديو — شغال لايف وبيستخدمه العملاء كل يوم.',
    url: 'https://islamyasser8798-cmyk.github.io/sascoffe/',
    shot: './assets/sascoffe-site-mobile.jpg',
    facts: [['النوع', 'موقع طلب أونلاين'], ['الشغل', 'تصميم وتطوير الاستوديو'], ['الحالة', 'شغال لايف']]
  }
];

/* الترتيب اللي طلبه: إعلانات البراندات الأول، وبعدها الأفلام القصيرة والسلاسل.
   التصنيف بيتحدد من نوع العمل نفسه، فلو اتضاف عمل جديد على الموقع بيتصنف لوحده. */
const KY_GROUP_LABEL = { ads: 'إعلانات براندات', films: 'أفلام قصيرة وسلاسل', sites: 'مواقع إلكترونية' };
function kyGroupOf(w) {
  if (w.group === 'ads' || w.group === 'films') return w.group;
  return /إعلان/.test(String(w.eyebrow || '')) ? 'ads' : 'films';
}

const SERVICES = [
  {
    id: 'video',
    title: 'تصوير فيديو',
    short: 'تصوير احترافي للإعلانات والأفلام',
    body: 'تنفيذ الفيديو من أول الفكرة: سكربت وستايل بورد، تصوير، وإخراج المشهد لحد النسخة النهائية الجاهزة للنشر. بنشتغل أفقي ١٦:٩ ورأسي ٩:١٦ للريلز.',
    points: ['فكرة وسكربت قبل التنفيذ', 'نسخة أفقية ونسخة رأسية', 'تسليم جاهز للنشر'],
    thumb: M('film-1-poster.jpg')
  },
  {
    id: 'photo',
    title: 'تصوير فوتوغرافي',
    short: 'بوسترات وصور منتجات',
    body: 'صور المنتج والبوسترات الإعلانية بإضاءة وستايل مظبوطين على هوية البراند، جاهزة للسوشيال والمطبوعات.',
    points: ['صور منتجات', 'بوسترات إعلانية', 'معالجة وتصحيح لون'],
    thumb: M('satico-poster-familybox.jpg')
  },
  {
    id: 'editing',
    title: 'مونتاج احترافي',
    short: 'مونتاج وتصحيح ألوان وصوت',
    body: 'تركيب المشاهد والإيقاع وتصحيح الألوان والصوت، مع مؤثرات بصرية عند الحاجة، وميكس نهائي بمستوى صوت ثابت على كل المنصات.',
    points: ['إيقاع ومونتاج', 'تصحيح ألوان وصوت', 'مؤثرات بصرية'],
    thumb: M('sascoffe-ad-shot3.jpg')
  },
  {
    id: 'design',
    title: 'تصميم جرافيك',
    short: 'هويات بصرية وبوسترات وسوشيال',
    body: 'هوية بصرية كاملة للبراند: لوجو، ألوان وخطوط، وتطبيقها على البوسترات وقوالب السوشيال ميديا.',
    points: ['هويات بصرية', 'بوسترات', 'قوالب سوشيال ميديا'],
    thumb: M('sascoffe-kingo.jpg')
  },
  {
    id: 'content',
    title: 'إدارة المحتوى',
    short: 'خطط نشر وكتابة وجدولة',
    body: 'خطة محتوى شهرية، كتابة الكابشنز، وتقويم نشر منظم على الصفحات، مع متابعة الأداء وتعديل الأسلوب على النتائج.',
    points: ['خطة شهرية', 'كتابة محتوى', 'تقويم وجدولة'],
    thumb: M('crepe-product.jpg')
  },
  {
    id: 'ads',
    title: 'حملات إعلانية وتسويقية',
    short: 'إعلانات ممولة واستهداف وتحليل',
    body: 'إدارة الحملات الممولة: استهداف الجمهور الصح، تقسيم الميزانية، ومتابعة النتائج بتقرير واضح يوضح أنهي إعلان شغال.',
    points: ['إعلانات ممولة', 'استهداف', 'تحليل نتائج'],
    thumb: M('sascoffe-poster.jpg')
  },
  {
    id: 'menu',
    title: 'إنشاء منيو إلكتروني',
    short: 'منيو رقمي بصور وأسعار وطلب على واتساب',
    body: 'منيو إلكتروني لمطعمك أو كافيهك: أقسام وأصناف بصور، أسعار بتتعدل في أي وقت، والطلب بيوصل على واتساب على طول. بيفتح من لينك أو QR على الترابيزة.',
    points: ['أقسام وأصناف بصور', 'تعديل الأسعار في أي وقت', 'لينك و QR للترابيزة'],
    thumb: './assets/svc-menu.jpg'
  },
  {
    id: 'website',
    title: 'إنشاء ويب سايت لمشروعك',
    short: 'موقع كامل بهوية مشروعك وأعماله',
    body: 'موقع تعريفي لمشروعك: هوية بصرية، صفحات الأعمال أو الخدمات، وزر تواصل على واتساب. بيشتغل على الموبايل، سريع، وبيفتح من لينك واحد تقدر تبعته لأي عميل.',
    points: ['هوية وصفحات جاهزة', 'يشتغل على الموبايل', 'لينك واحد للعميل'],
    thumb: './assets/svc-web.jpg'
  }
];

const KY_DATA = { works: WORKS, sites: SITE_CASES, services: SERVICES, whatsapp: KY_WHATSAPP, site: KY_SITE };

/* نقطة التبديل للباك-إند + قراءة الأعمال من الموقع الحالي نفسه */
async function kyLoadData() {
  if (KY_API_BASE) {
    try {
      const r = await fetch(KY_API_BASE + '/content', { headers: { accept: 'application/json' } });
      if (r.ok) {
        const d = await r.json();
        if (d && Array.isArray(d.works) && d.works.length) {
          return {
            works: d.works.map((w, i) => ({ ...w, n: i + 1, url: w.url || (KY_SITE + '/projects/' + w.slug + '/') })),
            sites: Array.isArray(d.sites) && d.sites.length ? d.sites : SITE_CASES,
            services: Array.isArray(d.services) && d.services.length ? d.services : SERVICES,
            whatsapp: KY_WHATSAPP,
            site: KY_SITE
          };
        }
      }
    } catch (e) { /* offline أو الباك-إند مش متاح — نكمل بالبيانات المحلية */ }
  }

  /* نفس أعمال الموقع: بنقراها من صفحة الموقع نفسها عشان مفيش نسخة تانية
     من المحتوى تتفرّع. لو القراءة فشلت (أوفلاين مثلاً) بنرجع للنسخة
     المحلية اللي فوق، وهي متطابقة مع الموقع وقت بناء التطبيق. */
  try {
    const r = await fetch('/', { cache: 'no-cache' });
    if (r.ok) {
      const html = await r.text();
      const parsed = kyParseWorks(html);
      if (parsed && parsed.length) return { ...KY_DATA, sites: SITE_CASES, works: kyNormalize(parsed) };
    }
  } catch (e) { /* أوفلاين أو الموقع مش متاح */ }

  return { ...KY_DATA, sites: SITE_CASES, works: kyNormalize(WORKS) };
}

function kyNormalize(list) {
  return list.map((w, i) => ({
    ...w,
    n: i + 1,
    slug: w.slug,
    cover: w.cover && w.cover.charAt(0) !== '/' && !/^https?:/.test(w.cover) ? '/' + w.cover : w.cover,
    videos: (w.videos || []).map((v) => ({
      ...v,
      src: v.src && v.src.charAt(0) !== '/' && !/^https?:/.test(v.src) ? '/' + v.src : v.src,
      poster: v.poster && v.poster.charAt(0) !== '/' && !/^https?:/.test(v.poster) ? '/' + v.poster : v.poster
    })),
    url: w.url || (KY_SITE + '/projects/' + w.slug + '/')
  }));
}

/* بيستخرج مصفوفة WORKS من صفحة الموقع بدون تكرار المحتوى */
function kyParseWorks(html) {
  const at = html.indexOf('const WORKS');
  if (at < 0) return null;
  const start = html.indexOf('[', at);
  if (start < 0) return null;
  let depth = 0, quote = null, end = -1;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === '\\') { i++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end < 0) return null;
  try {
    const arr = new Function('return ' + html.slice(start, end + 1))();
    return Array.isArray(arr) ? arr : null;
  } catch (e) { return null; }
}
