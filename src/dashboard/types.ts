import type { ComponentType, ReactNode } from 'react';
import type { ProviderId } from '../data/providers';
import type { Theme } from '../themes';

export type Zone = 'left' | 'right';

/** What every widget receives as props */
export interface WidgetProps<S = Record<string, unknown>> {
  instanceId: string;
  settings: S;
  setSettings: (patch: Partial<S>) => void;
}

/** Plugin contract — one per folder in src/widgets/<name>/index.tsx */
export interface WidgetDef<S = any> {
  id: string;                 // unique, kebab-case
  title: string;              // header label (shown upper-case)
  description: string;        // shown in the widget gallery
  category?: 'system' | 'ai' | 'productivity' | 'data' | 'custom';
  defaultZone?: Zone;
  defaultSettings?: S;
  multiple?: boolean;         // allow more than one instance
  component: ComponentType<WidgetProps<S>>;
  settingsForm?: ComponentType<WidgetProps<S>>;  // optional ⚙ editor
}

export const defineWidget = <S,>(def: WidgetDef<S>) => def;

/** Shared dashboard services available to widgets via useDashboard() */
export interface DashboardApi {
  provider: ProviderId;
  setProvider: (p: ProviderId) => void;
  theme: Theme;
  run: (text: string, provider?: ProviderId) => void;
}

export interface Instance { iid: string; wid: string; settings?: Record<string, unknown>; }
export interface Layout { left: Instance[]; right: Instance[]; }

export type { ReactNode };
