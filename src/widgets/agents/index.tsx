import { defineWidget } from '../../dashboard/types';
import { ProviderBadge } from '../../components/Panels';
import { AGENTS } from '../../data/mock';

function Agents() {
  return (
    <>
      <span className="widget-badge muted">{AGENTS.filter((a) => a.status === 'running').length} running</span>
      {AGENTS.map((a) => (
        <div key={a.name} className="row agent">
          <i className={`dot ${a.status}`} /><ProviderBadge id={a.engine} />
          <span className="name">{a.name}</span><span className="muted ell">{a.task}</span>
        </div>
      ))}
    </>
  );
}
export default defineWidget({ id: 'agents', title: 'Agents', description: '실행 중인 에이전트와 담당 엔진', category: 'ai', defaultZone: 'right', component: Agents });
