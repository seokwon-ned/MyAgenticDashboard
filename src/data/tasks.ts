export type TaskStatus = 'todo' | 'progress' | 'review' | 'done';
export type Priority = 'high' | 'med' | 'low';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  tags: string[];
  progress?: number;           // 0-100
  steps?: [number, number];    // done / total checklist
  dependsOn?: string[];
  priority: Priority;
  assignee: 'claude' | 'codex' | 'gemini' | string; // AI engine or person initial
  agent?: string;
}

export const COLUMNS: { id: TaskStatus; label: string; tone: 'muted' | 'accent' | 'warn' | 'ok' }[] = [
  { id: 'todo', label: 'To Do', tone: 'muted' },
  { id: 'progress', label: 'In Progress', tone: 'accent' },
  { id: 'review', label: 'Stuck / Review', tone: 'warn' },
  { id: 'done', label: 'Completed', tone: 'ok' },
];

// TODO(M2): load from backend DB (tasks table) and update over WebSocket
export const TASKS: Task[] = [
  { id: 'T-101', title: '사내 SSO 연동 방식 조사', status: 'todo', tags: ['auth', 'research'], priority: 'med', assignee: 'gemini', agent: 'Researcher' },
  { id: 'T-102', title: 'FastAPI 프로젝트 스캐폴딩', status: 'todo', tags: ['backend', 'm2'], priority: 'high', assignee: 'codex', agent: 'Coder', dependsOn: ['T-104'] },
  { id: 'T-103', title: '그래프 노드 DB 스키마 설계', status: 'todo', tags: ['db', 'm2'], priority: 'high', assignee: 'claude', agent: 'Planner', dependsOn: ['T-104'] },
  { id: 'T-108', title: '음성 웨이크워드 PoC', status: 'todo', tags: ['voice', 'm7'], priority: 'low', assignee: 'K' },
  { id: 'T-104', title: 'Python 백엔드 기술 스택 확정', status: 'progress', tags: ['backend', 'decision'], progress: 70, steps: [7, 10], priority: 'high', assignee: 'claude', agent: 'Planner' },
  { id: 'T-105', title: 'CLI 실행 어댑터 (claude/codex/gemini)', status: 'progress', tags: ['ai', 'm3'], progress: 35, steps: [2, 6], priority: 'high', assignee: 'codex', agent: 'Coder' },
  { id: 'T-106', title: '받은편지함 자동 분류 규칙', status: 'progress', tags: ['mail', 'routine'], progress: 55, steps: [5, 9], priority: 'med', assignee: 'claude', agent: 'Mail Triage' },
  { id: 'T-107', title: '주간 회의록 요약 승인 대기', status: 'review', tags: ['approval'], progress: 90, steps: [9, 10], priority: 'med', assignee: 'claude', agent: 'Mail Triage' },
  { id: 'T-109', title: '사내 GitHub MCP 권한 요청', status: 'review', tags: ['mcp', 'blocked'], progress: 20, priority: 'high', assignee: 'K', dependsOn: ['T-101'] },
  { id: 'T-110', title: '3단 HUD 레이아웃', status: 'done', tags: ['ui', 'm1'], progress: 100, steps: [8, 8], priority: 'med', assignee: 'claude' },
  { id: 'T-111', title: '테마 선택기 (10종)', status: 'done', tags: ['ui'], progress: 100, steps: [5, 5], priority: 'low', assignee: 'claude' },
  { id: 'T-112', title: '위젯 플러그인 구조', status: 'done', tags: ['ui', 'plugin'], progress: 100, steps: [6, 6], priority: 'high', assignee: 'codex' },
];

const done = new Set(TASKS.filter((t) => t.status === 'done').map((t) => t.id));
export const isBlocked = (t: Task) => t.status !== 'done' && (t.dependsOn ?? []).some((d) => !done.has(d));
export const blocksCount = (t: Task) => TASKS.filter((x) => x.dependsOn?.includes(t.id) && x.status !== 'done').length;
