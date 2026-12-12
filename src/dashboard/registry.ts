import type { WidgetDef } from './types';

// Auto-discovery: every src/widgets/<name>/index.tsx default-exporting a WidgetDef is registered.
const modules = import.meta.glob<{ default: WidgetDef }>('../widgets/*/index.tsx', { eager: true });

export const WIDGETS: WidgetDef[] = Object.values(modules)
  .map((m) => m.default)
  .filter((d): d is WidgetDef => !!d?.id && !!d.component)
  .sort((a, b) => a.title.localeCompare(b.title));

const byId = new Map(WIDGETS.map((w) => [w.id, w]));
export const getWidget = (id: string) => byId.get(id);
