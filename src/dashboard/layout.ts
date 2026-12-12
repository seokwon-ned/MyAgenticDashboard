import type { Instance, Layout, Zone } from './types';

const KEY = 'layout.v2';
const uid = () => Math.random().toString(36).slice(2, 9);
const inst = (wid: string): Instance => ({ iid: `${wid}-${uid()}`, wid });

export const DEFAULT_LAYOUT: Layout = {
  left: ['clock', 'task-progress', 'skills', 'quick-actions', 'connectors'].map(inst),
  right: ['system', 'engine-core', 'agents', 'approvals', 'schedule', 'routines'].map(inst),
};

// TODO(M2): persist per-user layout in the backend DB instead of localStorage
export function loadLayout(): Layout {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return DEFAULT_LAYOUT;
}
export function saveLayout(l: Layout) {
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* ignore */ }
}
export const newInstance = inst;

export function moveInstance(l: Layout, iid: string, to: Zone, index: number): Layout {
  const from: Zone = l.left.some((i) => i.iid === iid) ? 'left' : 'right';
  const item = l[from].find((i) => i.iid === iid)!;
  const next: Layout = { left: l.left.filter((i) => i.iid !== iid), right: l.right.filter((i) => i.iid !== iid) };
  const arr = [...next[to]];
  arr.splice(Math.min(index, arr.length), 0, item);
  next[to] = arr;
  return next;
}
