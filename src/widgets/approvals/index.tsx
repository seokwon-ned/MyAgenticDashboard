import { useState } from 'react';
import { defineWidget } from '../../dashboard/types';
import { APPROVALS } from '../../data/mock';

function Approvals() {
  const [items, setItems] = useState(APPROVALS);
  const drop = (i: number) => setItems(items.filter((_, j) => j !== i));
  return (
    <>
      <span className="widget-badge badge">{items.length}</span>
      {items.length === 0 && <div className="muted">대기 중인 승인 없음</div>}
      {items.map((a, i) => (
        <div key={i} className="approval">
          <div><b>{a.agent}</b> <span className="muted">{a.action}</span></div>
          <div className="btns"><button className="ok" onClick={() => drop(i)}>승인</button><button className="ghost" onClick={() => drop(i)}>거절</button></div>
        </div>
      ))}
    </>
  );
}
export default defineWidget({ id: 'approvals', title: 'Approvals', description: '에이전트 작업 승인 대기열 (Human-in-the-loop)', category: 'ai', defaultZone: 'right', component: Approvals });
