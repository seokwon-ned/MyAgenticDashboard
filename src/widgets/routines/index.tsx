import { defineWidget } from '../../dashboard/types';
import { TRIGGER_ICON, useSkillStore } from '../../data/skills';

function Routines() {
  const { skills } = useSkillStore();
  const autos = skills.filter((s) => s.stage === 'automation');
  return (
    <>
      <span className="widget-badge muted">{autos.length}</span>
      {autos.map((s) => (
        <div key={s.id} className="row">
          <span className={s.lastOk === false ? 'bad' : ''}>{s.lastOk === false ? '!' : '✓'} /{s.id}</span>
          <span className="muted">{TRIGGER_ICON[s.trigger.kind]} {s.trigger.label}</span>
        </div>
      ))}
      <div className="muted sk-legend">⏰ 일정 · ⚡ 이벤트 · 👆 수동</div>
    </>
  );
}
export default defineWidget({ id: 'routines', title: 'Routines', description: '자동화 단계로 승격된 skill (일정·이벤트 트리거)', category: 'productivity', defaultZone: 'right', component: Routines });
