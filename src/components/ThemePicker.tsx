import { useEffect, useRef, useState } from 'react';
import { Theme, THEMES } from '../themes';

export default function ThemePicker({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const groups: [string, Theme[]][] = [
    ['LIGHT', THEMES.filter((t) => t.mode === 'light')],
    ['DARK', THEMES.filter((t) => t.mode === 'dark')],
  ];
  return (
    <div className="theme-picker" ref={ref}>
      <button className="theme-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Dots t={value} /> {value.name} ▾
      </button>
      {open && (
        <div className="theme-pop" role="menu">
          {groups.map(([label, list]) => (
            <div key={label}>
              <div className="theme-group">{label}</div>
              <div className="theme-grid">
                {list.map((t) => (
                  <button key={t.id} className={`theme-card ${t.id === value.id ? 'on' : ''}`} onClick={() => onChange(t)} role="menuitemradio" aria-checked={t.id === value.id}>
                    <div className="theme-prev" style={{ background: t.bg }}>
                      <span style={{ background: t.panel, borderColor: t.line }} />
                      <span style={{ background: t.panel, borderColor: t.line }}>
                        <i style={{ background: t.accent }} /><i style={{ background: t.accent2 }} /><i style={{ background: t.accent3 }} />
                      </span>
                      <span style={{ background: t.panel, borderColor: t.line }}><b style={{ background: t.accent }} /></span>
                    </div>
                    <div className="theme-name">{t.name}{t.id === value.id && ' ✓'}</div>
                    <div className="theme-desc">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const Dots = ({ t }: { t: Theme }) => (
  <span className="dots">
    {[t.accent, t.accent2, t.accent3].map((c) => <i key={c} style={{ background: c }} />)}
  </span>
);
