import { useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import ForceGraph3D from 'react-force-graph-3d';
import { buildGraph, CATEGORY_META, Category, GNode } from '../data/mock';
import { catColor, graphPalette, Theme } from '../themes';
import CoreOrb from './CoreOrb';
import { BRAIN_FOLDS, BRAIN_LINKS, BRAIN_NODES, BRAIN_OUTLINE } from './brainPaths';

const P_OUT = BRAIN_OUTLINE.map((d) => new Path2D(d));
const P_FOLD = BRAIN_FOLDS.map((d) => new Path2D(d));
const P_LINK = BRAIN_LINKS.map((d) => new Path2D(d));

type Mode = 'ORB' | '2D' | '3D';

export default function GraphView({ theme }: { theme: Theme }) {
  const P = graphPalette(theme);
  const col = (c: Category) => catColor(theme, c);
  const full = useMemo(buildGraph, []);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<any>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [mode, setMode] = useState<Mode>('ORB');
  const [hidden, setHidden] = useState<Set<Category>>(new Set());
  // nodes whose children are collapsed (Obsidian-like expand/collapse)
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<GNode | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(() => {
    const byId = new Map(full.nodes.map((n) => [n.id, n]));
    const visible = (n: GNode): boolean => {
      if (n.category !== 'core' && hidden.has(n.category)) return false;
      let p = n.parent;
      while (p) {
        if (collapsed.has(p)) return false;
        p = byId.get(p)?.parent;
      }
      return true;
    };
    const nodes = full.nodes.filter(visible);
    const ids = new Set(nodes.map((n) => n.id));
    const id = (v: unknown) => (typeof v === 'object' && v ? (v as GNode).id : (v as string));
    const links = full.links.filter((l) => ids.has(id(l.source)) && ids.has(id(l.target)));
    return { nodes, links };
  }, [full, hidden, collapsed]);

  const q = query.trim().toLowerCase();
  const matches = (n: GNode) => !q || n.label.toLowerCase().includes(q);
  const childCount = useMemo(() => {
    const m = new Map<string, number>();
    full.nodes.forEach((n) => n.parent && m.set(n.parent, (m.get(n.parent) ?? 0) + 1));
    return m;
  }, [full]);

  const onNodeClick = (n: GNode) => {
    setSelected(n);
    if (!childCount.get(n.id)) return;
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(n.id) ? next.delete(n.id) : next.add(n.id);
      return next;
    });
  };

  // spread clusters apart: stronger repulsion, longer hub links
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg || mode !== '2D') return;
    fg.d3Force('charge')?.strength((n: GNode) => (n.hub ? -400 : -30));
    fg.d3Force('link')?.distance((l: any) => (l.source.id === 'core' ? 120 : l.target.hub || l.source.hub ? 40 : 14));
    fg.d3ReheatSimulation();
  }, [mode, data]);

  const radius = (n: GNode) => (n.category === 'core' ? 24 : n.hub ? 8 : n.parent?.startsWith('hub:') ? 4 : 2);

  const toggleCat = (c: Category) =>
    setHidden((prev) => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      return next;
    });

  const cats = Object.keys(CATEGORY_META).filter((c) => c !== 'core') as Category[];

  return (
    <section className="graph-panel">
      <div className="graph-toolbar">
        <div className="seg">
          {(['ORB', '2D', '3D'] as Mode[]).map((m) => (
            <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>
          ))}
        </div>
        <input className="search" placeholder="⌕ 노드 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="ghost" onClick={() => setCollapsed(new Set(full.nodes.filter((n) => n.hub && n.id !== 'core').map((n) => n.id)))}>모두 접기</button>
        <button className="ghost" onClick={() => setCollapsed(new Set())}>모두 펼치기</button>
        <span className="muted">{data.nodes.length} nodes · {data.links.length} links</span>
      </div>
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={`chip ${hidden.has(c) ? 'off' : ''}`} onClick={() => toggleCat(c)}>
            <i style={{ background: col(c) }} />{CATEGORY_META[c].label}
            <b>{full.nodes.filter((n) => n.category === c).length}</b>
          </button>
        ))}
      </div>
      <div className="graph-canvas" ref={wrapRef}>
        {mode === 'ORB' ? (
          <CoreOrb nodes={data.nodes} links={data.links} colorOf={col} onPick={setSelected} query={query} />
        ) : mode === '2D' ? (
          <ForceGraph2D
            width={size.w} height={size.h} graphData={data} backgroundColor="rgba(0,0,0,0)"
            ref={fgRef} onEngineStop={() => fgRef.current?.zoomToFit(400, 40)}
            nodeId="id" cooldownTicks={200} d3VelocityDecay={0.3}
            linkColor={() => P.link} linkWidth={0.6}
            linkDirectionalParticles={(l: any) => (l.source?.active || l.target?.active ? 2 : 0)}
            linkDirectionalParticleColor={() => P.particle} linkDirectionalParticleWidth={2}
            onNodeClick={(n: any) => onNodeClick(n)}
            nodeCanvasObject={(n: any, ctx, scale) => {
              const node = n as GNode & { x: number; y: number };
              const r = radius(node);
              const color = col(node.category);
              const dim = q && !matches(node);
              ctx.globalAlpha = dim ? 0.12 : 1;
              if (node.category === 'core') {
                // rotating HUD rings around the core
                const t = Date.now() / 2000;
                ctx.strokeStyle = P.ring;
                ctx.lineWidth = 1.2 / scale;
                for (const [rr, dir, span] of [[34, 1, 1.4], [42, -1, 0.9], [50, 1, 0.5]] as const) {
                  for (let k = 0; k < 3; k++) {
                    const a = t * dir + (k * Math.PI * 2) / 3;
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, rr, a, a + span);
                    ctx.stroke();
                  }
                }
              }
              if (node.hub || node.active) {
                const t = (Date.now() / 600) % (Math.PI * 2);
                ctx.beginPath();
                ctx.arc(node.x, node.y, r * (node.active ? 2 + Math.sin(t) * 0.5 : 1.9), 0, Math.PI * 2);
                ctx.fillStyle = color + '22';
                ctx.fill();
              }
              if (node.category === 'core') {
                // SecondBrain mark instead of a dot (24-unit glyph scaled to ~2.4r)
                const k = (r * 2.4) / 24;
                ctx.save();
                ctx.translate(node.x - 12 * k, node.y - 12 * k);
                ctx.scale(k, k);
                ctx.shadowColor = color; ctx.shadowBlur = 14 * P.glow;
                ctx.fillStyle = theme.panel; ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
                P_OUT.forEach((p2) => { ctx.fill(p2); ctx.stroke(p2); });
                ctx.shadowBlur = 0; ctx.lineWidth = 1.1;
                P_FOLD.forEach((p2) => ctx.stroke(p2));
                ctx.strokeStyle = theme.accent2; ctx.lineWidth = 0.8;
                P_LINK.forEach((p2) => ctx.stroke(p2));
                const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
                BRAIN_NODES.forEach(([x, y, rr], i) => {
                  ctx.beginPath(); ctx.arc(x, y, rr * (i === 6 ? pulse + 0.3 : 1), 0, Math.PI * 2);
                  ctx.fillStyle = i === 6 ? theme.accent2 : theme.accent3; ctx.fill();
                });
                ctx.restore();
              } else {
              ctx.beginPath();
              ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.shadowColor = color;
              ctx.shadowBlur = (node.hub ? 18 : 6) * P.glow;
              ctx.fill();
              ctx.shadowBlur = 0;
              }
              if (collapsed.has(node.id)) {
                ctx.strokeStyle = P.stroke;
                ctx.lineWidth = 1 / scale;
                ctx.stroke();
              }
              const showLabel = node.hub || (scale > 1.6 && r >= 4) || scale > 3.5 || (q && matches(node));
              if (showLabel) {
                const fs = (node.hub ? 11 : 9) / scale;
                const text = (node.hub ? node.label.toUpperCase() : node.label) + (collapsed.has(node.id) ? ` +${childCount.get(node.id)}` : '');
                ctx.font = `${node.hub ? 700 : 400} ${fs}px JetBrains Mono, monospace`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const ty = node.y + r + fs + 2 / scale;
                if (node.hub) {
                  const w = ctx.measureText(text).width + 10 / scale;
                  const h = fs + 6 / scale;
                  ctx.fillStyle = P.pill;
                  ctx.fillRect(node.x - w / 2, ty - h / 2, w, h);
                  ctx.strokeStyle = color + '99';
                  ctx.lineWidth = 1 / scale;
                  ctx.strokeRect(node.x - w / 2, ty - h / 2, w, h);
                }
                ctx.fillStyle = node.hub ? P.hubLabel : P.label;
                ctx.fillText(text, node.x, ty);
              }
              ctx.globalAlpha = 1;
            }}
            nodePointerAreaPaint={(n: any, color, ctx) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(n.x, n.y, radius(n) + 3, 0, Math.PI * 2);
              ctx.fill();
            }}
            autoPauseRedraw={false}
          />
        ) : (
          <ForceGraph3D
            width={size.w} height={size.h} graphData={data} backgroundColor="rgba(0,0,0,0)"
            nodeId="id" nodeLabel={(n: any) => n.label}
            nodeColor={(n: any) => (q && !matches(n) ? P.dim : col(n.category as Category))}
            nodeVal={(n: any) => radius(n) ** 1.6}
            linkColor={() => P.link} linkOpacity={0.35}
            linkDirectionalParticles={(l: any) => (l.source?.active || l.target?.active ? 2 : 0)}
            linkDirectionalParticleColor={() => P.particle}
            onNodeClick={(n: any) => onNodeClick(n)}
          />
        )}
        {selected && (
          <div className="node-card">
            <div className="node-card-head">
              <i style={{ background: col(selected.category) }} />
              <b>{selected.label}</b>
              <button className="x" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="muted">{CATEGORY_META[selected.category].label} · 자식 {childCount.get(selected.id) ?? 0}개</div>
            {childCount.get(selected.id) ? <div className="muted">클릭하면 자식 노드 {collapsed.has(selected.id) ? '펼침' : '접힘'}</div> : null}
          </div>
        )}
        {mode !== 'ORB' && <div className="graph-hint">클릭: 자식 펼치기/접기 · 휠: 확대 · 드래그: 이동</div>}
      </div>
    </section>
  );
}
