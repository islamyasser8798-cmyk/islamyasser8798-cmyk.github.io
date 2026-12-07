/* طبقة البيانات: كل حاجة بتتعرض جاية من data/studio.json */

let STUDIO = { projects: [], approvals: [], updated_at: null };

export async function loadStudio() {
  try {
    const res = await fetch('data/studio.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    STUDIO = await res.json();
  } catch (e) {
    console.warn('studio.json unavailable', e);
  }
  return STUDIO;
}

export function getStudio() { return STUDIO; }

export function projectsFor(floorName) {
  return (STUDIO.projects || []).filter((p) => p.floor === floorName);
}

export function firstProjectFor(floorName) {
  return projectsFor(floorName)[0] || null;
}

export function approvalsFor(projectId) {
  return (STUDIO.approvals || []).filter((a) => !projectId || a.project_id === projectId);
}

export function allTasks(studio) {
  const st = studio || STUDIO;
  const out = [];
  for (const p of st.projects || []) {
    for (const [role, r] of Object.entries(p.roles || {})) {
      out.push({
        id: `${p.id}:${role}`, projectId: p.id, projectName: p.name, project: p,
        role, title: r.task || '', state: r.state || 'working', output: r.output || '',
      });
    }
  }
  return out;
}

export function approvalCount(studio) {
  return ((studio || STUDIO).approvals || []).length;
}

export function clientList(studio) {
  return (studio || STUDIO).clients || [];
}

export function reportTotals(studio) {
  const t = { briefs: 0, scripts: 0, prompts: 0, videos: 0 };
  for (const w of ((studio || STUDIO).reports || {}).weeks || []) {
    for (const d of w.delivered || []) {
      t.briefs += d.briefs || 0; t.scripts += d.scripts || 0;
      t.prompts += d.prompts || 0; t.videos += d.videos || 0;
    }
  }
  return t;
}

export const WA_NUMBER = '16508702892';

export function waLink(text) {
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
}

export function approvalLink(a, project) {
  const title = project ? project.name : (a.label || '');
  return waLink('موافق على ' + title);
}
