import { defineWidget, WidgetProps } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';

type S = { actions: string[] };

function QuickActions({ settings }: WidgetProps<S>) {
  const { run } = useDashboard();
  return (
    <div className="qa">
      {settings.actions.map((a) => <button key={a} className="ghost wide" onClick={() => run(a)}>{a}</button>)}
    </div>
  );
}
function Form({ settings, setSettings }: WidgetProps<S>) {
  return (
    <label className="form-row">버튼 목록 (줄바꿈으로 구분)
      <textarea rows={5} value={settings.actions.join('\n')} onChange={(e) => setSettings({ actions: e.target.value.split('\n').filter(Boolean) })} />
    </label>
  );
}
export default defineWidget<S>({
  id: 'quick-actions', title: 'Quick Actions', description: '자주 쓰는 명령 버튼 (편집 가능)', category: 'productivity', defaultZone: 'left',
  defaultSettings: { actions: ['새 노트', '받은편지함 요약', '오늘 브리핑', '회의록 정리'] }, multiple: true,
  component: QuickActions, settingsForm: Form,
});
