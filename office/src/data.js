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
