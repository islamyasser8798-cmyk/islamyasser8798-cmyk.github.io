/* واجهة التطبيق: التابات الستة — كل حاجة من studio.json */

import { allTasks, clientList, reportTotals, approvalCount, approvalLink, waLink } from './data.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
const STATE_AR = { working: 'شغّال', waiting: 'مستني موافقة', done: 'خلص' };
const ROLE_AR = {
  coordinator: 'المنسّق', writer: 'كاتب المحتوى', prompt: 'مدير البرومبتات',
  artist: 'مصمم الصور المرجعية', showrunner: 'المحرر الأول', researcher: 'الباحث ومدقق الحقائق',
  trends: 'باحث الترندات', packaging: 'خبير التغليف', audio: 'مخرج الصوت والمونتاج',
};
const roleName = (id) => ROLE_AR[id] || id;

let current = 'office';
let SHELL = { studio: null, hooks: null };

/* منع تكرار إرسال الموافقة: أول دوسة بس هي اللي بتفتح واتساب */
const SENT_KEY = 'iy-approvals-sent';
function sentSet() {
  try { return new Set(JSON.parse(localStorage.getItem(SENT_KEY) || '[]')); } catch { return new Set(); }
}
function markSent(id) {
  if (!id) return;
  const s = sentSet();
  s.add(id);
  try { localStorage.setItem(SENT_KEY, JSON.stringify([...s])); } catch {}
}
function lockAnchor(a, label) {
  a.classList.add('is-sent');
  a.setAttribute('aria-disabled', 'true');
  a.style.pointerEvents = 'none';
  a.style.opacity = '0.5';
  setTimeout(() => { a.removeAttribute('href'); }, 0);
  const last = a.querySelector('span:last-child');
  if (last) last.textContent = label; else a.textContent = label;
}
function isSent(keys) {
  const s = sentSet();
  return keys.some((k) => k && s.has(k));
}
document.addEventListener('click', (e) => {
  const t = e.target;
  const a = t && t.closest ? t.closest('a.approve, a.ok-btn') : null;
  if (!a) return;
  const keys = [a.dataset.approvalId || '', a.getAttribute('href') || ''];
  if (isSent(keys)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    lockAnchor(a, 'اتبعت ✓');
    return;
  }
  keys.forEach(markSent);
  setTimeout(() => lockAnchor(a, 'اتبعت ✓'), 0);
}, true);

export function initShell(studio, hooks) {
  SHELL = { studio, hooks };
  const nav = $('#tabs');
  const panel = $('#panel');
  const TABS = [
    { id: 'office', label: 'المكتب الرئيسي' },
    { id: 'projects', label: 'المشاريع' },
    { id: 'tasks', label: 'المهام' },
    { id: 'team', label: 'الفريق' },
    { id: 'clients', label: 'العملاء' },
    { id: 'reports', label: 'التقارير' },
  ];
  nav.innerHTML = '';
  for (const t of TABS) {
    const b = el('button', 'tab', t.label);
    b.type = 'button';
    b.dataset.tab = t.id;
    b.addEventListener('click', () => show(t.id));
    nav.appendChild(b);
  }

  function show(id) {
    current = id;
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === id));
    const isOffice = id === 'office';
    document.body.classList.toggle('tab-open', !isOffice);
    panel.hidden = isOffice;
    if (isOffice) { hooks.onOffice && hooks.onOffice(); return; }
    panel.innerHTML = '';
    const head = el('div', 'panel-head');
    const ap = approvalCount(studio);
    const ap0 = (studio.approvals || [])[0];
    const apProject = ap0 ? studio.projects.find((p) => p.id === ap0.project_id) : null;
    const apLink = ap0 ? approvalLink(ap0, apProject) : '';
    const apDone = !!(ap0 && isSent([ap0.id, apLink]));
    const apBadge = !ap ? '' : apDone
      ? `<a class="approve is-on is-sent" data-approval-id="${ap0.id}" aria-disabled="true" style="pointer-events:none;opacity:.5"><span class="adot"></span><span>اتبعت ✓</span></a>`
      : `<a class="approve is-on" data-approval-id="${ap0.id}" href="${apLink}" target="_blank" rel="noopener"><span class="adot"></span><span>${ap} مستني موافقتك</span></a>`;
    head.innerHTML = `<h2>${TABS.find((t) => t.id === id).label}</h2>`
      + `<span class="panel-meta">${studio.projects.length} مشاريع · ${allTasks(studio).length} مهمة</span>`
      + apBadge;
    panel.appendChild(head);
    const body = el('div', 'panel-body');
    panel.appendChild(body);
    if (id === 'projects') renderProjects(body, studio, hooks);
    if (id === 'tasks') renderTasks(body, studio, hooks);
    if (id === 'team') renderTeam(body, studio);
    if (id === 'clients') renderClients(body, studio);
    if (id === 'reports') renderReports(body, studio);
    panel.scrollTop = 0;
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    const chip = t && t.closest ? t.closest('.pchip') : null;
    if (!chip) return;
    const nameEl = chip.querySelector('.pchip-name');
    const name = (nameEl ? nameEl.textContent : chip.textContent).trim();
    const list = (SHELL.studio && SHELL.studio.projects) || [];
    const p = list.find((x) => x.name === name);
    if (p && SHELL.hooks && SHELL.hooks.onProject) SHELL.hooks.onProject(p, true);
  }, true);
  show('office');
  return { show, get current() { return current; } };
}

function renderProjects(body, studio, hooks) {
  const apps = studio.approvals || [];
  if (apps.length) {
    const box = el('div', 'appr-card');
    box.innerHTML = `<div class="card-top"><strong>موافقات مستنية</strong><span class="pill pill-wait">${apps.length}</span></div>`;
    for (const a of apps) {
      const p = studio.projects.find((x) => x.id === a.project_id);
      const row = el('div', 'appr-row');
      row.innerHTML = `<span class="appr-text"><strong>${a.label || ''}</strong><small>${p ? p.name : ''}</small></span>`;
      const btn = document.createElement('a');
      btn.className = 'ok-btn';
      btn.dataset.approvalId = a.id;
      if (isSent([a.id, approvalLink(a, p)])) {
        btn.classList.add('is-sent');
        btn.setAttribute('aria-disabled', 'true');
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.5';
        btn.textContent = 'اتبعت ✓';
      } else {
        btn.href = approvalLink(a, p);
        btn.target = '_blank';
        btn.rel = 'noopener';
        btn.textContent = 'موافق';
      }
      row.appendChild(btn);
      box.appendChild(row);
    }
    box.appendChild(el('p', 'ok-note', 'الدوس على «موافق» بيفتح واتساب والرسالة جاهزة — ابعتاها وهتتسجل عندي.'));
    body.appendChild(box);
  }
  for (const p of studio.projects) {
    const card = el('button', 'card');
    card.type = 'button';
    const blocking = (studio.approvals || []).filter((a) => a.project_id === p.id);
    card.innerHTML = `
      <div class="card-top">
        <strong>${p.name}</strong>
        <span class="pill ${p.status === 'waiting' ? 'pill-wait' : p.status === 'delivered' ? 'pill-done' : ''}">${p.stage}</span>
      </div>
      <div class="card-sub">${p.client || ''} · ${p.kind || ''} · ${p.scenes || 0} مشاهد</div>
      <div class="pchip-bar"><i style="width:${p.progress || 0}%"></i></div>
      <div class="card-foot">
        <span class="pct">${p.progress || 0}%</span>
        ${blocking.length ? `<span class="block">واقف على: ${blocking.map((b) => b.label).join(' · ')}</span>` : '<span class="ok">مفيش حاجة واقفة</span>'}
      </div>`;
    let lastOpen = 0;
    const openCard = (e) => {
      if (e && e.cancelable) e.preventDefault();
      if (e) e.stopPropagation();
      const now = Date.now();
      if (now - lastOpen < 500) return;
      lastOpen = now;
      if (hooks.onProject) hooks.onProject(p, true);
    };
    card.addEventListener('pointerup', openCard);
    card.addEventListener('click', openCard);
    card.addEventListener('touchend', openCard);
    body.appendChild(card);
  }
}

function renderTasks(body, studio, hooks) {
  const tasks = allTasks(studio);
  for (const t of tasks) {
    const row = el('button', 'row');
    row.type = 'button';
    row.innerHTML = `
      <span class="state-dot s-${t.state}"></span>
      <span class="row-main">
        <strong>${t.title || '—'}</strong>
        <small>${roleName(t.role)} · ${t.projectName}</small>
      </span>
      <span class="state-pill s-${t.state}">${STATE_AR[t.state] || t.state}</span>`;
    row.addEventListener('click', () => {
      if (t.output) hooks.onOutput({ ar: roleName(t.role), en: t.projectName, activity: t.title, task: t.projectName, stage: t.project ? t.project.stage : '', output: t.output, status: t.state, stateAr: STATE_AR[t.state] || '' });
    });
    body.appendChild(row);
  }
}

function renderTeam(body, studio) {
  const tasks = allTasks(studio);
  const roles = [...new Set(tasks.map((t) => t.role))];
  for (const r of roles) {
    const mine = tasks.filter((t) => t.role === r);
    const open = mine.filter((t) => t.state !== 'done');
    const now = open[0] || mine[0];
    const card = el('div', 'card');
    card.innerHTML = `
      <div class="card-top"><strong>${roleName(r)}</strong>
        <span class="pill ${open.some((t) => t.state === 'waiting') ? 'pill-wait' : open.length ? '' : 'pill-done'}">${open.length ? (open.some((t) => t.state === 'waiting') ? 'مستني موافقة' : 'شغّال') : 'فاضي'}</span>
      </div>
      <div class="card-sub">${now ? `${now.projectName} — ${now.title}` : 'مفيش شغل مفتوح'}</div>
      <div class="card-foot"><span class="pct">${open.length} مفتوحة</span><span class="ok">${mine.length} إجمالي</span></div>`;
    body.appendChild(card);
  }
}

function renderClients(body, studio) {
  for (const c of clientList(studio)) {
    const ps = studio.projects.filter((p) => p.client === c.name || (c.projects || []).includes(p.id));
    const card = el('div', 'card');
    card.innerHTML = `
      <div class="card-top"><strong>${c.name}</strong><span class="pill">${ps.length} مشروع</span></div>
      <div class="card-sub">${c.note || ''}</div>
      <div class="card-foot"><span class="ok">${ps.filter((p) => p.status === 'delivered').length} اتسلّم</span>
      <span class="pct">${ps.filter((p) => p.status !== 'delivered').map((p) => p.name).join(' · ') || '—'}</span></div>`;
    body.appendChild(card);
  }
}

function renderReports(body, studio) {
  const totals = reportTotals(studio);
  const grid = el('div', 'grid4');
  for (const [label, val] of [['بريفات', totals.briefs], ['سكريبتات', totals.scripts], ['برومبتات', totals.prompts], ['فيديوهات', totals.videos]]) {
    grid.appendChild(el('div', 'stat', `<strong>${val}</strong><span>${label}</span>`));
  }
  body.appendChild(grid);
  for (const w of (studio.reports && studio.reports.weeks) || []) {
    const card = el('div', 'card');
    const rows = (w.delivered || []).map((d) => {
      const p = studio.projects.find((x) => x.id === d.project);
      return `<div class="rep-row"><span>${p ? p.name : d.project}</span><span>${d.briefs || 0} بريف · ${d.scripts || 0} سكريبت · ${d.prompts || 0} برومبت · ${d.videos || 0} فيديو</span></div>`;
    }).join('') || '<div class="rep-row"><span>مفيش تسليم الأسبوع ده</span><span></span></div>';
    card.innerHTML = `<div class="card-top"><strong>${w.label || w.week}</strong></div>${rows}`;
    body.appendChild(card);
  }
}
