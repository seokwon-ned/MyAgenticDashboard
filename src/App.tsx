import { useEffect, useState } from 'react';
import GraphView from './components/GraphView';
import ThemePicker from './components/ThemePicker';
import TaskBoard from './components/TaskBoard';
import BrainLogo from './components/BrainLogo';
import { autoRoute, getProvider, ProviderId } from './data/providers';
import { applyTheme, getTheme, Theme } from './themes';
import { CommandBar, LogLine } from './components/Panels';
import WidgetZone from './dashboard/WidgetZone';
import { DashboardContext } from './dashboard/context';
import { DEFAULT_LAYOUT, loadLayout, saveLayout } from './dashboard/layout';
import type { Layout } from './dashboard/types';

const ts = () => new Date().toLocaleTimeString('ko-KR', { hour12: false });

export default function App() {
  const [log, setLog] = useState<LogLine[]>([
    { t: ts(), who: 'brain', text: '시스템 온라인. 에이전트 2개 실행 중.' },
  ]);
  const [tab, setTab] = useState('GRAPH');
  const [layout, setLayoutState] = useState<Layout>(loadLayout);
  const [editing, setEditing] = useState(false);
  const setLayout = (l: Layout) => { setLayoutState(l); saveLayout(l); };
  const [provider, setProvider] = useState<ProviderId>(() => {
    try { return (localStorage.getItem('provider') as ProviderId) || 'auto'; } catch { return 'auto'; }
  });
  useEffect(() => { try { localStorage.setItem('provider', provider); } catch { /* ignore */ } }, [provider]);
  const [theme, setTheme] = useState<Theme>(() => {
    try { return getTheme(localStorage.getItem('themeId')); } catch { return getTheme(null); }
  });
  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem('themeId', theme.id); } catch { /* ignore */ }
  }, [theme]);
  const run = (text: string, provider: ProviderId = 'auto') => {
    const target = provider === 'auto' ? autoRoute(text) : provider;
    setLog((l) => [...l, { t: ts(), who: 'you', text, provider }]);
    // M3: Python 백엔드가 해당 CLI(claude -p / codex exec / gemini -p)를 실행해 스트리밍
    setTimeout(() => setLog((l) => [...l, {
      t: ts(), who: 'brain', provider: target,
      text: `${provider === 'auto' ? '(자동 선택) ' : ''}"${text}" → ${getProvider(target).name} 에 전달 (목업, 실제 실행은 M3)`,
    }]), 500);
  };
  return (
    <DashboardContext.Provider value={{ provider, setProvider, theme, run }}>
    <div className="app">
      <header className="topbar">
        <div className="status"><i className="dot running" /> ONLINE <span className="muted">· agents 2/5 · queue 3</span></div>
        <nav className="tabs">
          {['GRAPH', 'TASKS', 'TIMELINE', 'LOGS'].map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)} title={['GRAPH', 'TASKS'].includes(t) ? '' : '추후 단계에서 구현'}>{t}</button>
          ))}
        </nav>
        <div className="brand"><BrainLogo size={24} /> Second<span className="accent">Brain</span></div>
        <div className="muted">mock data · <span className="accent">⌘K</span> 명령
          <button className={`theme-btn ${editing ? 'edit-on' : ''}`} onClick={() => setEditing(!editing)} title="위젯 배치 편집">
            {editing ? '✓ 완료' : '✎ 편집'}
          </button>
          {editing && <button className="theme-btn" onClick={() => setLayout(DEFAULT_LAYOUT)} title="기본 배치로">↺</button>}
          <ThemePicker value={theme} onChange={setTheme} />
        </div>
      </header>
      <WidgetZone zone="left" layout={layout} setLayout={setLayout} editing={editing} />
      {tab === 'TASKS' ? <TaskBoard /> : <GraphView theme={theme} />}
      <WidgetZone zone="right" layout={layout} setLayout={setLayout} editing={editing} />
      <CommandBar log={log} onSubmit={run} provider={provider} setProvider={setProvider} />
    </div>
    </DashboardContext.Provider>
  );
}
