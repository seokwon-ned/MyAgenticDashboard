import { defineWidget } from '../../dashboard/types';
import { skillActions, useSkillStore } from '../../data/skills';

function Approvals() {
  const { approvals } = useSkillStore();
  return (
    <>
      <span className="widget-badge badge">{approvals.length}</span>
      {approvals.length === 0 && <div className="muted">대기 중인 승인 없음</div>}
      {approvals.map((a) => (
        <div key={a.id} className="approval">
          <div><b>{a.agent}</b> <span className="muted">{a.action}</span></div>
          <div className="btns">
            <button className="ok" onClick={() => skillActions.resolve(a.id)}>승인</button>
            <button className="ghost" onClick={() => skillActions.resolve(a.id)}>거절</button>
          </div>
        </div>
      ))}
    </>
  );
}
export default defineWidget({ id: 'approvals', title: 'Approvals', description: '발송·결제·게시 skill의 승인 대기열 (Human-in-the-loop)', category: 'ai', defaultZone: 'right', component: Approvals });
