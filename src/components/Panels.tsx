import { useEffect, useRef, useState } from 'react';
import { getProvider, parseMention, ProviderId, PROVIDERS } from '../data/providers';
import { EngineChip } from './Engines';

export interface LogLine { t: string; who: string; text: string; provider?: ProviderId; }

export function ProviderBadge({ id }: { id: ProviderId }) {
  const p = getProvider(id);
  return <span className="pbadge" style={{ ['--pc' as any]: p.color }}>{p.short}</span>;
}

export function CommandBar({ log, onSubmit, provider, setProvider }: { log: LogLine[]; onSubmit: (text: string, provider: ProviderId) => void; provider: ProviderId; setProvider: (p: ProviderId) => void }) {
  const [v, setV] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus(); }
      if (e.key === 'Escape') inputRef.current?.blur();
      if ((e.metaKey || e.ctrlKey) && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); setProvider(PROVIDERS[+e.key - 1].id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setProvider]);
  // an @mention overrides the selected engine for that one command
  const mention = parseMention(v).provider;
  const effective = mention ?? provider;
  const lines = open ? log.slice(-8) : log.slice(-1);
  const submit = () => {
    const { provider: m, text } = parseMention(v.trim());
    if (!text.trim()) return;
    onSubmit(text.trim(), m ?? provider);
    setV('');
  };
  return (
    <footer className="cmd">
      <div className={`log ${open ? 'open' : ''}`}>
        <div className="log-lines">
          {lines.map((l, i) => (
            <div key={log.length - lines.length + i} className="log-line">
              <span className="muted">{l.t}</span>{' '}
              <span className={l.who === 'you' ? 'accent' : 'cyan'}>{l.who}</span>{' '}
              {l.provider && <ProviderBadge id={l.provider} />} {l.text}
            </div>
          ))}
        </div>
        <button className="x" onClick={() => setOpen(!open)} title="기록 펼치기">{open ? '▾' : '▴'} {log.length}</button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <EngineChip value={provider} mention={mention} onChange={setProvider} />
        <span className="prompt">›</span>
        <input ref={inputRef} value={v} onChange={(e) => setV(e.target.value)}
          placeholder={`${getProvider(effective).name}에게 명령 · @claude @codex @gemini 로 일회성 지정`} />
        <kbd>⌘K</kbd>
        <button type="button" className="ghost" title="음성 입력 (M7)">🎙</button>
        <button type="submit" className="ok">실행</button>
      </form>
    </footer>
  );
}
