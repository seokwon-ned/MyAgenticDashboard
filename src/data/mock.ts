import { getSkills } from './skills';
export type Category = 'core' | 'projects' | 'agents' | 'skills' | 'memory' | 'people' | 'routines' | 'tools';

export interface GNode {
  id: string;
  label: string;
  category: Category;
  parent?: string;
  hub?: boolean;
  active?: boolean;
  x?: number; y?: number; z?: number;
}
export interface GLink { source: string; target: string; }

export const CATEGORY_META: Record<Category, { label: string; color: string }> = {
  core: { label: 'core', color: '#ff8a1f' },
  projects: { label: 'projects', color: '#4da3ff' },
  agents: { label: 'agents', color: '#ff5d73' },
  skills: { label: 'skills', color: '#ffc542' },
  memory: { label: 'memory', color: '#c9d1e0' },
  people: { label: 'people', color: '#b07cff' },
  routines: { label: 'routines', color: '#3ddc97' },
  tools: { label: 'tools (MCP)', color: '#2ed3e6' },
};

const HUBS: { cat: Exclude<Category, 'core'>; label: string; children: string[]; leaves: number }[] = [
  { cat: 'projects', label: 'Projects', children: ['MyAgenticDashboard', 'Blog Revamp', 'Home Lab', 'Side Startup'], leaves: 6 },
  { cat: 'agents', label: 'Agents', children: ['Planner', 'Researcher', 'Coder', 'Mail Triage', 'Scheduler'], leaves: 3 },
  { cat: 'skills', label: 'Skills', children: ['summarize', 'draft-email', 'web-research', 'code-review', 'daily-brief'], leaves: 2 },
  { cat: 'memory', label: 'Memory Vault', children: ['Notes', 'Journal', 'Bookmarks', 'Decisions', 'Ideas'], leaves: 10 },
  { cat: 'people', label: 'People', children: ['Team', 'Family', 'Clients'], leaves: 4 },
  { cat: 'routines', label: 'Routines', children: ['morning-brief', 'weekly-review', 'inbox-zero', 'backup'], leaves: 1 },
  { cat: 'tools', label: 'Tools', children: ['Gmail', 'Calendar', 'Drive', 'GitHub', 'Slack'], leaves: 2 },
];

// deterministic pseudo-random so the graph looks the same each load
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

export function buildGraph() {
  seed = 7;
  const skills = getSkills();
  const hubs = HUBS.map((h) =>
    h.cat === 'skills' ? { ...h, children: skills.map((s) => s.id), leaves: 1 }
    : h.cat === 'routines' ? { ...h, children: skills.filter((s) => s.stage === 'automation').map((s) => s.id), leaves: 1 }
    : h);
  const nodes: GNode[] = [{ id: 'core', label: 'SecondBrain', category: 'core', hub: true }];
  const links: GLink[] = [];
  for (const h of hubs) {
    const hubId = `hub:${h.cat}`;
    nodes.push({ id: hubId, label: h.label, category: h.cat, parent: 'core', hub: true });
    links.push({ source: 'core', target: hubId });
    h.children.forEach((c, i) => {
      const cid = `${h.cat}:${c}`;
      nodes.push({ id: cid, label: c, category: h.cat, parent: hubId, active: h.cat === 'agents' && i < 2 });
      links.push({ source: hubId, target: cid });
      const n = Math.max(1, Math.round(h.leaves * (0.5 + rnd())));
      for (let k = 0; k < n; k++) {
        const lid = `${cid}/${k}`;
        nodes.push({ id: lid, label: `${c} · ${k + 1}`, category: h.cat, parent: cid });
        links.push({ source: cid, target: lid });
      }
    });
  }
  // a few cross links (agent ↔ tool, project ↔ person)
  const cross: [string, string][] = [
    ['agents:Mail Triage', 'tools:Gmail'], ['agents:Scheduler', 'tools:Calendar'],
    ['agents:Coder', 'tools:GitHub'], ['projects:MyAgenticDashboard', 'agents:Coder'],
    ['projects:Side Startup', 'people:Clients'],
    ['memory:Decisions', 'projects:MyAgenticDashboard'],
  ];
  // skill backbone: skill → connector tools, automation routine → its skill
  const ids = new Set(nodes.map((n) => n.id));
  skills.forEach((sk) => {
    sk.connectors.forEach((c) => ids.has(`tools:${c}`) && cross.push([`skills:${sk.id}`, `tools:${c}`]));
    if (sk.stage === 'automation') cross.push([`routines:${sk.id}`, `skills:${sk.id}`]);
  });
  cross.forEach(([s, t]) => ids.has(s) && ids.has(t) && links.push({ source: s, target: t }));
  return { nodes, links };
}

export const AGENTS: { name: string; status: string; task: string; engine: 'claude' | 'codex' | 'gemini' }[] = [
  { name: 'Planner', status: 'running', task: '주간 목표 분해', engine: 'claude' },
  { name: 'Researcher', status: 'running', task: 'Agentic OS 자료 수집', engine: 'gemini' },
  { name: 'Coder', status: 'idle', task: '-', engine: 'codex' },
  { name: 'Mail Triage', status: 'waiting', task: '승인 대기 2건', engine: 'claude' },
  { name: 'Scheduler', status: 'idle', task: '-', engine: 'gemini' },
];

export const SCHEDULE = [
  { time: '09:30', title: '스탠드업' },
  { time: '13:00', title: '점심 · 클라이언트 미팅' },
  { time: '16:00', title: '대시보드 M1 리뷰' },
];

export const CONNECTORS = [
  { name: 'Gmail', on: true }, { name: 'Calendar', on: true }, { name: 'Drive', on: true },
  { name: 'GitHub', on: false }, { name: 'Slack', on: false },
];
