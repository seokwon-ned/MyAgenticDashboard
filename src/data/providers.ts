export type ProviderId = 'auto' | 'claude' | 'codex' | 'gemini';

export interface Provider {
  id: ProviderId;
  name: string;
  short: string;
  cli: string;          // command the Python backend will run (M3)
  color: string;
  strengths: string;
}

export const PROVIDERS: Provider[] = [
  { id: 'auto', name: 'Auto', short: 'AUTO', cli: '-', color: '#8a94a6', strengths: '작업 성격에 맞춰 자동 선택' },
  { id: 'claude', name: 'Claude', short: 'CLD', cli: 'claude -p', color: '#D97757', strengths: '긴 문서·코드 분석, 에이전트 작업' },
  { id: 'codex', name: 'ChatGPT · Codex', short: 'GPT', cli: 'codex exec', color: '#10A37F', strengths: '코드 생성·수정, 범용 질의' },
  { id: 'gemini', name: 'Gemini', short: 'GEM', cli: 'gemini -p', color: '#4285F4', strengths: '대용량 컨텍스트, 검색 연계' },
];

export const getProvider = (id: ProviderId) => PROVIDERS.find((p) => p.id === id)!;

const ALIASES: Record<string, ProviderId> = {
  claude: 'claude', cld: 'claude',
  codex: 'codex', gpt: 'codex', chatgpt: 'codex',
  gemini: 'gemini', gem: 'gemini',
  auto: 'auto',
};

/** "@gemini 요약해줘" → { provider: 'gemini', text: '요약해줘' } */
export function parseMention(input: string): { provider?: ProviderId; text: string } {
  const m = input.match(/^@(\w+)\s+([\s\S]*)$/);
  if (!m) return { text: input };
  const p = ALIASES[m[1].toLowerCase()];
  return p ? { provider: p, text: m[2] } : { text: input };
}

/** placeholder router until the backend decides (M3) */
export function autoRoute(text: string): Exclude<ProviderId, 'auto'> {
  if (/코드|code|버그|bug|리팩|함수|PR|테스트/i.test(text)) return 'codex';
  if (/검색|최신|뉴스|대용량|영상|이미지/i.test(text)) return 'gemini';
  return 'claude';
}

export const ENGINE_STATUS: { id: Exclude<ProviderId, 'auto'>; online: boolean; calls: number; latency: string }[] = [
  { id: 'claude', online: true, calls: 42, latency: '1.8s' },
  { id: 'codex', online: true, calls: 27, latency: '2.3s' },
  { id: 'gemini', online: true, calls: 15, latency: '1.5s' },
];
