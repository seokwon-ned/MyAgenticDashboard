import { defineWidget } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';
import { EngineDeck } from '../../components/Engines';

function EngineCore() {
  const { provider, setProvider } = useDashboard();
  return (
    <>
      <span className="widget-badge muted">사내 CLI · 기본 엔진</span>
      <EngineDeck value={provider} onChange={setProvider} />
    </>
  );
}
export default defineWidget({ id: 'engine-core', title: 'Engine Core', description: 'Claude · Codex · Gemini 기본 엔진 선택', category: 'ai', defaultZone: 'right', component: EngineCore });
