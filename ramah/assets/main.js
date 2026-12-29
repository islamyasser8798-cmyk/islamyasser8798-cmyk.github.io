/* ============================================================
   أكاديمية رماح للفروسية — main.js
   ============================================================ */

/* بيانات التواصل الرسمية للأكاديمية. */
const ACADEMY = {
  phone: "+201558401661",       // رقم الحجز
  phoneLabel: "01558401661",  // نفس الرقم بصيغة العرض
  address: "شارع أبو الهول، نزل المنصورية السياحي، نادي ساندس، رماح",
  whatsapp: "+201558401661"
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- header ---------- */
const head = $("#siteHead");
const onScroll = () => head.classList.toggle("is-scrolled", window.scrollY > 24);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- mobile menu ---------- */
const nav = $("#nav");
const burger = $("#burger");
burger?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav?.classList.contains("is-open")) {
    nav.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    burger?.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!nav?.classList.contains("is-open")) return;
  if (nav.contains(e.target) || burger?.contains(e.target)) return;
  nav.classList.remove("is-open");
  burger?.setAttribute("aria-expanded", "false");
});
$$("#nav a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("is-open");
  burger.setAttribute("aria-expanded", "false");
}));

/* ---------- reveal ---------- */
const revealEls = $$(".reveal");
revealEls.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`; });

function revealNow(el) { el.classList.add("in"); }

/* 1) كل اللي ظاهر في الشاشة الأولى يظهر فورًا */
function revealInView() {
  const vh = window.innerHeight || 800;
  revealEls.forEach(el => {
    if (el.classList.contains("in")) return;
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.92 && r.bottom > 0) revealNow(el);
  });
}

/* 2) الباقي مع السكرول */
let io = null;
if ("IntersectionObserver" in window) {
  io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { revealNow(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach(el => io.observe(el));
}

/* 3) شبكة أمان: مفيش محتوى يفضل مخفي */
revealInView();
window.addEventListener("load", revealInView);
window.addEventListener("scroll", revealInView, { passive: true });
setTimeout(() => revealEls.forEach(revealNow), 2600);

/* ---------- active nav link ---------- */
const sections = $$("main section[id]");
const navLinks = $$("#nav a");
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { threshold: 0.35, rootMargin: "-30% 0px -45% 0px" });
  sections.forEach(s => spy.observe(s));
}

/* ---------- modal helpers ---------- */
let lastFocus = null;
function openModal(el) {
  lastFocus = document.activeElement;
  el.hidden = false;
  document.body.style.overflow = "hidden";
  el.querySelector(".modal-close")?.focus();
}
function closeModal(el) {
  el.hidden = true;
  document.body.style.overflow = "";
  $$("video", el).forEach(v => v.pause());
  lastFocus?.focus();
}

const filmModal = $("#filmModal");
const filmMain = $("#filmMain");
const filmClip = $("#filmClip");

$$("[data-open-film]").forEach(btn => {
  btn.addEventListener("click", () => {
    const which = btn.dataset.openFilm;
    filmMain.hidden = which !== "filmMain";
    filmClip.hidden = which !== "filmClip";
    openModal(filmModal);
    const v = which === "filmMain" ? filmMain : filmClip;
    v.currentTime = 0;
    v.play().catch(() => {});
  });
});

/* ---------- lightbox ---------- */
const lightbox = $("#lightbox");
const lbImg = $("#lightboxImg");
const lbCap = $("#lightboxCap");
$$("[data-lightbox]").forEach(btn => {
  btn.addEventListener("click", () => {
    lbImg.src = btn.dataset.lightbox;
    lbImg.alt = btn.querySelector("img")?.alt || "";
    lbCap.textContent = btn.dataset.caption || "";
    openModal(lightbox);
  });
});

$$(".modal").forEach(m => {
  m.addEventListener("click", (e) => {
    if (e.target === m || e.target.closest("[data-close]")) closeModal(m);
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $$(".modal:not([hidden])").forEach(closeModal);
});

/* ---------- contact cards ---------- */
function fillContacts() {
  const phoneCard = $('[data-placeholder="phone"]');
  const addrCard = $('[data-placeholder="address"]');

  if (ACADEMY.phone && phoneCard) {
    const card = phoneCard.parentElement;
    const a = document.createElement("a");
    a.href = "tel:" + ACADEMY.phone.replace(/[^\d+]/g, "");
    a.className = "cc-value";
    a.textContent = ACADEMY.phoneLabel || ACADEMY.phone;
    phoneCard.replaceWith(a);
    card?.querySelector(".cc-chip")?.remove();
    card?.classList.add("solid");
  }

  if (ACADEMY.address && addrCard) {
    addrCard.textContent = ACADEMY.address;
    addrCard.classList.remove("placeholder");
    addrCard.classList.add("addr");
    const card = addrCard.parentElement;
    card.querySelector(".cc-chip")?.remove();
    card.classList.add("solid");
    if (!card.querySelector(".cc-map")) {
      const map = document.createElement("a");
      map.className = "cc-map";
      map.target = "_blank";
      map.rel = "noopener";
      map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ACADEMY.address);
      map.textContent = "اعرض على الخريطة";
      card.appendChild(map);
    }
  }
}
fillContacts();

/* ---------- booking form ---------- */
const form = $("#bookForm");
const result = $("#bookResult");
const out = $("#bookText");
const hint = $("#formHint");
const waBtn = $("#waBtn");
const copyBtn = $("#copyBtn");
const resetBtn = $("#resetBtn");

function digits(s) { return (s || "").replace(/[^\d]/g, ""); }

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim();
  const phone = $("#fPhone").value.trim();
  const program = $("#fProgram").value;
  const day = $("#fDay").value;
  const note = $("#fNote").value.trim();

  if (name.length < 2 || digits(phone).length < 8) {
    hint.hidden = false;
    hint.textContent = "اكتب الاسم ورقم موبايل صحيح عشان نقدر نأكد الحجز.";
    return;
  }
  hint.hidden = true;

  const lines = [
    "طلب حجز — أكاديمية رماح للفروسية",
    "الاسم: " + name,
    "الموبايل: " + phone,
    "البرنامج: " + program,
    "اليوم المفضل: " + day
  ];
  if (note) lines.push("ملاحظات: " + note);
  const text = lines.join("\n");

  out.textContent = text;
  result.hidden = false;
  form.hidden = true;

  const wa = digits(ACADEMY.whatsapp || ACADEMY.phone);
  if (wa) {
    waBtn.hidden = false;
    waBtn.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(text);
  } else {
    waBtn.hidden = true;
  }
  result.scrollIntoView({ behavior: "smooth", block: "center" });
});

copyBtn?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(out.textContent);
    copyBtn.textContent = "اتنسخ ✓";
    setTimeout(() => (copyBtn.textContent = "انسخ الطلب"), 2000);
  } catch {
    copyBtn.textContent = "اختار النص وانسخه";
  }
});

resetBtn?.addEventListener("click", () => {
  result.hidden = true;
  form.hidden = false;
  $("#fName").focus();
});

/* ---------- year ---------- */
const y = $("#year");
if (y) y.textContent = new Date().getFullYear();

/* ---------- PWA ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then(
      () => { document.documentElement.dataset.sw = "ok"; },
      () => { document.documentElement.dataset.sw = "fail"; }
    );
  });
}

/* ---------- store filter ---------- */
const storeChips = $$(".sf-chip");
if (storeChips.length) {
  const storeCards = $$(".store-card");
  const storeEmpty = $("#storeEmpty");
  storeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      storeChips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-selected", on ? "true" : "false");
      });
      const f = chip.dataset.filter;
      let shown = 0;
      storeCards.forEach((card) => {
        const ok = f === "all" || card.dataset.group === f;
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (storeEmpty) storeEmpty.hidden = shown > 0;
    });
  });
}

/* ---------- header search ---------- */
const searchBtn = $("#searchBtn");
const searchForm = $("#headSearch");
const searchInput = $("#headSearchInput");
if (searchBtn && searchForm && searchInput) {
  const sCards = $$(".store-card");
  const sChips = Array.from($$(".sf-chip"));
  const sEmpty = $("#storeEmpty");
  const allChip = sChips.find((c) => c.dataset.filter === "all");
  const runSearch = () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { if (allChip) allChip.click(); if (sEmpty) sEmpty.hidden = true; return; }
    let shown = 0;
    sCards.forEach((card) => {
      const ok = card.textContent.toLowerCase().includes(q);
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (sEmpty) sEmpty.hidden = shown > 0;
  };
  searchBtn.addEventListener("click", () => {
    const opening = searchForm.hidden;
    searchForm.hidden = !opening;
    searchBtn.setAttribute("aria-expanded", String(opening));
    if (opening) searchInput.focus();
    else { searchInput.value = ""; runSearch(); }
  });
  searchInput.addEventListener("input", runSearch);
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const store = document.getElementById("store");
    if (store) store.scrollIntoView({ behavior: "smooth", block: "start" });
    runSearch();
  });
}

/* ---------- hero video ---------- */
const heroVideo = $("#heroVideo");
const heroPlay = $("#heroPlay");
if (heroVideo) {
  const playHeroFilm = () => {
    if (!heroVideo.getAttribute("src")) {
      heroVideo.setAttribute("src", heroVideo.dataset.src);
      heroVideo.load();
    }
    const attempt = heroVideo.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => { if (heroPlay) heroPlay.hidden = false; });
    }
  };
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.playsInline = true;
  heroVideo.loop = true;
  heroVideo.addEventListener("playing", () => {
    heroVideo.classList.add("is-playing");
    if (heroPlay) heroPlay.hidden = true;
  });
  heroVideo.addEventListener("error", () => {
    if (heroPlay) heroPlay.hidden = false;
  });
  playHeroFilm();
  if (heroPlay) {
    heroPlay.addEventListener("click", (e) => {
      e.preventDefault();
      playHeroFilm();
    });
  }
}

/* ---------- ناف بار الموبايل: تحديد القسم النشط ---------- */
const mbar = $(".mobilebar");
if (mbar) {
  const links = $$("a[data-target]", mbar);
  const setActive = (id) => links.forEach(a => a.classList.toggle("is-active", a.dataset.target === id));
  const targets = links.map(a => document.getElementById(a.dataset.target)).filter(Boolean);
  if (targets.length && "IntersectionObserver" in window) {
    const barSpy = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { threshold: 0, rootMargin: "-45% 0px -45% 0px" });
    targets.forEach(t => barSpy.observe(t));
  }
  setActive("hero");
}


/* ---------- خلفية الهيرو المتحركة: تبديل ناعم بين صور الأكاديمية ---------- */
const heroSlides = $$(".hero-slides img");
if (heroSlides.length > 1) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const HOLD = 7000;
  let slideIndex = 0;
  let slideTimer = null;
  const showSlide = (i) => { heroSlides.forEach((img, idx) => img.classList.toggle("is-on", idx === i)); };
  const stopSlides = () => { if (slideTimer) { clearInterval(slideTimer); slideTimer = null; } };
  const startSlides = () => {
    stopSlides();
    if (reduceMotion.matches) { showSlide(0); return; }
    slideTimer = setInterval(() => {
      slideIndex = (slideIndex + 1) % heroSlides.length;
      showSlide(slideIndex);
    }, HOLD);
  };
  showSlide(0);
  startSlides();
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSlides(); else startSlides(); });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", () => { slideIndex = 0; startSlides(); });
}
