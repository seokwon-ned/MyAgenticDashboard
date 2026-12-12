import { Component, ReactNode, useState } from 'react';
import { getWidget, WIDGETS } from './registry';
import type { Instance, Layout, Zone } from './types';
import { moveInstance, newInstance } from './layout';

class Boundary extends Component<{ name: string; children: ReactNode }, { err?: Error }> {
  state: { err?: Error } = {};
  static getDerivedStateFromError(err: Error) { return { err }; }
  render() {
    return this.state.err
      ? <div className="widget-error">⚠ {this.props.name} 위젯 오류<br /><small>{this.state.err.message}</small></div>
      : this.props.children;
  }
}

interface Props {
  zone: Zone;
  layout: Layout;
  setLayout: (l: Layout) => void;
  editing: boolean;
}

export default function WidgetZone({ zone, layout, setLayout, editing }: Props) {
  const [over, setOver] = useState<number | null>(null);
  const [gallery, setGallery] = useState(false);
  const [settingsOf, setSettingsOf] = useState<string | null>(null);
  const items = layout[zone];

  const update = (iid: string, patch: Record<string, unknown>) =>
    setLayout({
      ...layout,
      [zone]: items.map((i) => (i.iid === iid ? { ...i, settings: { ...i.settings, ...patch } } : i)),
    });
  const remove = (iid: string) => setLayout({ ...layout, [zone]: items.filter((i) => i.iid !== iid) });
  const add = (wid: string) => { setLayout({ ...layout, [zone]: [...items, newInstance(wid)] }); setGallery(false); };
  const used = new Set([...layout.left, ...layout.right].map((i) => i.wid));

  const onDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    const iid = e.dataTransfer.getData('text/widget');
    if (iid) setLayout(moveInstance(layout, iid, zone, index));
    setOver(null);
  };

  return (
    <aside className={`side ${zone} ${editing ? 'editing' : ''}`}
      onDragOver={(e) => { if (!e.dataTransfer.types.includes('text/widget')) return; e.preventDefault(); if (over === null) setOver(items.length); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
      onDrop={(e) => onDrop(e, over ?? items.length)}>
      {items.map((inst: Instance, idx) => {
        const def = getWidget(inst.wid);
        if (!def) return <div key={inst.iid} className="box widget-error">알 수 없는 위젯: {inst.wid} {editing && <button className="x" onClick={() => remove(inst.iid)}>×</button>}</div>;
        const settings = { ...(def.defaultSettings ?? {}), ...(inst.settings ?? {}) };
        const C = def.component, F = def.settingsForm;
        const props = { instanceId: inst.iid, settings, setSettings: (p: Record<string, unknown>) => update(inst.iid, p) };
        return (
          <div key={inst.iid}
            className={`box widget ${over === idx ? 'drop-before' : ''}`}
            onDragOver={(e) => { if (!e.dataTransfer.types.includes('text/widget')) return; e.preventDefault(); e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect(); setOver(e.clientY < r.top + r.height / 2 ? idx : idx + 1); }}
            onDrop={(e) => { e.stopPropagation(); onDrop(e, over ?? idx); }}>
            {/* header is the drag handle — boards can be moved any time, not only in edit mode */}
            <div className="box-title drag-handle" draggable title="헤더를 드래그해서 보드 위치 이동"
              onDragStart={(e) => {
                e.dataTransfer.setData('text/widget', inst.iid); e.dataTransfer.effectAllowed = 'move';
                const box = e.currentTarget.parentElement!; e.dataTransfer.setDragImage(box, 20, 12);
                box.classList.add('dragging');
              }}
              onDragEnd={(e) => { e.currentTarget.parentElement!.classList.remove('dragging'); setOver(null); }}>
              <span><b className="grip">⠿</b>{def.title.toUpperCase()}</span>
              {editing && (
                <span className="widget-tools">
                  {F && <button className="x" title="설정" onClick={() => setSettingsOf(settingsOf === inst.iid ? null : inst.iid)}>⚙</button>}
                  <button className="x" title="제거" onClick={() => remove(inst.iid)}>×</button>
                </span>
              )}
            </div>
            <Boundary name={def.title}>
              {F && settingsOf === inst.iid && <div className="widget-settings"><F {...(props as any)} /></div>}
              <C {...(props as any)} />
            </Boundary>
          </div>
        );
      })}
      {over === items.length && <div className="drop-end" />}
      {editing && (
        <div className="add-widget">
          <button className="ghost wide" onClick={() => setGallery(!gallery)}>＋ 위젯 추가</button>
          {gallery && (
            <div className="gallery">
              {WIDGETS.map((w) => {
                const disabled = used.has(w.id) && !w.multiple;
                return (
                  <button key={w.id} className="gallery-item" disabled={disabled} onClick={() => add(w.id)}
                    title={disabled ? '이미 배치됨' : ''}>
                    <b>{w.title}</b>
                    <span className="muted">{w.description}</span>
                    <em>{disabled ? '배치됨' : w.category ?? 'custom'}</em>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
