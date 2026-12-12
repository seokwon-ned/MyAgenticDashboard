import { defineWidget, WidgetProps } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';

/** Example custom widget: a KPI number + sparkline, all values editable in ⚙ settings. */
type S = { label: string; unit: string; values: number[] };

function Kpi({ settings }: WidgetProps<S>) {
  const { theme } = useDashboard();
  const v = settings.values.length ? settings.values : [0];
  const last = v[v.length - 1], prev = v[v.length - 2] ?? last;
  const diff = prev ? ((last - prev) / prev) * 100 : 0;
  const min = Math.min(...v), max = Math.max(...v), W = 220, H = 44;
  const pts = v.map((y, i) => `${(i / Math.max(1, v.length - 1)) * W},${H - ((y - min) / (max - min || 1)) * (H - 4) - 2}`).join(' ');
  return (
    <div className="kpi">
      <div className="row">
        <span className="muted">{settings.label}</span>
        <span style={{ color: diff >= 0 ? theme.ok : theme.bad }}>{diff >= 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(1)}%</span>
      </div>
      <div className="kpi-value">{last.toLocaleString()}<small>{settings.unit}</small></div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={`0,${H} ${pts} ${W},${H}`} fill={theme.accent + '22'} stroke="none" />
        <polyline points={pts} fill="none" stroke={theme.accent} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function Form({ settings, setSettings }: WidgetProps<S>) {
  return (
    <>
      <label className="form-row">이름<input value={settings.label} onChange={(e) => setSettings({ label: e.target.value })} /></label>
      <label className="form-row">단위<input value={settings.unit} onChange={(e) => setSettings({ unit: e.target.value })} /></label>
      <label className="form-row">값 (쉼표 구분)
        <input defaultValue={settings.values.join(', ')}
          onBlur={(e) => setSettings({ values: e.target.value.split(',').map((x) => Number(x.trim())).filter((x) => !isNaN(x)) })} />
      </label>
    </>
  );
}

export default defineWidget<S>({
  id: 'kpi-sparkline', title: 'KPI', description: '숫자 지표 + 추세선 (예제 커스텀 위젯, 여러 개 배치 가능)', category: 'data',
  multiple: true, defaultSettings: { label: '주간 에이전트 실행', unit: '회', values: [12, 18, 15, 22, 27, 25, 34] },
  component: Kpi, settingsForm: Form,
});
