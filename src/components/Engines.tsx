import { useEffect, useRef, useState } from 'react';
import { ENGINE_STATUS, getProvider, ProviderId, PROVIDERS } from '../data/providers';

const MONO: Record<ProviderId, string> = { auto: 'AI', claude: 'CL', codex: 'CX', gemini: 'GM' };
const LOAD: Record<ProviderId, number> = { auto: 100, claude: 58, codex: 36, gemini: 22 };

/** circular HUD ring with monogram; auto shows a tri-colour ring */
export function EngineOrb({ id, size = 44, spin = false }: { id: ProviderId; size?: number; spin?: boolean }) {
  const r = 18, c = 2 * Math.PI * r;
  const segs = id === 'auto'
    ? (['claude', 'codex', 'gemini'] as ProviderId[]).map((p, i) => ({ color: getProvider(p).color, len: c / 3 - 3, off: -(c / 3) * i }))
    : [{ color: getProvider(id).color, len: (c * LOAD[id]) / 100, off: 0 }];
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" className={`orb ${spin ? 'spin' : ''}`} aria-hidden="true">
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--line)" strokeWidth="3" />
      <g transform="rotate(-90 22 22)">
        {segs.map((s, i) => (
          <circle key={i} cx="22" cy="22" r={r} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round"
            strokeDasharray={`${s.len} ${c}`} strokeDashoffset={s.off} />
        ))}
      </g>
      <circle className="orbit" cx="22" cy="2.5" r="1.8" fill={id === 'auto' ? 'var(--accent)' : getProvider(id).color} />
      <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)" fontFamily="JetBrains Mono, monospace">{MONO[id]}</text>
    </svg>
  );
}

/** right-panel deck: pick the default engine */
export function EngineDeck({ value, onChange }: { value: ProviderId; onChange: (p: ProviderId) => void }) {
  return (
    <div className="deck" role="radiogroup" aria-label="기본 AI 엔진">
      {PROVIDERS.map((p, i) => {
        const st = ENGINE_STATUS.find((e) => e.id === p.id);
        const on = value === p.id;
        return (
          <button key={p.id} role="radio" aria-checked={on} className={`deck-tile ${on ? 'on' : ''}`}
            style={{ ['--pc' as any]: p.id === 'auto' ? 'var(--accent)' : p.color }}
            onClick={() => onChange(p.id)} title={`${p.strengths}${p.cli !== '-' ? ` · ${p.cli}` : ''} (⌘${i + 1})`}>
            <EngineOrb id={p.id} spin={on} />
            <div className="deck-meta">
              <b>{p.id === 'codex' ? 'Codex' : p.name}</b>
              <span className="muted">{st ? `${st.latency} · ${st.calls}회` : '자동 라우팅'}</span>
              <span className="deck-state"><i className={`dot ${st?.online === false ? '' : 'running'}`} />{on ? 'ACTIVE' : st ? 'READY' : 'SMART'}</span>
            </div>
            <kbd className="deck-key">⌘{i + 1}</kbd>
          </button>
        );
      })}
    </div>
  );
}

/** compact chip for the command bar, opens upward */
export function EngineChip({ value, mention, onChange }: { value: ProviderId; mention?: ProviderId; onChange: (p: ProviderId) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const eff = mention ?? value;
  const p = getProvider(eff);
  return (
    <div className="chip-wrap" ref={ref}>
      <button type="button" className={`engine-chip ${mention ? 'mention' : ''}`} onClick={() => setOpen(!open)}
        style={{ ['--pc' as any]: eff === 'auto' ? 'var(--accent)' : p.color }} aria-haspopup="menu" aria-expanded={open}>
        <EngineOrb id={eff} size={22} spin />
        <span>{eff === 'codex' ? 'Codex' : p.name}</span>
        {mention && <em>@1회</em>}
        <span className="muted">▴</span>
      </button>
      {open && (
        <div className="chip-menu" role="menu">
          {PROVIDERS.map((x, i) => (
            <button key={x.id} type="button" role="menuitemradio" aria-checked={value === x.id}
              className={value === x.id ? 'on' : ''} onClick={() => { onChange(x.id); setOpen(false); }}>
              <EngineOrb id={x.id} size={26} />
              <span><b>{x.id === 'codex' ? 'ChatGPT · Codex' : x.name}</b><small className="muted">{x.strengths}</small></span>
              <kbd>⌘{i + 1}</kbd>
            </button>
          ))}
          <div className="chip-foot muted">입력 앞에 @claude · @codex · @gemini 를 붙이면 이번 명령만 지정</div>
        </div>
      )}
    </div>
  );
}
