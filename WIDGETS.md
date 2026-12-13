# 위젯(보드) 플러그인 개발 가이드

대시보드 양 사이드의 모든 보드는 **위젯 플러그인**입니다. 폴더 하나를 추가하면 자동으로 등록되어 `✎ 편집 → ＋ 위젯 추가` 갤러리에 나타납니다.

## 1. 새 위젯 만들기 (3단계)

1. 폴더 생성: `src/widgets/<위젯-id>/index.tsx`
2. `defineWidget({...})`을 default export
3. 저장 → 화면 상단 `✎ 편집` → `＋ 위젯 추가`에서 선택

```tsx
// src/widgets/hello/index.tsx
import { defineWidget, WidgetProps } from '../../dashboard/types';
import { useDashboard } from '../../dashboard/context';

type S = { name: string };

function Hello({ settings }: WidgetProps<S>) {
  const { run, theme } = useDashboard();
  return (
    <button className="ghost wide" style={{ color: theme.accent }}
      onClick={() => run(`${settings.name}에게 인사해줘`, 'claude')}>
      안녕, {settings.name}
    </button>
  );
}

function Form({ settings, setSettings }: WidgetProps<S>) {
  return (
    <label className="form-row">이름
      <input value={settings.name} onChange={(e) => setSettings({ name: e.target.value })} />
    </label>
  );
}

export default defineWidget<S>({
  id: 'hello',
  title: 'Hello',
  description: '예제 위젯',
  category: 'custom',
  defaultSettings: { name: 'SecondBrain' },
  multiple: true,          // 여러 개 배치 허용
  component: Hello,
  settingsForm: Form,      // 있으면 편집 모드에서 ⚙ 버튼이 생김
});
```

## 2. 위젯 규약 (`src/dashboard/types.ts`)

| 필드 | 필수 | 설명 |
|---|---|---|
| `id` | ✓ | 고유 ID (kebab-case, 폴더명과 같게) |
| `title` | ✓ | 보드 헤더 제목 |
| `description` | ✓ | 갤러리에 표시되는 설명 |
| `component` | ✓ | 보드 본문 React 컴포넌트 |
| `category` |  | `system` / `ai` / `productivity` / `data` / `custom` |
| `defaultZone` |  | `left` / `right` |
| `defaultSettings` |  | 위젯 인스턴스별 설정 기본값 |
| `settingsForm` |  | ⚙ 설정 편집 컴포넌트 |
| `multiple` |  | 같은 위젯을 여러 개 배치 가능 |

컴포넌트가 받는 props: `instanceId`, `settings`, `setSettings(patch)`.
설정은 인스턴스마다 따로 저장됩니다 (KPI 위젯 3개를 서로 다른 지표로 배치 가능).

## 3. 대시보드 공용 API — `useDashboard()`

| 항목 | 설명 |
|---|---|
| `run(text, engine?)` | 커맨드 실행. engine: `'auto' \| 'claude' \| 'codex' \| 'gemini'` |
| `provider`, `setProvider` | 현재 기본 AI 엔진 읽기/변경 |
| `theme` | 현재 테마 색 (`accent`, `accent2`, `accent3`, `ok`, `warn`, `bad`, `text`, `muted` …) |

> M2 이후 추가 예정: `api.get/post` (Python 백엔드·사내 DB 조회), `subscribe(topic)` (WebSocket 실시간 이벤트)

## 4. 스타일

- 테마 색은 CSS 변수(`var(--accent)`, `var(--text)`, `var(--muted)`, `var(--field)`, `var(--line)`)나 `theme` 객체를 쓰면 9개 테마 모두에서 자동으로 맞춰집니다.
- 재사용 가능한 클래스: `row`, `muted`, `accent`, `ghost`, `ok`, `wide`, `skill-grid`, `form-row`, `badge`, `widget-badge`(헤더 우측 배지)
- 차트는 SVG 직접 그리기를 권장 (`kpi-sparkline` 참고)

## 5. 안전장치

- 보드는 헤더를 드래그해 언제든 위치를 옮길 수 있고, 추가·제거·설정은 `✎ 편집` 모드에서 합니다.
- 각 위젯은 **에러 바운더리**로 감싸져 있어 하나가 오류 나도 대시보드 전체는 동작합니다.
- 배치(layout)는 현재 브라우저(localStorage)에 저장 → M2에서 사용자별 DB 저장으로 전환 예정.

## 6. 예제 위젯

| 폴더 | 보여주는 것 |
|---|---|
| `kpi-sparkline` | 설정 폼 + SVG 차트 + 테마 색 사용 |
| `ai-prompt` | 특정 AI 엔진에 고정 프롬프트 실행 |
| `quick-actions` | 버튼 목록을 설정으로 편집 |
| `engine-core` | 공용 상태(`provider`) 읽기/쓰기 |
| `skills` · `routines` · `approvals` | 위젯 간 공유 스토어(`useSkillStore` / `skillActions`, `src/data/skills.ts`) — 한 위젯의 변경이 다른 위젯에 즉시 반영 |

> CSS 클래스는 위젯·컴포넌트 고유 접두사를 쓰세요 (예: `.sk-*`, `.core-orb-*`). 일반 이름(`.orb` 등)은 다른 컴포넌트와 충돌할 수 있습니다.
