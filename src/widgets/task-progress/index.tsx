import { defineWidget } from '../../dashboard/types';
import { COLUMNS, isBlocked, TASKS } from '../../data/tasks';

/** compact sidebar summary of the TASKS board */
function TaskProgress() {
  const total = TASKS.length;
  const blocked = TASKS.filter(isBlocked).length;
  return (
    <>
      <span className="widget-badge muted">{blocked} blocked</span>
      <div className="tp-stack">
        {COLUMNS.map((c) => {
          const n = TASKS.filter((t) => t.status === c.id).length;
          return <i key={c.id} className={`tone-${c.tone}`} style={{ flex: n }} title={`${c.label} ${n}`} />;
        })}
      </div>
      {COLUMNS.map((c) => {
        const n = TASKS.filter((t) => t.status === c.id).length;
        return (
          <div key={c.id} className={`row tp-row tone-${c.tone}`}>
            <span><i className="tp-dot" />{c.label}</span>
            <span className="muted">{n} · {Math.round((n / total) * 100)}%</span>
          </div>
        );
      })}
      {TASKS.filter((t) => t.status === 'progress').map((t) => (
        <div key={t.id} className="tp-item">
          <div className="row"><span className="ell">{t.title}</span><span className="muted">{t.progress}%</span></div>
          <div className="bar"><i style={{ width: `${t.progress}%` }} /></div>
        </div>
      ))}
    </>
  );
}
export default defineWidget({ id: 'task-progress', title: 'Task Progress', description: '작업 보드 진행 현황 요약 (상단 TASKS 탭과 연동)', category: 'productivity', defaultZone: 'left', component: TaskProgress });
