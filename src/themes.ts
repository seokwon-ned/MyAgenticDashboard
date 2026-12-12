import type { Category } from './data/mock';

export interface Theme {
  id: string;
  name: string;
  desc: string;
  mode: 'light' | 'dark';
  bg: string; bg2: string; panel: string; field: string; line: string;
  text: string; muted: string;
  accent: string;   // primary action / core
  accent2: string;  // secondary (connected / tools)
  accent3: string;  // AI activity (agents)
  ok: string; warn: string; bad: string;
  effect?: 'stars';  // animated starfield + glass panels
}

export const THEMES: Theme[] = [
  { id: 'arctic', name: 'Arctic Aurora', desc: '쿨화이트 · 일렉트릭 블루 · 틸 · 바이올렛', mode: 'light',
    bg: '#F5F8FC', bg2: '#EEF3FB', panel: '#FFFFFF', field: '#F1F5FA', line: '#E3EAF3', text: '#0F1B2D', muted: '#6A7A92',
    accent: '#3B6CF6', accent2: '#14C2B0', accent3: '#8B5CF6', ok: '#16B67F', warn: '#F2A516', bad: '#F0567A' },
  { id: 'graphite', name: 'Graphite Electric', desc: '뉴트럴 그레이 · 퓨어 블루 · 민트', mode: 'light',
    bg: '#F4F5F7', bg2: '#EEF0F3', panel: '#FFFFFF', field: '#F2F3F6', line: '#E2E5EA', text: '#111827', muted: '#6B7280',
    accent: '#0066FF', accent2: '#00C2A8', accent3: '#5B5BD6', ok: '#10B981', warn: '#FFB020', bad: '#EF4444' },
  { id: 'violet', name: 'Violet Neural', desc: '라벤더 화이트 · 퍼플 · 시안', mode: 'light',
    bg: '#F7F6FC', bg2: '#F0EEFB', panel: '#FFFFFF', field: '#F3F1FB', line: '#E7E4F5', text: '#1A1630', muted: '#736C8F',
    accent: '#6D4AFF', accent2: '#00B8D9', accent3: '#D946EF', ok: '#12B886', warn: '#F59F00', bad: '#FF6FA3' },
  { id: 'mint', name: 'Mint Circuit', desc: '민트 화이트 · 에메랄드 · 블루', mode: 'light',
    bg: '#F3FAF8', bg2: '#EAF6F2', panel: '#FFFFFF', field: '#EFF7F4', line: '#DDEEE9', text: '#0E2420', muted: '#5E7A73',
    accent: '#00A991', accent2: '#2F6BFF', accent3: '#7C5CFF', ok: '#22B573', warn: '#F4A62A', bad: '#FF7A59' },
  { id: 'ocean', name: 'Ocean Glass', desc: '스카이 화이트 · 스카이블루 · 인디고', mode: 'light',
    bg: '#F2F8FB', bg2: '#E8F3F9', panel: '#FFFFFF', field: '#EEF6FA', line: '#DCEAF2', text: '#0B2233', muted: '#5F7B8E',
    accent: '#0EA5E9', accent2: '#10B981', accent3: '#6366F1', ok: '#10B981', warn: '#F59E0B', bad: '#F43F5E' },
  { id: 'sunrise', name: 'Sunrise Coral', desc: '웜 크림 · 코랄 · 인디고 (따뜻한 톤)', mode: 'light',
    bg: '#FBF8F4', bg2: '#F6F0E8', panel: '#FFFFFF', field: '#F8F4EE', line: '#EDE5DA', text: '#24180F', muted: '#8A7A6A',
    accent: '#FF6B4A', accent2: '#13A89E', accent3: '#4B5BDC', ok: '#2FA86B', warn: '#E9A23B', bad: '#E5484D' },
  { id: 'sakura', name: 'Sakura Lab', desc: '로즈 화이트 · 핑크 · 블루', mode: 'light',
    bg: '#FCF7F9', bg2: '#F8EEF2', panel: '#FFFFFF', field: '#FAF3F6', line: '#F1E2E8', text: '#2A1520', muted: '#8E6F7D',
    accent: '#E5487C', accent2: '#3A7BFF', accent3: '#9B5DE5', ok: '#1DB98A', warn: '#F2A93B', bad: '#E5484D' },
  { id: 'deepspace', name: 'Deep Space', desc: '성운 · 별빛 · 글래스 패널 (다크)', mode: 'dark', effect: 'stars',
    bg: '#03040B', bg2: '#120B2E', panel: '#0A0D1F', field: '#10142B', line: '#1F2547', text: '#E4E6FF', muted: '#7D84B2',
    accent: '#8B7CFF', accent2: '#5CE1E6', accent3: '#FF6AD5', ok: '#4ADE9B', warn: '#FFC266', bad: '#FF6B8A' },
  { id: 'hud', name: 'Night HUD', desc: '딥 네이비 · 오렌지 HUD (다크)', mode: 'dark',
    bg: '#070B14', bg2: '#0E1830', panel: '#0B1220', field: '#0F1A2E', line: '#1A2640', text: '#D6E0F0', muted: '#6B7A96',
    accent: '#FF8A1F', accent2: '#2ED3E6', accent3: '#FF5D73', ok: '#3DDC97', warn: '#FFC542', bad: '#FF5D73' },
  { id: 'midnight', name: 'Midnight Cyan', desc: '블랙 · 시안 · 바이올렛 (다크)', mode: 'dark',
    bg: '#05080D', bg2: '#0B1220', panel: '#0A0F18', field: '#0F1622', line: '#1B2433', text: '#E2E8F0', muted: '#64748B',
    accent: '#22D3EE', accent2: '#34D399', accent3: '#A78BFA', ok: '#34D399', warn: '#FBBF24', bad: '#F87171' },
];

export const DEFAULT_THEME = 'arctic';
export const getTheme = (id: string | null) => THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME)!;

export const catColor = (t: Theme, c: Category): string =>
  ({ core: t.accent, projects: t.accent, agents: t.accent3, skills: t.warn, memory: t.muted,
     people: t.bad, routines: t.ok, tools: t.accent2 })[c];

/** canvas colours for the graph, derived from the theme */
export const graphPalette = (t: Theme) => {
  const light = t.mode === 'light';
  return {
    link: light ? t.text + '24' : t.text + '2e',
    label: t.muted, hubLabel: t.text, pill: t.panel + 'ee',
    ring: t.accent + '88', particle: t.accent3, dim: t.line, stroke: t.text,
    glow: light ? 0.45 : 1,
  };
};

/** write the theme to CSS custom properties on <html> */
export function applyTheme(t: Theme) {
  const root = document.documentElement;
  root.dataset.theme = t.mode;
  if (t.effect) root.dataset.effect = t.effect; else delete root.dataset.effect;
  const light = t.mode === 'light';
  const vars: Record<string, string> = {
    '--bg': t.bg, '--panel': t.panel, '--field': t.field, '--line': t.line, '--line-hover': t.accent + '66',
    '--text': t.text, '--muted': t.muted, '--accent': t.accent, '--cyan': t.accent2, '--violet': t.accent3,
    '--ok': t.ok, '--warn': t.warn, '--bad': t.bad,
    '--bg-grad': light
      ? `radial-gradient(1200px 600px at 15% -10%, ${t.accent}14, transparent 60%), radial-gradient(900px 500px at 100% 110%, ${t.accent3}12, transparent 60%), linear-gradient(180deg, ${t.bg}, ${t.bg2})`
      : t.effect === 'stars'
        ? `radial-gradient(900px 600px at 80% 10%, ${t.accent3}22, transparent 60%), radial-gradient(1000px 700px at 10% 90%, ${t.accent}26, transparent 60%), radial-gradient(700px 500px at 50% 50%, ${t.accent2}0f, transparent 70%), radial-gradient(ellipse at center, ${t.bg2} 0%, ${t.bg} 75%)`
        : `radial-gradient(ellipse at center, ${t.bg2} 0%, ${t.bg} 70%)`,
    '--track': light ? t.line : t.line, '--on-accent': light ? '#FFFFFF' : '#111111',
    '--glow': `0 0 ${light ? 12 : 16}px ${t.accent}${light ? '33' : '66'}`,
    '--cyan-soft': t.accent2 + '33', '--warn-soft': t.warn + (light ? '14' : '0a'),
    '--graph-bg': t.panel + (light ? 'cc' : 'cc'), '--grid': t.line + (light ? '99' : '22'),
    '--shadow': light ? '0 1px 2px rgba(16,24,40,0.04), 0 4px 14px rgba(16,24,40,0.05)' : 'none',
  };
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
}
