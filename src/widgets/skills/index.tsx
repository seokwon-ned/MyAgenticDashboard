import { defineWidget } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';
import { SKILLS } from '../../data/mock';

function Skills() {
  const { run } = useDashboard();
  return (
    <>
      <span className="widget-badge muted">{SKILLS.length}</span>
      <div className="skill-grid">
        {SKILLS.map((s) => (
          <button key={s} className="skill" onClick={() => run(`/${s}`)}><span className="play">▶</span>{s}</button>
        ))}
      </div>
    </>
  );
}
export default defineWidget({ id: 'skills', title: 'Skills', description: '스킬 런처 — 클릭하면 커맨드로 실행', category: 'ai', defaultZone: 'left', component: Skills });
