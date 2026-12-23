/* ============================================================
   KY APP — logic (vanilla, no build step)
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* نص عربي فيه كلمات لاتينية: بنعزل اللاتيني عشان علامات الترقيم
   واللف ما يلخبطش اتجاه السطر */
const rtl = (s) => {
  const str = String(s == null ? '' : s);
  const re = /[A-Za-z][A-Za-z0-9&'’.\-]*(?:\s+[A-Za-z0-9][A-Za-z0-9&'’.\-]*)*/g;
  let out = '', last = 0, m;
  while ((m = re.exec(str))) {
    out += esc(str.slice(last, m.index)) + '<bdi>' + esc(m[0]) + '</bdi>';
    last = m.index + m[0].length;
  }
  return out + esc(str.slice(last));
};

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

const S = {
  data: null,
  user: LS.get('ky.user', null),
  guest: LS.get('ky.guest', false),
  favs: new Set(LS.get('ky.favs', [])),
  deferred: null,
  route: '#/home',
  activeService: null,
  workFilter: 'all'
};

/* ---------------- boot ---------------- */
document.addEventListener('DOMContentLoaded', init);

async function init() {
  /* الواجهة الأول: الأزرار تشتغل فورًا حتى لو النت بطيء */
  wireAuth();
  wireShell();
  wireSheet();
  if (S.user || S.guest) enterApp();
  else showAuth();

  S.data = await kyLoadData();
  buildChips();

  const start = location.hash && location.hash !== '#/' ? location.hash : '#/home';
  location.hash = start;
  render();

  window.addEventListener('hashchange', () => { S.route = location.hash; render(); window.scrollTo({ top: 0, behavior: 'instant' }); });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
    });
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    S.deferred = e;
    const bar = $('#installBar');
    if (bar) bar.classList.add('show');
  });
  window.addEventListener('online', () => $('#offlineNote')?.classList.remove('show'));
  window.addEventListener('offline', () => $('#offlineNote')?.classList.add('show'));

  /* روابط مباشرة: ?auth=signup لشاشة الحساب، ?request=1 لطلب خدمة */
  const qs = new URLSearchParams(location.search);
  if (qs.get('auth') === 'signup') { showAuth(); const b = $('[data-auth="signup"]'); if (b) b.click(); }
  if (qs.has('request')) setTimeout(() => openSheet(qs.get('service')), 60);
}

/* ---------------- auth ---------------- */
let authMode = 'signup';

function showAuth() {
  $('#auth').style.display = '';
  $('#shell').hidden = true;
  const v = $('#authVideo');
  if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
}

function enterApp() {
  $('#auth').style.display = 'none';
  $('#shell').hidden = false;
  const v = $('#authVideo');
  if (v) { try { v.pause(); } catch (e) {} }
}

function wireAuth() {
  $$('[data-auth]').forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.auth;
    if (mode === 'guest') { S.guest = true; LS.set('ky.guest', true); enterApp(); location.hash = '#/home'; render(); return; }
    authMode = mode;
    const f = $('#authForm');
    $('#auth').classList.add('form-open');
    $('#authTitle').textContent = mode === 'signup' ? 'إنشاء حساب' : 'تسجيل الدخول';
    $('#authSub').textContent = mode === 'signup'
      ? 'اكتب اسمك ورقمك، والطلب هيوصلنا على واتساب.'
      : 'اكتب رقم الموبايل اللي عملت بيه حساب على الجهاز ده.';
    $('#nameField').style.display = mode === 'signup' ? '' : 'none';
    $('#authSubmit').textContent = mode === 'signup' ? 'إنشاء الحساب' : 'تسجيل الدخول';
    $('#authErr').textContent = '';
    setTimeout(() => (mode === 'signup' ? $('#fName') : $('#fPhone')).focus(), 120);
  }));

  $('#authBack').addEventListener('click', () => {
    $('#auth').classList.remove('form-open');
    $('#authErr').textContent = '';
  });

  $('#authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName').value.trim();
    const phone = normPhone($('#fPhone').value);
    const err = $('#authErr');
    err.textContent = '';

    if (authMode === 'signup' && name.length < 2) { err.textContent = 'اكتب اسمك.'; return; }
    if (!phone) { err.textContent = 'اكتب رقم موبايل صح (١١ رقم يبدأ بـ ٠١).'; return; }

    if (authMode === 'signup') {
      S.user = { name, phone };
      LS.set('ky.user', S.user);
      S.guest = false; LS.del('ky.guest');
      enterApp(); location.hash = '#/home'; render();
      toast('أهلاً ' + name.split(' ')[0] + ' 👋');
    } else {
      const saved = LS.get('ky.user', null);
      if (saved && normPhone(saved.phone) === phone) {
        S.user = saved; S.guest = false; LS.del('ky.guest');
        enterApp(); location.hash = '#/home'; render();
        toast('أهلاً بيك تاني ' + (saved.name || '').split(' ')[0]);
      } else {
        err.textContent = 'مفيش حساب محفوظ بالرقم ده على الجهاز. اعمل حساب جديد.';
      }
    }
  });
}

function normPhone(v) {
  let d = String(v || '').replace(/[^\d]/g, '');
  if (d.startsWith('0020')) d = d.slice(4);
  else if (d.startsWith('20')) d = d.slice(2);
  if (d.length === 10 && d.startsWith('1')) d = '0' + d;
  return /^01\d{9}$/.test(d) ? d : '';
}

/* ---------------- shell ---------------- */
function wireShell() {
  $('#menuBtn').addEventListener('click', openDrawer);
  $('#drawerMask').addEventListener('click', closeDrawer);
  $$('[data-close-drawer]').forEach((a) => a.addEventListener('click', closeDrawer));
  $('#bellBtn').addEventListener('click', () => toast('مفيش تنبيهات جديدة دلوقتي'));
  $$('#nav button').forEach((b) => b.addEventListener('click', () => {
    if (b.hasAttribute('data-request')) return; // بيفتح شيت الطلب من الهاندلر العام
    location.hash = b.dataset.nav;
  }));
  document.addEventListener('click', (e) => {
    const req = e.target.closest('[data-request]');
    if (req) { e.preventDefault(); openSheet(req.dataset.service || null); }
  });
}

function openDrawer() { $('#drawer').classList.add('open'); $('#drawerMask').classList.add('open'); }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#drawerMask').classList.remove('open'); }

/* ---------------- request sheet ---------------- */
function buildChips() {
  const sel = $('#reqService');
  if (!sel) return;
  sel.innerHTML = S.data.services.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('');
  sel.addEventListener('change', () => { S.activeService = sel.value; });
}

function wireSheet() {
  $('#sheetMask').addEventListener('click', closeSheet);
  $('#reqSend').addEventListener('click', sendRequest);
}

function openSheet(serviceId) {
  closeDrawer();
  if (!S.data) { toast('لحظة، بنحمّل الخدمات…'); return; }
  const id = serviceId || S.activeService || S.data.services[0].id;
  S.activeService = id;
  const sel = $('#reqService');
  if (sel) sel.value = id;
  $('#sheet').classList.add('open');
  $('#sheetMask').classList.add('open');
}

function closeSheet() { $('#sheet').classList.remove('open'); $('#sheetMask').classList.remove('open'); }

function sendRequest() {
  const svc = S.data.services.find((s) => s.id === S.activeService) || S.data.services[0];
  const brief = $('#reqBrief').value.trim();
  const budget = $('#reqBudget') ? $('#reqBudget').value.trim() : '';
  const dl = $('#reqDeadline') ? $('#reqDeadline').value : '';
  let deadline = '';
  if (dl) {
    const parts = dl.split('-');
    deadline = parts[2] + '/' + parts[1] + '/' + parts[0];
  }
  const name = S.user && S.user.name ? S.user.name : '';

  const lines = [
    'أهلاً، عايز أطلب عرض سعر من التطبيق:',
    '• الخدمة: ' + svc.title,
    brief ? '• تفاصيل المشروع: ' + brief : '',
    budget ? '• الميزانية التقديرية: ' + budget : '',
    deadline ? '• موعد التسليم: ' + deadline : '',
    name ? '• الاسم: ' + name : ''
  ].filter(Boolean);
  const url = 'https://wa.me/' + S.data.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener');
  closeSheet();
  toast('فتحنا واتساب بالطلب — ابعته وهنرد عليك');
}

/* ---------------- router ---------------- */
function render() {
  if (!S.data) return; /* البيانات لسه بتحمّل */
  const hash = location.hash || '#/home';
  S.route = hash;
  const parts = hash.replace(/^#\//, '').split('/');
  const page = parts[0] || 'home';
  const view = $('#view');

  $$('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.key === page || (page === 'work' && b.dataset.key === 'works')));

  if (page === 'work' && parts[1]) view.innerHTML = workDetail(parts[1]);
  else if (page === 'services') view.innerHTML = servicesPage();
  else if (page === 'works') view.innerHTML = worksPage();
  else if (page === 'favorites') view.innerHTML = favoritesPage();
  else if (page === 'account') view.innerHTML = accountPage();
  else view.innerHTML = homePage();

  afterRender(page);
}

function afterRender(page) {
  $$('[data-go]').forEach((el) => el.addEventListener('click', () => { location.hash = el.dataset.go; }));
  $$('[data-fav]').forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); toggleFav(el.dataset.fav); }));
  $$('.filters .chip').forEach((c) => c.addEventListener('click', () => { S.workFilter = c.dataset.filter; render(); }));
  const heroVid = $('#heroVideo');
  if (heroVid) { heroVid.muted = true; const p = heroVid.play(); if (p && p.catch) p.catch(() => {}); }
  if (page === 'work') wirePlayer();
}

function toggleFav(slug) {
  if (S.favs.has(slug)) S.favs.delete(slug); else S.favs.add(slug);
  LS.set('ky.favs', Array.from(S.favs));
  toast(S.favs.has(slug) ? 'ضفناه للمفضلة' : 'شلناه من المفضلة');
  render();
}

/* ---------------- views ---------------- */
const icon = {
  video: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="13" height="12" rx="2.5"/><path d="M15 11l6-3.5v9L15 13z"/></svg>',
  photo: '<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.2h6.8L17 8h3a1.6 1.6 0 0 1 1.6 1.6v8.8A1.6 1.6 0 0 1 20 20H4a1.6 1.6 0 0 1-1.6-1.6V9.6A1.6 1.6 0 0 1 4 8z"/><circle cx="12" cy="13.6" r="3.4"/></svg>',
  editing: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M2.5 9h4.5M2.5 15h4.5M17 9h4.5M17 15h4.5"/></svg>',
  design: '<svg viewBox="0 0 24 24"><path d="M4 20l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
  content: '<svg viewBox="0 0 24 24"><path d="M12 3 3 7.5 12 12l9-4.5z"/><path d="M3 12.5 12 17l9-4.5"/><path d="M3 17.5 12 22l9-4.5"/></svg>',
  ads: '<svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-3-2-2 2-2-2-2 2-2-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/></svg>',
  website: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 9h19"/><circle cx="6" cy="6.5" r=".6"/><circle cx="8.6" cy="6.5" r=".6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>'
};
const svcIcon = (id) => icon[id] || icon.video;

function homePage() {
  const works = orderedWorks();
  const strip = works.slice(0, 6).map((w) => `
    <div class="mini" data-go="#/work/${esc(w.slug)}">
      <img src="${esc(w.cover)}" alt="${esc(w.title)}" loading="lazy">
      ${w.videos.length ? `<span class="badge">${icon.play}<span>فيديو</span></span>` : ''}
    </div>`).join('');

  /* أربع خدمات بأيقونات زي الريفيرنس */
  const quickLabel = { video: 'تصوير احترافي', editing: 'مونتاج', design: 'تصميم جرافيك', ads: 'حملات إعلانية' };
  const quick = ['video', 'editing', 'design', 'ads'].map((id) => {
    const svc = S.data.services.find((x) => x.id === id);
    if (!svc) return '';
    return `<button class="svc-tile" data-request data-service="${esc(svc.id)}">
      ${svcIcon(svc.id)}<span>${esc(quickLabel[id] || svc.title)}</span>
    </button>`;
  }).join('');

  /* كارت موقع SASCOFFE على الرئيسية كمان (نفس كارت صفحة الأعمال) */
  const homeSites = ((S.data && S.data.sites) || []).map(siteCase).join('');

  const hero = works.find((w) => w.slug === 'xotic-xmas') || works[0];

  return `
    <div class="hero">
      <video id="heroVideo" src="/hero-loop.mp4" poster="/film-1-poster.jpg" muted loop playsinline preload="metadata"></video>
      <div class="shade"></div>
      <div class="lockup">
        <img src="assets/logo-gold.png" alt="Islam Yasser Creative Films">
        <div class="name">Islam Yasser<span>Creative Films</span></div>
      </div>
      <button class="play-fab" data-go="#/work/${esc(hero.slug)}" aria-label="شوف آخر أعمالنا">${icon.play}</button>
      <div class="hero-bottom">
        <div class="copy">
          <h2>حوّل فكرتك إلى<br><em>محتوى إبداعي</em></h2>
          <div class="tags">تصوير <i>·</i> مونتاج <i>·</i> تصميم <i>·</i> إعلانات</div>
        </div>
        <div class="hero-cta">
          <button class="cta" data-request>
            <svg viewBox="0 0 24 24"><path d="M4 11.5 20 4l-3.5 16-5-5.5z"/><path d="M11.5 14.5 20 4"/></svg>
            ابدأ مشروعك الآن
          </button>
        </div>
      </div>
    </div>

    <div class="svc-grid">${quick}</div>

    <div class="install-bar" id="installBar">
      <p>ثبّت التطبيق على شاشتك الرئيسية وافتحه في أي وقت.</p>
      <button type="button" id="installBtn">تثبيت</button>
    </div>

    <div class="section-head">
      <h2>${icon.spark} أحدث أعمالنا</h2>
      <button class="more" data-go="#/works">كل الأعمال</button>
    </div>
    <div class="strip">${strip}</div>

    ${homeSites ? `<div class="section-head"><h2>${icon.spark} ${esc(KY_GROUP_LABEL.sites)}</h2></div>${homeSites}` : ''}
  `;
}

function servicesPage() {
  const rows = S.data.services.map((s) => `
    <div class="svc-row" data-request data-service="${esc(s.id)}">
      <img src="${esc(s.thumb)}" alt="" loading="lazy">
      <div class="txt">
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.short)}</p>
      </div>
      <svg class="chev" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>
    </div>`).join('');
  return `
    <h1 class="page-title">خدماتنا</h1>
    <p class="page-sub">من إعلان واحد لحملة كاملة — اختار الخدمة وابعتلنا تفاصيل مشروعك.</p>
    ${rows}
    <button class="cta" data-request>
      <svg viewBox="0 0 24 24"><path d="M4 11.5 20 4l-3.5 16-5-5.5z"/><path d="M11.5 14.5 20 4"/></svg>
      اطلب خدمتك الآن
    </button>`;
}

function workCard(w) {
  return `
    <article class="work-card" data-go="#/work/${esc(w.slug)}">
      <div class="cover">
        <img src="${esc(w.cover)}" alt="${esc(w.title)}" loading="lazy">
        ${w.videos.length ? `<span class="play">${icon.play}</span>` : ''}
        <button class="fav ${S.favs.has(w.slug) ? 'on' : ''}" data-fav="${esc(w.slug)}" aria-label="المفضلة">${icon.heart}</button>
      </div>
      <div class="meta">
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.eyebrow)}</p>
      </div>
    </article>`;
}

/* ترتيب الأعمال: أحدث إعلان عميل الأول، وبعده فيلم الشركة، وبعدهم إعلانات البراندات، وبعدها الأفلام القصيرة */
function orderedWorks() {
  const PIN = ['xotic-xmas', 'iy-film'];
  const pinned = PIN.map((s) => S.data.works.find((w) => w.slug === s)).filter(Boolean);
  const rest = S.data.works.filter((w) => PIN.indexOf(w.slug) < 0);
  const ads = rest.filter((w) => kyGroupOf(w) === 'ads');
  const films = rest.filter((w) => kyGroupOf(w) !== 'ads');
  return pinned.concat(ads, films);
}

/* حالة موقع: موبايل بيفتح الموقع نفسه + زر طلب موقع جنبه */
function siteCaseBlock() {
  const list = (S.data && S.data.sites) || [];
  if (!list.length) return '';
  return `
    <div class="section-head"><h2>${icon.spark} ${esc(KY_GROUP_LABEL.sites)} <span class="count">${list.length}</span></h2></div>
    ${list.map(siteCase).join('')}`;
}

function siteCase(s) {
  return `
    <div class="site-case">
      <a class="phone" href="${esc(s.url)}" target="_blank" rel="noreferrer" aria-label="${esc(s.title)} — افتح الموقع">
        <span class="phone-bar"></span>
        <img src="${esc(s.shot)}" alt="${esc(s.title)} على الموبايل" loading="lazy">
      </a>
      <div class="site-case-body">
        <h3>${esc(s.title)}</h3>
        <p>${rtl(s.blurb)}</p>
        <a class="site-open" href="${esc(s.url)}" target="_blank" rel="noreferrer">افتح الموقع</a>
        <button class="cta site-cta" data-request data-service="website">
          <svg viewBox="0 0 24 24"><path d="M4 11.5 20 4l-3.5 16-5-5.5z"/><path d="M11.5 14.5 20 4"/></svg>
          اطلب موقعك الآن
        </button>
      </div>
    </div>`;
}

function worksPage() {
  const ads = S.data.works.filter((w) => kyGroupOf(w) === 'ads');
  const films = S.data.works.filter((w) => kyGroupOf(w) !== 'ads');
  const f = S.workFilter || 'all';
  const chips = [['all', 'جميع الأعمال'], ['ads', 'إعلانات'], ['films', 'أفلام قصيرة']]
    .map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-filter="${k}">${t}</button>`).join('');
  const block = (title, list) => list.length ? `
    <div class="section-head"><h2>${icon.spark} ${esc(title)} <span class="count">${list.length}</span></h2></div>
    <div class="works-grid">${list.map(workCard).join('')}</div>` : '';
  const one = (list) => `<div class="works-grid">${list.map(workCard).join('')}</div>`;

  const body = f === 'ads' ? one(ads)
    : f === 'films' ? one(films)
    : `${block(KY_GROUP_LABEL.ads, ads)}${siteCaseBlock()}${block(KY_GROUP_LABEL.films, films)}`;

  return `
    <h1 class="page-title">أعمالنا</h1>
    <p class="page-sub">إعلانات براندات وأفلام قصيرة ومواقع إلكترونية — ${S.data.works.length} أعمال منشورة على الموقع.</p>
    <div class="offline-note" id="offlineNote">مفيش نت دلوقتي — الفيديوهات هتشتغل أول ما النت يرجع.</div>
    <div class="filters">${chips}</div>
    ${body}`;
}

function favoritesPage() {
  const favs = S.data.works.filter((w) => S.favs.has(w.slug));
  if (!favs.length) {
    return `
      <h1 class="page-title">المفضلة</h1>
      <div class="empty">
        ${icon.heart}
        <h3>مفيش حاجة في المفضلة</h3>
        <p>دوس على القلب في أي عمل عشان تلاقيه هنا بسرعة.</p>
        <button class="btn-line" data-go="#/works" style="max-width:220px;margin:0 auto">اتفرج على الأعمال</button>
      </div>`;
  }
  return `
    <h1 class="page-title">المفضلة</h1>
    <p class="page-sub">${favs.length} أعمال محفوظة على الجهاز.</p>
    <div class="works-grid">${favs.map(workCard).join('')}</div>`;
}

function accountPage() {
  const u = S.user;
  const initial = u && u.name ? u.name.trim().charAt(0) : 'ز';
  return `
    <h1 class="page-title">حسابي</h1>
    <div class="acct-head">
      <div class="avatar">${esc(initial)}</div>
      <div>
        <h2>${u ? esc(u.name || 'حسابي') : 'زائر'}</h2>
        <p>${u ? esc(u.phone) : 'مفيش حساب — تقدر تعمل حساب في أي وقت'}</p>
      </div>
    </div>

    <div class="acct-list">
      <button class="acct-item" data-request>
        <svg viewBox="0 0 24 24"><path d="M4 11.5 20 4l-3.5 16-5-5.5z"/><path d="M11.5 14.5 20 4"/></svg>
        اطلب خدمة
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>
      </button>
      <a class="acct-item" href="/" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/></svg>
        الموقع الكامل
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
      <a class="acct-item" href="https://wa.me/${esc(S.data.whatsapp)}" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.2-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>
        تواصل على واتساب
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>
      </a>
      <button class="acct-item" id="installBtn2">
        <svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>
        ثبّت التطبيق على الشاشة
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>
      </button>
      ${u ? `<button class="acct-item danger" id="signOut">
        <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>
        تسجيل الخروج
      </button>` : ''}
    </div>
    <p class="acct-note">النسخة الأولى: الحساب محفوظ على الجهاز، وبياناتك بتتستخدم في طلب الخدمة بس.</p>`;
}

function workDetail(slug) {
  const w = S.data.works.find((x) => x.slug === slug);
  if (!w) return `<div class="empty"><h3>العمل مش موجود</h3><p>ارجع للأعمال واختار عمل تاني.</p><button class="btn-line" data-go="#/works" style="max-width:200px;margin:0 auto">الأعمال</button></div>`;

  const vids = w.videos.length
    ? `<div class="player">
         <video id="player" controls playsinline preload="none" poster="${esc(w.videos[0].poster)}" src="${esc(w.videos[0].src)}"></video>
         <button class="bigplay" id="bigPlay" aria-label="شغل الفيديو">${icon.play}</button>
         ${w.videos.length > 1 ? `<div class="vchips">${w.videos.map((v, i) => `<button class="vchip ${i === 0 ? 'on' : ''}" data-v="${i}">${esc(v.label)}</button>`).join('')}</div>` : ''}
       </div>`
    : `<div class="player"><img src="${esc(w.cover)}" alt="${esc(w.title)}" style="width:100%;aspect-ratio:16/9;object-fit:cover"></div>`;

  const facts = w.facts.map(([k, v]) => `<div class="fact"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('');
  const stills = w.images.slice(0, 6).map(([f, cap]) => `<figure><img src="/${esc(f)}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`).join('');

  return `
    <div class="detail-top">
      <button data-go="#/works"><svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg> الأعمال</button>
    </div>
    ${vids}
    <div class="detail">
      <h1>${esc(w.title)}</h1>
      <div class="eyebrow">${esc(w.eyebrow)}</div>
      <p class="blurb">${rtl(w.blurb)}</p>
      <div class="facts">${facts}</div>
      <div class="stills">${stills}</div>
      <button class="cta" data-request>
        <svg viewBox="0 0 24 24"><path d="M4 11.5 20 4l-3.5 16-5-5.5z"/><path d="M11.5 14.5 20 4"/></svg>
        عايز إعلان زي ده
      </button>
      <a class="btn-line" style="margin-top:10px" href="${esc(w.url)}" target="_blank" rel="noreferrer">صفحة المشروع على الموقع</a>
    </div>`;
}

function wirePlayer() {
  const player = $('#player');
  if (!player) return;
  const big = $('#bigPlay');
  const startPlay = () => { player.play().catch(() => {}); };
  if (big) big.addEventListener('click', () => { big.classList.add('hide'); startPlay(); });
  player.addEventListener('play', () => big && big.classList.add('hide'));
  player.addEventListener('pause', () => { if (player.currentTime === 0) big && big.classList.remove('hide'); });

  $$('.vchip').forEach((c) => c.addEventListener('click', () => {
    const w = S.data.works.find((x) => x.slug === S.route.split('/')[2]);
    if (!w) return;
    const v = w.videos[Number(c.dataset.v)];
    if (!v) return;
    $$('.vchip').forEach((x) => x.classList.toggle('on', x === c));
    player.src = v.src;
    player.poster = v.poster;
    startPlay();
  }));
}

/* ---------------- misc ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('#installBtn, #installBtn2, #signOut');
  if (!t) return;
  if (t.id === 'installBtn' || t.id === 'installBtn2') {
    if (S.deferred) { S.deferred.prompt(); S.deferred.userChoice.finally(() => { S.deferred = null; }); }
    else toast('من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»');
  }
  if (t.id === 'signOut') {
    LS.del('ky.user'); LS.del('ky.guest');
    S.user = null; S.guest = false;
    location.hash = '#/home';
    showAuth();
    toast('خرجت من الحساب');
  }
});
