/* المحتوى الحيّ لموقع أكاديمية رماح
   يقرأ بيانات اللوحة من Firestore، يحفظ نسخة على الجهاز (عشان الأوفلاين)، ويطبّقها على الصفحة.
   لو مفيش نت أو مفيش بيانات، الصفحة تفضل زي ما هي بالمحتوى الأصلي. */
(() => {
  'use strict';
  const CACHE_KEY = 'ramah-live-v1';
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.5/';
  /* إعدادات مشروع Firebase (عامة، آمنة للنشر) */
  const cfg = {
    apiKey: "AIzaSyA2tp7I1bzuBpnPv0vsCQAWyPeZOBVbesw",
    authDomain: "rimah-academy.firebaseapp.com",
    projectId: "rimah-academy",
    storageBucket: "rimah-academy.firebasestorage.app",
    messagingSenderId: "962151615430",
    appId: "1:962151615430:web:d28a8dfba98743ee8440c7"
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s);

  function safeHtml(html) {
    return esc(html)
      .replace(/<\s*(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/<\s*(?!\/?\s*(br|em|strong|b|i|span)\b)[^>]*>/gi, '');
  }

  function setText(sel, val, root = document) {
    if (val == null || val === '') return;
    const el = $(sel, root);
    if (el) el.textContent = String(val);
  }

  function setHtml(sel, val, root = document) {
    if (val == null || val === '') return;
    const el = $(sel, root);
    if (el) el.innerHTML = safeHtml(val);
  }

  function setVideo(url) {
    if (!url) return;
    const video = $('#heroVideo');
    const fig = video && video.closest('figure');
    if (!video || !fig) return;
    const isYt = /(?:youtube\.com|youtu\.be)/i.test(url);
    if (isYt) {
      const id = (url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{6,})/) || [])[1];
      if (!id) return;
      let frame = fig.querySelector('.hero-yt');
      if (!frame) {
        frame = document.createElement('iframe');
        frame.className = 'hero-yt';
        frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('title', 'فيديو أكاديمية رماح');
        frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:inherit;z-index:2';
        fig.appendChild(frame);
      }
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&loop=1&playlist=' + id + '&playsinline=1&rel=0';
      video.style.visibility = 'hidden';
      const play = $('#heroPlay');
      if (play) play.hidden = true;
    } else {
      const old = fig.querySelector('.hero-yt');
      if (old) old.remove();
      video.style.visibility = '';
      if (video.getAttribute('src') !== url) {
        video.setAttribute('src', url);
        video.setAttribute('data-src', url);
        video.load();
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      }
    }
  }

  function applyBanner(b) {
    const host = $('#ramahBanner');
    if (!b || !b.on || !(b.text || '').trim()) { if (host) host.remove(); return; }
    let bar = host;
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ramahBanner';
      bar.style.cssText = 'position:relative;z-index:60;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 16px;background:linear-gradient(90deg,#DAA54B,#f0c877);color:#0A0A0B;font-family:inherit;font-size:15px;font-weight:700;text-align:center';
      const main = $('main') || document.body;
      main.insertBefore(bar, main.firstChild);
    }
    bar.innerHTML = '';
    const label = document.createElement('span');
    label.textContent = b.label ? b.label + ':' : '';
    label.style.cssText = 'opacity:.75;font-weight:600';
    const txt = document.createElement('span');
    txt.textContent = b.text;
    bar.appendChild(label);
    bar.appendChild(txt);
    if (b.link) {
      const a = document.createElement('a');
      a.href = b.link;
      a.textContent = 'اعرف أكثر ↗';
      a.style.cssText = 'color:#0A0A0B;text-decoration:underline;font-weight:800';
      bar.appendChild(a);
    }
  }

  function applyGallery(items) {
    if (!items || !items.length) return;
    const grid = $('.ramah-gallery');
    if (!grid) return;
    grid.innerHTML = '';
    items.forEach((it) => {
      if (!it || !it.src) return;
      const b = document.createElement('button');
      b.className = 'shot reveal';
      b.type = 'button';
      b.dataset.lightbox = it.src;
      b.dataset.caption = it.caption || '';
      const img = document.createElement('img');
      img.src = it.src;
      img.alt = it.caption || 'صورة من أكاديمية رماح';
      img.loading = 'lazy';
      b.appendChild(img);
      b.addEventListener('click', () => {
        const lb = $('#lightbox'), lbImg = $('#lightboxImg'), lbCap = $('#lightboxCap');
        if (!lb || !lbImg) return;
        lbImg.src = it.src;
        lbImg.alt = it.caption || '';
        if (lbCap) lbCap.textContent = it.caption || '';
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        const close = lb.querySelector('.modal-close');
        if (close) close.focus();
      });
      grid.appendChild(b);
    });
    grid.classList.add('is-live');
  }

  function applyPrograms(cards) {
    if (!Array.isArray(cards) || !cards.length) return;
    const nodes = $$('#programs .card');
    cards.forEach((c, i) => {
      const node = nodes[i];
      if (!node || !c) return;
      setText('h3', c.title, node);
      setText('p', c.text, node);
      const ul = $('ul', node);
      if (ul && Array.isArray(c.points) && c.points.length) {
        ul.innerHTML = '';
        c.points.filter(Boolean).forEach((p) => {
          const li = document.createElement('li');
          li.textContent = p;
          ul.appendChild(li);
        });
      }
    });
  }

  function apply(data) {
    if (!data) return;
    const s = data.site || {};
    if (s.hero) {
      setHtml('.hero-copy h1', s.hero.title);
      setText('.hero-line', s.hero.line);
      setText('.hero-description', s.hero.desc);
      setText('.hero-footnote', s.hero.footnote);
    }
    if (s.about) {
      setText('#about h2', s.about.title);
      setText('#about .lead', s.about.lead);
      setText('#about .col-text p:not(.lead):not(.chapter):not(.sign)', s.about.text);
      setText('#about figcaption', s.about.caption);
    }
    if (s.programs) {
      setText('#programs .section-sub', s.programs.sub);
      applyPrograms(s.programs.cards);
    }
    if (s.film) {
      setText('#film h2', s.film.title);
      setText('#film .section-sub', s.film.sub);
    }
    if (s.booking) {
      setText('#booking .lead', s.booking.lead);
      const cards = $$('#booking .col-side .contact-card');
      const phoneCard = cards[0], addrCard = cards[1], hoursCard = cards[2];
      if (s.booking.phone && phoneCard) {
        const el = $('.cc-value', phoneCard);
        if (el) {
          el.textContent = s.booking.phone;
          if (el.tagName === 'A') el.href = 'tel:' + String(s.booking.phone).replace(/[^\d+]/g, '');
        }
        const digits = String(s.booking.phone).replace(/[^\d]/g, '');
        const intl = digits.startsWith('20') ? digits : digits.startsWith('0') ? '20' + digits.slice(1) : '20' + digits;
        window.RAMAH_PHONE = intl;
        try { if (typeof ACADEMY === 'object' && ACADEMY) { ACADEMY.phone = '+' + intl; ACADEMY.phoneLabel = s.booking.phone; ACADEMY.whatsapp = '+' + intl; } } catch (e) {}
      }
      if (s.booking.address && addrCard) {
        const el = $('.cc-value', addrCard);
        if (el) el.textContent = s.booking.address;
        const map = $('.cc-map', addrCard);
        if (map) map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.booking.address);
      }
      if (hoursCard) {
        const hv = $('.cc-value', hoursCard);
        if (hv && s.booking.hours) hv.textContent = s.booking.hours;
        const note = $('.cc-note', hoursCard);
        if (note && s.booking.hoursNote) note.textContent = s.booking.hoursNote;
      }
    }
    if (s.video && s.video.url) setVideo(s.video.url);
    if (s.banner) applyBanner(s.banner);
    if (Array.isArray(data.gallery) && data.gallery.length) applyGallery(data.gallery);

    if (Array.isArray(data.products)) {
      window.RAMAH_PRODUCTS = data.products;
      window.dispatchEvent(new CustomEvent('ramah:products', { detail: data.products }));
    }
    document.documentElement.setAttribute('data-live', '1');
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.d ? parsed.d : null;
    } catch (e) { return null; }
  }

  function writeCache(d) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
  }

  const cached = readCache();
  if (cached) apply(cached);

  if (!cfg || !cfg.apiKey || cfg.apiKey === 'PENDING') return;
  if (!navigator.onLine) return;

  (async () => {
    const [{ initializeApp }, fs] = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-firestore.js')
    ]);
    const app = initializeApp(cfg);
    const db = fs.getFirestore(app);
    const tasks = [
      fs.getDoc(fs.doc(db, 'site', 'main')).then((snap) => (snap.exists() ? snap.data() : null)).catch(() => null),
      fs.getDocs(fs.query(fs.collection(db, 'products'), fs.orderBy('order'))).then((snap) => snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))).catch(() => []),
      fs.getDocs(fs.query(fs.collection(db, 'gallery'), fs.orderBy('order'))).then((snap) => snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))).catch(() => [])
    ];
    const [site, products, gallery] = await Promise.all(tasks);
    const data = { site, products, gallery };
    if (site || products.length || gallery.length) {
      writeCache(data);
      apply(data);
    }
  })().catch(() => {});
})();
