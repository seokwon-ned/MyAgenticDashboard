import { defineWidget, WidgetProps } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';
import { PROVIDERS, ProviderId, getProvider } from '../../data/providers';
import { EngineOrb } from '../../components/Engines';

/** Example custom widget: a saved prompt bound to a specific AI engine. */
type S = { label: string; prompt: string; engine: ProviderId };

function AiPrompt({ settings }: WidgetProps<S>) {
  const { run } = useDashboard();
  const p = getProvider(settings.engine);
  return (
    <button className="ai-prompt" onClick={() => run(settings.prompt, settings.engine)} style={{ ['--pc' as any]: settings.engine === 'auto' ? 'var(--accent)' : p.color }}>
      <EngineOrb id={settings.engine} size={34} />
      <span><b>{settings.label}</b><small className="muted">{settings.prompt}</small></span>
      <span className="play">▶</span>
    </button>
  );
}

function Form({ settings, setSettings }: WidgetProps<S>) {
  return (
    <>
      <label className="form-row">버튼 이름<input value={settings.label} onChange={(e) => setSettings({ label: e.target.value })} /></label>
      <label className="form-row">프롬프트<textarea rows={3} value={settings.prompt} onChange={(e) => setSettings({ prompt: e.target.value })} /></label>
      <label className="form-row">엔진
        <select value={settings.engine} onChange={(e) => setSettings({ engine: e.target.value as ProviderId })}>
          {PROVIDERS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </label>
    </>
  );
}

export default defineWidget<S>({
  id: 'ai-prompt', title: 'AI Prompt', description: '저장된 프롬프트를 지정한 AI 엔진으로 원클릭 실행 (예제)', category: 'ai',
  multiple: true, defaultSettings: { label: '어제 커밋 리뷰', prompt: '어제 머지된 PR들을 요약하고 위험 요소를 알려줘', engine: 'codex' },
  component: AiPrompt, settingsForm: Form,
});
