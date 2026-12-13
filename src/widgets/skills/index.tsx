import { useState } from 'react';
import { defineWidget } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';
import { canPromote, Domain, DOMAINS, PROMOTE_AT, skillActions, Stage, TRIGGER_ICON, useSkillStore } from '../../data/skills';

const STAGES: { id: Stage; label: string }[] = [
  { id: 'task', label: 'Task' }, { id: 'skill', label: 'Skill' }, { id: 'automation', label: 'Auto' },
];

function Skills() {
  const { run } = useDashboard();
  const { skills } = useSkillStore();
  const [domain, setDomain] = useState<Domain | 'all'>('all');
  const list = skills.filter((s) => domain === 'all' || s.domain === domain);
  const used = new Set(skills.map((s) => s.domain));

  const exec = (id: string) => { run(`/${id}`); skillActions.ran(id); };

  return (
    <>
      <span className="widget-badge muted">{STAGES.map((st) => `${st.label[0]}${skills.filter((s) => s.stage === st.id).length}`).join(' ')}</span>
      <div className="sk-domains">
        <button className={domain === 'all' ? 'on' : ''} onClick={() => setDomain('all')}>All</button>
        {DOMAINS.filter((d) => used.has(d.id)).map((d) => (
          <button key={d.id} className={domain === d.id ? 'on' : ''} onClick={() => setDomain(d.id)}>{d.label}</button>
        ))}
      </div>
      <div className="sk-list">
        {list.map((s) => {
          const target = s.stage === 'task' ? 2 : PROMOTE_AT;
          return (
            <div key={s.id} className={`sk-card st-${s.stage}`}>
              <div className="sk-head">
                <button className="sk-name" onClick={() => exec(s.id)} title="실행">▶ /{s.id}</button>
                <span className={`sk-stage st-${s.stage}`}>{s.stage}</span>
              </div>
              <div className="sk-flow muted">{s.task} → {s.flow}</div>
              <div className="sk-meta">
                <span title={s.trigger.kind}>{TRIGGER_ICON[s.trigger.kind]} {s.trigger.label}</span>
                <span className="muted">{s.connectors.join(' · ')}</span>
              </div>
              {s.stage !== 'automation' && (
                <div className="sk-promote">
                  <div className="sk-streak" title={`연속 성공 ${s.streak}회`}>
                    {Array.from({ length: target }, (_, i) => <i key={i} className={i < s.streak ? 'on' : ''} />)}
                  </div>
                  {s.sensitive && s.stage === 'skill'
                    ? <span className="sk-keep">👆 발송·게시 → 수동 유지</span>
                    : canPromote(s)
                      ? <button className="sk-up" onClick={() => skillActions.promote(s.id)}>{s.stage === 'task' ? '→ Skill로' : '→ 자동화'}</button>
                      : <span className="muted">{s.streak}/{target}</span>}
                </div>
              )}
              {s.stage === 'automation' && s.lastOk === false && <div className="sk-fail">! 최근 실행 실패 — 확인 필요</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
export default defineWidget({ id: 'skills', title: 'Skills', description: 'Skill backbone — Task → Skill → Automation 승격 관리', category: 'ai', defaultZone: 'left', component: Skills });
