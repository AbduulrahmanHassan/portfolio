import type { ReactNode } from 'react';
import { widgetMeta } from './WidgetRegistry';
import type { WidgetId, WidgetInstance } from './widgetTypes';
import { cx } from '../../utils/format';

type Props = {
  item: WidgetInstance;
  mobile?: boolean;
  children: ReactNode;
  onHide: () => void;
  onDragStart?: (event: React.PointerEvent, id: WidgetId) => void;
  onDragMove?: (event: React.PointerEvent) => void;
  onDragEnd?: (event: React.PointerEvent) => void;
  onResizeStart?: (event: React.PointerEvent, id: WidgetId) => void;
};

export function WidgetFrame({
  item,
  mobile,
  children,
  onHide,
  onDragStart,
  onDragMove,
  onDragEnd,
  onResizeStart,
}: Props) {
  return (
    <article
      className={cx('os-widget', !mobile && 'is-desktop')}
      style={mobile ? undefined : { left: item.x, top: item.y, width: item.w, height: item.h }}
      onPointerDown={onDragStart ? (event) => onDragStart(event, item.id) : undefined}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
    >
      <header className="os-widget-head">
        <strong>{widgetMeta[item.id].title}</strong>
        <button type="button" data-widget-action onClick={onHide} aria-label="Hide widget">
          ×
        </button>
      </header>
      {children}
      {!mobile && onResizeStart && (
        <i
          className="os-widget-resize"
          data-widget-action
          onPointerDown={(event) => {
            event.stopPropagation();
            onResizeStart(event, item.id);
          }}
        />
      )}
    </article>
  );
}
