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

export function initShell(studio, hooks) {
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
    head.innerHTML = `<h2>${TABS.find((t) => t.id === id).label}</h2>`
      + `<span class="panel-meta">${studio.projects.length} مشاريع · ${allTasks(studio).length} مهمة</span>`
      + (ap ? `<a class="approve is-on" href="${approvalLink(studio.approvals[0], studio.projects.find((p) => p.id === studio.approvals[0].project_id))}" target="_blank" rel="noopener"><span class="adot"></span><span>${ap} مستني موافقتك</span></a>` : '');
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
      btn.href = approvalLink(a, p);
      btn.target = '_blank';
      btn.rel = 'noopener';
      btn.textContent = 'موافق';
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
    card.addEventListener('click', () => hooks.onProject && hooks.onProject(p, true));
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
