import { useMemo, useState } from 'react';
import { blocksCount, COLUMNS, isBlocked, Priority, Task, TaskStatus, TASKS } from '../data/tasks';
import { ProviderBadge } from './Panels';
import type { ProviderId } from '../data/providers';

const PRI: Record<Priority, string> = { high: 'High', med: 'Med', low: 'Low' };
const isEngine = (a: string): a is Exclude<ProviderId, 'auto'> => ['claude', 'codex', 'gemini'].includes(a);

function Card({ t, onMove }: { t: Task; onMove: (id: string, s: TaskStatus) => void }) {
  const blocked = isBlocked(t);
  const blocks = blocksCount(t);
  return (
    <article className={`tcard ${blocked ? 'blocked' : ''} ${t.status === 'review' ? 'stuck' : ''}`}
      draggable onDragStart={(e) => e.dataTransfer.setData('text/task', t.id)}>
      <header><span className="tid">{t.id}</span><h4 title={t.title}>{t.title}</h4>{blocked && <span className="warn-ic" title="선행 작업 대기">⚠</span>}</header>
      <div className="ttags">
        {t.agent && <span className="ttag agent">◎ {t.agent}</span>}
        {t.tags.map((g) => <span key={g} className="ttag">{g}</span>)}
      </div>
      {t.progress !== undefined && (
        <div className="tprog">
          {t.steps && <span className="muted">☑ {t.steps[0]}/{t.steps[1]}</span>}
          <div className="bar"><i style={{ width: `${t.progress}%` }} /></div>
        </div>
      )}
      <div className="tdeps">
        {blocked && <span className="tdep wait">🔒 Blocked by {t.dependsOn!.length} task</span>}
        {!blocked && t.dependsOn?.length ? <span className="tdep">⛓ Depends on {t.dependsOn.length} task</span> : null}
        {blocks > 0 && <span className="tdep blocks">🔗 Blocks {blocks} task{blocks > 1 ? 's' : ''}</span>}
      </div>
      <footer>
        {isEngine(t.assignee) ? <ProviderBadge id={t.assignee} /> : <span className="avatar">{t.assignee}</span>}
        <span className={`tpri ${t.priority}`}>◉ {PRI[t.priority]}</span>
        {t.status !== 'done' && (
          <button className="x tnext" title="다음 단계로" onClick={() => onMove(t.id, COLUMNS[COLUMNS.findIndex((c) => c.id === t.status) + 1].id)}>→</button>
        )}
      </footer>
    </article>
  );
}

export default function TaskBoard() {
  const [tasks, setTasks] = useState(TASKS);
  const [q, setQ] = useState('');
  const [over, setOver] = useState<TaskStatus | null>(null);
  const move = (id: string, status: TaskStatus) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status, progress: status === 'done' ? 100 : t.progress } : t)));
  const shown = useMemo(() => tasks.filter((t) => !q || (t.title + t.tags.join(' ') + (t.agent ?? '')).toLowerCase().includes(q.toLowerCase())), [tasks, q]);
  const doneN = tasks.filter((t) => t.status === 'done').length;
  return (
    <section className="graph-panel taskboard">
      <div className="graph-toolbar">
        <b>🧠 Tasks</b>
        <span className="muted">{tasks.length}개 중 {doneN}개 완료 · {Math.round((doneN / tasks.length) * 100)}%</span>
        <div className="bar total"><i style={{ width: `${(doneN / tasks.length) * 100}%` }} /></div>
        <input className="search" placeholder="⌕ 작업·태그·에이전트 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="ok">＋ New Task</button>
      </div>
      <div className="tcols">
        {COLUMNS.map((c) => {
          const list = shown.filter((t) => t.status === c.id);
          return (
            <div key={c.id} className={`tcol tone-${c.tone} ${over === c.id ? 'over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOver(c.id); }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { const id = e.dataTransfer.getData('text/task'); if (id) move(id, c.id); setOver(null); }}>
              <div className="tcol-head"><b>{c.label}</b><span className="tcount">{list.length}</span></div>
              <div className="tcol-body">
                {list.map((t) => <Card key={t.id} t={t} onMove={move} />)}
                {list.length === 0 && <div className="tempty muted">여기로 드래그</div>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
