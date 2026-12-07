/* بيانات الفريقين — مكان واحد يتعدل منه كل حاجة */

export const FILM_ROLES = [
  { id: 'coordinator', ar: 'المنسّق', en: 'Coordinator' },
  { id: 'writer', ar: 'كاتب المحتوى', en: 'Content Writer' },
  { id: 'prompt', ar: 'مدير البرومبتات', en: 'Prompt Manager' },
  { id: 'artist', ar: 'مصمم الصور المرجعية', en: 'Reference Artist' },
];

export const YT_ROLES = [
  { id: 'showrunner', ar: 'المحرر الأول', en: 'Showrunner' },
  { id: 'researcher', ar: 'الباحث ومدقق الحقائق', en: 'Researcher & Fact-checker' },
  { id: 'writer', ar: 'الكاتب', en: 'Writer' },
  { id: 'packaging', ar: 'خبير التغليف', en: 'Packaging Expert' },
  { id: 'prompt', ar: 'مدير البرومبتات', en: 'Prompt Manager' },
  { id: 'artist', ar: 'مصمم الصور المرجعية', en: 'Reference Artist' },
  { id: 'audio', ar: 'مخرج الصوت والمونتاج', en: 'Audio & Edit Director' },
];

export const SPECIALTIES = [
  {
    id: 'sports', ar: 'رياضة', en: 'SPORTS', accent: 0x4ad98a, lang: 'عربي',
    status: 'working',
    focus: 'ماتش الأسبوع — تحليل 3 لقطات',
    progress: 72,
  },
  {
    id: 'culture', ar: 'ثقافة', en: 'CULTURE', accent: 0xd9b26a, lang: 'عربي',
    status: 'working',
    focus: 'حلقة عن المكتبات القديمة',
    progress: 41,
  },
  {
    id: 'animals', ar: 'حيوانات', en: 'ANIMALS', accent: 0x53c7c0, lang: 'عربي',
    status: 'waiting',
    focus: 'لقطات الحياة البرية — مستني موافقتك',
    progress: 58,
  },
  {
    id: 'egypt', ar: 'مصر بالإنجليزي', en: 'EGYPT IN ENGLISH', accent: 0x6ea8d8, lang: 'English',
    status: 'working',
    focus: 'Cairo rooftops — 6 min doc',
    progress: 33,
  },
  {
    id: 'variety', ar: 'منوعات', en: 'VARIETY', accent: 0xc98fd8, lang: 'عربي',
    status: 'idle',
    focus: 'بانتظار موضوع الأسبوع',
    progress: 0,
  },
  {
    id: 'history', ar: 'تاريخ', en: 'HISTORY', accent: 0xc98f5a, lang: 'عربي',
    status: 'working',
    focus: 'حلقة عن القاهرة الفاطمية',
    progress: 64,
  },
  {
    id: 'tech', ar: 'تكنولوجيا', en: 'TECH', accent: 0x5ad2e0, lang: 'عربي',
    status: 'waiting',
    focus: 'مراجعة أجهزة — بوابة 2',
    progress: 47,
  },
];

export const GATES = ['الفكرة والزاوية', 'السكريبت', 'الباكدج الكامل'];

export const YT_ROLE_TASKS = {
  showrunner: 'بيراجع زوايا الحلقة ويستعد لبوابة الموافقة',
  researcher: 'بيدقق أرقام الحلقة وبيعلّم المصادر',
  writer: 'بيكتب الهوك وأول مشهدين',
  packaging: 'بيجرّب 3 عناوين وثامبنيل',
  prompt: 'بيطلّع برومبت لكل مشهد 10 ثواني',
  artist: 'بيجهّز صورة مرجعية لكل مشهد',
  audio: 'بيظبط الفويس أوفر والإيقاع',
};

export const TIKTOK_ROLES = [
  { id: 'showrunner', ar: 'المحرر الأول', en: 'Showrunner' },
  { id: 'trends', ar: 'باحث الترندات والحقائق', en: 'Trends & Facts' },
  { id: 'writer', ar: 'كاتب الهوك والسكريبت', en: 'Hook & Script Writer' },
  { id: 'packaging', ar: 'خبير التغليف', en: 'Packaging Expert' },
  { id: 'prompt', ar: 'مدير البرومبتات', en: 'Prompt Manager' },
  { id: 'artist', ar: 'مصمم الصور المرجعية', en: 'Reference Artist' },
  { id: 'audio', ar: 'مخرج الصوت والمونتاج', en: 'Audio & Edit Director' },
];

export const TIKTOK_GATES = ['الفكرة والهوك', 'السكريبت والمونتاج', 'الباكدج الكامل'];

export const TIKTOK_TASKS = {
  showrunner: 'بيختار الزاوية وبيمسك بوابات الموافقة',
  trends: 'بيرصد الترندات ويقيّم ملاءمتها للقناة',
  writer: 'بيكتب هوك أول ثانية وسكريبت مضغوط',
  packaging: 'بيجرّب كابشن وهاشتاجات ونص غلاف',
  prompt: 'برومبت لكل مشهد 5-10 ثواني + ورقة الثبات',
  artist: 'صورة 9:16 لكل مشهد مع المساحة الآمنة',
  audio: 'فويس أوفر وموسيقى مرخّصة وتقطيع',
};
