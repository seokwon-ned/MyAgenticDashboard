import { BRAIN_FOLDS, BRAIN_LINKS, BRAIN_NODES, BRAIN_OUTLINE } from './brainPaths';

/** SecondBrain mark — themed via CSS variables (accent → outline, accent3 → neurons) */
export default function BrainLogo({ size = 22, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`brain-logo ${animated ? 'pulse' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="brainGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--violet, var(--accent))" />
        </linearGradient>
      </defs>
      {BRAIN_OUTLINE.map((d) => <path key={d} d={d} fill="color-mix(in srgb, var(--accent) 14%, transparent)" stroke="url(#brainGrad)" strokeWidth="1.4" strokeLinejoin="round" />)}
      {BRAIN_FOLDS.map((d) => <path key={d} d={d} fill="none" stroke="url(#brainGrad)" strokeWidth="1.1" strokeLinecap="round" opacity=".8" />)}
      {BRAIN_LINKS.map((d) => <path key={d} d={d} fill="none" stroke="var(--cyan)" strokeWidth=".8" strokeLinecap="round" className="brain-link" />)}
      {BRAIN_NODES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i === 6 ? 'var(--cyan)' : 'var(--violet, var(--accent))'} className="brain-node" style={{ animationDelay: `${i * 0.25}s` }} />)}
    </svg>
  );
}
