import { defineWidget } from '../../dashboard/types';

function System() {
  return (
    <>
      <div className="gauges">
        {[{ k: 'CPU', v: 34 }, { k: 'TOKENS', v: 62 }, { k: 'BUDGET', v: 41 }].map((g) => (
          <div key={g.k} className="gauge" style={{ ['--v' as any]: g.v }}><div className="ring"><b>{g.v}%</b></div><span>{g.k}</span></div>
        ))}
      </div>
      <div className="row"><span className="muted">오늘 비용</span><b>$1.84</b></div>
    </>
  );
}
export default defineWidget({ id: 'system', title: 'System', description: 'CPU·토큰·예산 게이지', category: 'system', defaultZone: 'right', component: System });
