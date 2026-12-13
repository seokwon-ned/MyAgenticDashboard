import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, GLink, GNode } from '../data/mock';

/**
 * Hybrid "core": the real knowledge graph laid out on a rotating sphere.
 *
 * Performance strategy (scales to tens of thousands of nodes):
 *  - No force simulation. Positions are computed ONCE from the hierarchy
 *    (core → hub → child → leaf) onto spherical shells: O(n).
 *  - Level of detail: only core/hub/child nodes are "real" (hover, labels,
 *    coloured links). Leaves render as dust dots; above LEAF_CAP they are
 *    sampled so the per-frame cost stays bounded no matter the vault size.
 *  - Links are batched into one path per category (8 strokes, not n).
 *  - Hit-testing only over the small set of real nodes.
 *  - Rendering pauses when the tab is hidden or the user pauses motion.
 */
export type OrbState = 'idle' | 'listening' | 'working' | 'speaking' | 'error';

const STATES: { id: OrbState; label: string }[] = [
  { id: 'idle', label: 'Idle' }, { id: 'listening', label: 'Listening' }, { id: 'working', label: 'Working' },
  { id: 'speaking', label: 'Speaking' }, { id: 'error', label: 'Error' },
];
const TUNE: Record<OrbState, { speed: number; pulse: number; jitter: number }> = {
  idle: { speed: 0.06, pulse: 0.012, jitter: 0 },
  listening: { speed: 0.12, pulse: 0.045, jitter: 0 },
  working: { speed: 0.35, pulse: 0.025, jitter: 0.006 },
  speaking: { speed: 0.15, pulse: 0.08, jitter: 0 },
  error: { speed: 0.04, pulse: 0.02, jitter: 0.015 },
};
const LEAF_CAP = 4000;   // max leaf dots drawn per frame
const DUST = 350;        // ambient non-data particles

interface P { x: number; y: number; z: number; lvl: 0 | 1 | 2 | 3; cat: Category; node?: GNode; tw: number }

// deterministic rng so the layout is stable between renders
const mkRnd = (s: number) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);

function layout(nodes: GNode[]) {
  const rnd = mkRnd(11);
  const byParent = new Map<string, GNode[]>();
  nodes.forEach((n) => n.parent && (byParent.get(n.parent) ?? byParent.set(n.parent, []).get(n.parent)!).push(n));
  const pos = new Map<string, P>();
  const out: P[] = [];
  const unit = (x: number, y: number, z: number) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  // place `kids` around direction d on shell radius r with angular spread
  const around = (d: number[], spread: number) => {
    const [x, y, z] = d;
    return unit(x + (rnd() - 0.5) * spread, y + (rnd() - 0.5) * spread, z + (rnd() - 0.5) * spread);
  };
  const core = nodes.find((n) => !n.parent);
  if (!core) return { pts: out, pos };
  const put = (n: GNode, v: number[], r: number, lvl: P['lvl']) => {
    const p: P = { x: v[0] * r, y: v[1] * r, z: v[2] * r, lvl, cat: n.category, node: n, tw: rnd() * 6.28 };
    pos.set(n.id, p); out.push(p);
  };
  put(core, [0, 0, 0], 0, 0);
  const hubs = byParent.get(core.id) ?? [];
  hubs.forEach((h, i) => {
    // fibonacci sphere → evenly spread hub directions
    const yy = 1 - (2 * (i + 0.5)) / hubs.length, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996;
    const dh = [Math.cos(th) * rr, yy, Math.sin(th) * rr];
    put(h, dh, 0.42, 1);
    (byParent.get(h.id) ?? []).forEach((c) => {
      const dc = around(dh, 0.9);
      put(c, dc, 0.72 + rnd() * 0.08, 2);
      (byParent.get(c.id) ?? []).forEach((l) => put(l, around(dc, 0.35), 0.86 + rnd() * 0.14, 3));
    });
  });
  return { pts: out, pos };
}

interface Props {
  nodes: GNode[];
  links: GLink[];
  colorOf: (c: Category) => string;
  onPick?: (n: GNode) => void;
  query?: string;
  title?: string;
  subtitle?: string;
}

export default function CoreOrb({ nodes, links, colorOf, onPick, query = '', title = 'SECOND BRAIN', subtitle = 'Core · knowledge graph' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<OrbState>('idle');
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState<GNode | null>(null);
  const live = useRef({ state, paused, hover, query, colorOf, onPick });
  live.current = { state, paused, hover, query, colorOf, onPick };

  const model = useMemo(() => {
    const { pts, pos } = layout(nodes);
    const real = pts.filter((p) => p.lvl < 3);
    let leaves = pts.filter((p) => p.lvl === 3);
    if (leaves.length > LEAF_CAP) { const step = leaves.length / LEAF_CAP; leaves = Array.from({ length: LEAF_CAP }, (_, i) => leaves[Math.floor(i * step)]); }
    const id = (v: unknown) => (typeof v === 'object' && v ? (v as GNode).id : (v as string));
    // link pairs grouped by category; leaf links kept separately (drawn faint)
    const byCat = new Map<Category, [P, P][]>(); const leafLinks: [P, P][] = [];
    links.forEach((l) => {
      const a = pos.get(id(l.source)), b = pos.get(id(l.target));
      if (!a || !b) return;
      if (a.lvl === 3 || b.lvl === 3) { if (leafLinks.length < LEAF_CAP) leafLinks.push([a, b]); return; }
      const c = b.lvl ? b.cat : a.cat;
      (byCat.get(c) ?? byCat.set(c, []).get(c)!).push([a, b]);
    });
    const rnd = mkRnd(3);
    const dust = Array.from({ length: DUST }, () => {
      const r = Math.pow(rnd(), 0.5) * 1.05, th = rnd() * 6.28, ph = Math.acos(2 * rnd() - 1);
      return { x: r * Math.sin(ph) * Math.cos(th), y: r * Math.sin(ph) * Math.sin(th), z: r * Math.cos(ph), tw: rnd() * 6.28 };
    });
    return { real, leaves, byCat, leafLinks, dust };
  }, [nodes, links]);

  useEffect(() => {
    if (!auto) return;
    const seq: OrbState[] = ['idle', 'listening', 'working', 'speaking', 'idle'];
    let i = 0;
    const t = setInterval(() => { i = (i + 1) % seq.length; setState(seq[i]); }, 4000);
    return () => clearInterval(t);
  }, [auto]);

  useEffect(() => {
    const canvas = canvasRef.current!, wrap = wrapRef.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, dpr = 1, raf = 0, angle = 0, last = performance.now(), t = 0;
    let cx = 0, cy = 0, R = 1;
    const cur = { ...TUNE.idle };
    const S = new WeakMap<object, { sx: number; sy: number; z: number }>(); // projected screen pos

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth; h = wrap.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    };
    const ro = new ResizeObserver(resize); ro.observe(wrap); resize();

    const hexA = (hex: string, a: number) => {
      const m = hex.replace('#', '');
      const v = m.length === 3 ? m.split('').map((c) => parseInt(c + c, 16)) : [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
      return `rgba(${v[0]},${v[1]},${v[2]},${a})`;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const L = live.current;
      if (L.paused || document.hidden) return;
      t += dt;
      const tg = TUNE[L.state], e = 1 - Math.pow(0.02, dt);
      cur.speed += (tg.speed - cur.speed) * e; cur.pulse += (tg.pulse - cur.pulse) * e; cur.jitter += (tg.jitter - cur.jitter) * e;
      angle += cur.speed * dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      cx = w / 2; cy = h * 0.44;
      R = Math.min(w, h) * 0.36 * (1 + Math.sin(t * 3) * cur.pulse);

      // floor grid
      const horizon = h * 0.7;
      const g = ctx.createLinearGradient(0, horizon, 0, h);
      g.addColorStop(0, 'rgba(90,130,220,0)'); g.addColorStop(1, 'rgba(90,130,220,0.16)');
      ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = -24; i <= 24; i++) { ctx.moveTo(cx + i * 6, horizon); ctx.lineTo(cx + i * w * 0.09, h); }
      const off = (t * 0.25) % 1;
      for (let i = 0; i < 14; i++) { const k = (i + off) / 14, y = horizon + (h - horizon) * k * k; ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
      halo.addColorStop(0, L.state === 'error' ? 'rgba(255,90,110,0.16)' : 'rgba(110,150,255,0.14)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);

      const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(0.35), st = Math.sin(0.35), fov = 2.6;
      const project = (p: { x: number; y: number; z: number }) => {
        let x = p.x * ca + p.z * sa, z = -p.x * sa + p.z * ca, y = p.y;
        const y2 = y * ct - z * st; z = y * st + z * ct; y = y2;
        if (cur.jitter) { x += (Math.random() - 0.5) * cur.jitter; y += (Math.random() - 0.5) * cur.jitter; }
        const s = fov / (fov + z);
        const o = { sx: cx + x * R * s, sy: cy + y * R * s, z };
        S.set(p, o); return o;
      };
      model.real.forEach(project); model.leaves.forEach(project);

      const q = L.query.trim().toLowerCase();
      const hit = (n?: GNode) => !q || (n && n.label.toLowerCase().includes(q));

      // links: faint leaf links, then one coloured path per category
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(140,170,240,0.10)'; ctx.beginPath();
      for (const [a, b] of model.leafLinks) { const A = S.get(a)!, B = S.get(b)!; ctx.moveTo(A.sx, A.sy); ctx.lineTo(B.sx, B.sy); }
      ctx.stroke();
      ctx.lineWidth = 0.9;
      model.byCat.forEach((pairs, cat) => {
        ctx.strokeStyle = hexA(L.colorOf(cat), q ? 0.12 : 0.38); ctx.beginPath();
        for (const [a, b] of pairs) { const A = S.get(a)!, B = S.get(b)!; ctx.moveTo(A.sx, A.sy); ctx.lineTo(B.sx, B.sy); }
        ctx.stroke();
      });

      ctx.globalCompositeOperation = 'lighter';
      // ambient dust (not data)
      for (const d of model.dust) {
        const o = project(d), depth = (1 - o.z) / 2;
        ctx.fillStyle = `rgba(150,180,255,${(0.08 + 0.25 * depth) * (0.6 + 0.4 * Math.sin(t * 2 + d.tw))})`;
        ctx.fillRect(o.sx, o.sy, 1.2, 1.2);
      }
      // leaves as dots
      for (const p of model.leaves) {
        const o = S.get(p)!, depth = (1 - o.z) / 2;
        ctx.fillStyle = hexA(L.colorOf(p.cat), (hit(p.node) ? 0.25 + 0.6 * depth : 0.06) * (0.7 + 0.3 * Math.sin(t * 2 + p.tw)));
        ctx.beginPath(); ctx.arc(o.sx, o.sy, 0.8 + depth, 0, 6.283); ctx.fill();
      }
      // real nodes
      for (const p of model.real) {
        const o = S.get(p)!, depth = (1 - o.z) / 2, n = p.node!;
        const base = [5, 3.6, 2.2][p.lvl] * (0.7 + depth * 0.6);
        const active = n.active && (L.state === 'working' || L.state === 'speaking');
        const r = active ? base * (1.4 + 0.5 * Math.sin(t * 6)) : base;
        const a = hit(n) ? 0.45 + 0.55 * depth : 0.1;
        ctx.fillStyle = hexA(L.colorOf(p.cat), a);
        ctx.beginPath(); ctx.arc(o.sx, o.sy, r, 0, 6.283); ctx.fill();
        if (active || (q && hit(n))) { ctx.fillStyle = hexA(L.colorOf(p.cat), 0.18); ctx.beginPath(); ctx.arc(o.sx, o.sy, r * 3, 0, 6.283); ctx.fill(); }
      }
      ctx.globalCompositeOperation = 'source-over';

      // labels: hubs (front half), active, search hits, hover
      ctx.font = '10px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center';
      for (const p of model.real) {
        const o = S.get(p)!, n = p.node!;
        const show = n === L.hover || (q ? hit(n) && p.lvl > 0 : (p.lvl === 1 && o.z < 0.2) || (n.active && L.state === 'working'));
        if (!show || p.lvl === 0) continue;
        ctx.fillStyle = n === L.hover ? '#ffffff' : `rgba(220,230,255,${0.5 + 0.5 * (1 - o.z) / 2})`;
        ctx.fillText(n.label, o.sx, o.sy - 8);
      }
    };
    raf = requestAnimationFrame(frame);

    // hit-testing only over the small set of real nodes
    const pick = (ev: MouseEvent) => {
      const rect = canvas.getBoundingClientRect(), mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
      let best: GNode | null = null, bd = 100;
      for (const p of model.real) {
        const o = S.get(p); if (!o || o.z > 0.4) continue;
        const d = (o.sx - mx) ** 2 + (o.sy - my) ** 2;
        if (d < bd) { bd = d; best = p.node!; }
      }
      return best;
    };
    const onMove = (ev: MouseEvent) => { const n = pick(ev); canvas.style.cursor = n ? 'pointer' : 'default'; if (n !== live.current.hover) setHover(n); };
    const onClick = (ev: MouseEvent) => { const n = pick(ev); if (n) live.current.onPick?.(n); };
    canvas.addEventListener('mousemove', onMove); canvas.addEventListener('click', onClick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('mousemove', onMove); canvas.removeEventListener('click', onClick); };
  }, [model]);

  const total = model.real.length + model.leaves.length;
  return (
    <div className="core-orb" ref={wrapRef}>
      <canvas ref={canvasRef} />
      <div className="core-orb-status">● CORE · {state.toUpperCase()} <span>{total} NODES</span> <span>VAULT · CONNECTED</span></div>
      <div className="core-orb-foot">
        <div className="core-orb-title">{title}</div>
        <div className="core-orb-sub">{hover ? `${hover.label} · ${hover.category}` : subtitle}</div>
        <div className="core-orb-states">
          {STATES.map((s) => (
            <button key={s.id} className={state === s.id ? 'on' : ''} onClick={() => { setAuto(false); setState(s.id); }}>{s.label}</button>
          ))}
          <button className={auto ? 'on' : ''} onClick={() => setAuto(!auto)}>Auto</button>
        </div>
        <div className="core-orb-sub">
          Ready · {state} · <a onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</a>
        </div>
      </div>
    </div>
  );
}
