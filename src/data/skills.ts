import { useSyncExternalStore } from 'react';

/**
 * Skill backbone: Domain → Task (by hand) → Skill (written once) → Automation (runs itself).
 * Rules of thumb:
 *   - done by hand twice      → make it a skill
 *   - skill works 5× in a row → automate it
 *   - it sends, spends or publishes → keep it manual (goes through Approvals)
 */
export type Domain = 'memory' | 'productivity' | 'research' | 'content' | 'community' | 'clients' | 'sales' | 'finance';
export type Stage = 'task' | 'skill' | 'automation';
export type TriggerKind = 'schedule' | 'event' | 'manual';

export interface Skill {
  id: string;            // slash command name
  domain: Domain;
  task: string;          // what you used to do by hand
  flow: string;          // input → output
  stage: Stage;
  trigger: { kind: TriggerKind; label: string };
  connectors: string[];  // tool names (match graph 'tools:*' nodes)
  streak: number;        // consecutive successful runs
  sensitive?: boolean;   // sends / spends / publishes → stays behind approval
  lastOk?: boolean;
}

export const DOMAINS: { id: Domain; label: string }[] = [
  { id: 'memory', label: 'Memory' }, { id: 'productivity', label: 'Productivity' },
  { id: 'research', label: 'Research' }, { id: 'content', label: 'Content' },
  { id: 'community', label: 'Community' }, { id: 'clients', label: 'Clients' },
  { id: 'sales', label: 'Sales' }, { id: 'finance', label: 'Finance' },
];

export const PROMOTE_AT = 5;
export const TRIGGER_ICON: Record<TriggerKind, string> = { schedule: '⏰', event: '⚡', manual: '👆' };

const INITIAL: Skill[] = [
  { id: 'vault-cleanup', domain: 'memory', task: '노트 정리', flow: '오래된 노트 → archive', stage: 'automation', trigger: { kind: 'schedule', label: '일 22:00' }, connectors: ['Drive'], streak: 12, lastOk: true },
  { id: 'daily-brief', domain: 'productivity', task: '하루 계획', flow: '캘린더 + 태스크 → 계획', stage: 'automation', trigger: { kind: 'schedule', label: '매일 07:00' }, connectors: ['Calendar', 'Gmail'], streak: 21, lastOk: true },
  { id: 'morning-intel', domain: 'research', task: 'AI 뉴스 챙기기', flow: '뉴스·GitHub → 브리프 1개', stage: 'automation', trigger: { kind: 'schedule', label: '매일 06:30' }, connectors: ['GitHub'], streak: 8, lastOk: false },
  { id: 'web-research', domain: 'research', task: '주제 조사', flow: '질문 → 리포트', stage: 'skill', trigger: { kind: 'manual', label: '필요 시' }, connectors: ['Drive'], streak: 3, lastOk: true },
  { id: 'content-cascade', domain: 'content', task: '글 재가공', flow: '블로그 글 → SNS 3개', stage: 'skill', trigger: { kind: 'event', label: '글 게시 시' }, connectors: ['Drive'], streak: 5, sensitive: true, lastOk: true },
  { id: 'summarize', domain: 'memory', task: '문서 요약', flow: '문서 → 요약 노트', stage: 'skill', trigger: { kind: 'manual', label: '필요 시' }, connectors: ['Drive'], streak: 6, lastOk: true },
  { id: 'qa-digest', domain: 'community', task: '질문 답변', flow: '질문 모음 → 게시물', stage: 'task', trigger: { kind: 'manual', label: '손으로' }, connectors: ['Slack'], streak: 1 },
  { id: 'draft-email', domain: 'clients', task: '메일 답장', flow: '받은 메일 → 답장 초안', stage: 'skill', trigger: { kind: 'event', label: '메일 수신 시' }, connectors: ['Gmail'], streak: 9, sensitive: true, lastOk: true },
  { id: 'proposal', domain: 'clients', task: '제안서 작성', flow: '통화 메모 → 제안서', stage: 'skill', trigger: { kind: 'manual', label: '수동 유지' }, connectors: ['Gmail', 'Drive'], streak: 2, sensitive: true, lastOk: true },
  { id: 'lead-research', domain: 'sales', task: '리드 조사', flow: '리드 → 브리핑', stage: 'automation', trigger: { kind: 'event', label: '폼 제출 시' }, connectors: ['Gmail'], streak: 7, lastOk: true },
  { id: 'code-review', domain: 'productivity', task: 'PR 리뷰', flow: 'PR → 리뷰 코멘트', stage: 'skill', trigger: { kind: 'manual', label: '필요 시' }, connectors: ['GitHub'], streak: 4, lastOk: true },
  { id: 'receipts', domain: 'finance', task: '영수증 정리', flow: '영수증 메일 → 장부', stage: 'task', trigger: { kind: 'manual', label: '손으로' }, connectors: ['Gmail', 'Drive'], streak: 2 },
];

/** Promotion eligibility per the rules of thumb */
export const canPromote = (s: Skill) =>
  (s.stage === 'task' && s.streak >= 2) || (s.stage === 'skill' && s.streak >= PROMOTE_AT && !s.sensitive);

// ── tiny shared store so Skills / Routines / Approvals stay in sync ──
export interface Approval { id: string; agent: string; action: string; skill?: string; }

let state = {
  skills: INITIAL,
  approvals: [
    { id: 'a1', agent: 'Mail Triage', action: '답장 초안 발송 → 김팀장', skill: 'draft-email' },
    { id: 'a2', agent: 'Scheduler', action: '금요일 15:00 일정 추가' },
  ] as Approval[],
};
const subs = new Set<() => void>();
const set = (patch: Partial<typeof state>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => (subs.add(f), () => subs.delete(f));

export const useSkillStore = () => useSyncExternalStore(subscribe, () => state);

export const skillActions = {
  promote(id: string) {
    set({ skills: state.skills.map((s) => (s.id !== id || !canPromote(s) ? s
      : s.stage === 'task'
        ? { ...s, stage: 'skill', streak: 0 }
        : { ...s, stage: 'automation', trigger: s.trigger.kind === 'manual' ? { kind: 'schedule', label: '매일 09:00' } : s.trigger })) });
  },
  /** record a run result; sensitive skills queue an approval instead of acting */
  ran(id: string, ok = true) {
    const s = state.skills.find((x) => x.id === id);
    if (!s) return;
    set({
      skills: state.skills.map((x) => (x.id === id ? { ...x, streak: ok ? x.streak + 1 : 0, lastOk: ok } : x)),
      approvals: s.sensitive
        ? [...state.approvals, { id: `${id}-${Date.now()}`, agent: `/${id}`, action: `${s.flow} — 발송/게시 승인 필요`, skill: id }]
        : state.approvals,
    });
  },
  resolve(approvalId: string) { set({ approvals: state.approvals.filter((a) => a.id !== approvalId) }); },
};

/** read-only snapshot for non-React code (graph builder) */
export const getSkills = () => state.skills;
