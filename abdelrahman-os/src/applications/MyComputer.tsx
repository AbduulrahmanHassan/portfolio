import { useMemo, useState } from 'react';
import { createArchive, findNode, type FsNode } from '../data/files';
import { projectById } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { cx } from '../utils/format';
import { Glyph } from '../components/Icons';

function childCount(node: FsNode | null | undefined): number {
  return node?.children?.length ?? 0;
}

function countLabel(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

function projectPreviewSrc(node: FsNode | null): string | null {
  if (!node || node.action?.type !== 'project') return null;
  const project = projectById(node.action.projectId);
  if (!project) return null;
  return project.cover || project.thumbnail || project.screenshots[0]?.src || null;
}

export default function MyComputer() {
  const { openApp, unlockSignal } = useOs();
  const root = useMemo(() => createArchive(), []);
  const [path, setPath] = useState<string[]>(['root']);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const node = findNode(root, path) ?? root;
  const children = node.children ?? [];
  const selected = children.find((child) => child.id === selectedId) ?? null;
  const previewSrc = projectPreviewSrc(selected);

  const crumbs: FsNode[] = [];
  let cursor: FsNode | null = root;
  crumbs.push(root);
  for (const id of path.slice(1)) {
    cursor = cursor?.children?.find((child) => child.id === id) ?? null;
    if (!cursor) break;
    crumbs.push(cursor);
  }

  function openNode(item: FsNode) {
    if (item.kind === 'folder') {
      setPath((current) => [...current, item.id]);
      setSelectedId(null);
      return;
    }
    const action = item.action;
    if (!action) return;
    if (action.type === 'app') openApp(action.appId);
    else if (action.type === 'project') openApp('project', action.projectId);
    else if (action.type === 'resume') openApp('resume');
    else if (action.type === 'wallpaper') unlockSignal();
    else if (action.type === 'href') {
      if (action.href.startsWith('mailto:') || action.href.startsWith('tel:')) window.location.href = action.href;
      else window.open(action.href, '_blank', 'noopener,noreferrer');
    }
  }

  const inspectionCopy = (() => {
    if (!selected) {
      const count = childCount(node);
      if (count === 0) return 'This folder is empty.';
      return countLabel(count);
    }
    if (selected.kind === 'folder') {
      const count = childCount(selected);
      if (count === 0) return 'This folder is empty.';
      return countLabel(count);
    }
    return selected.body || selected.detail || selected.kind;
  })();

  return (
    <div className="pc app-fill">
      <div className="pc-bar">
        <button type="button" onClick={() => path.length > 1 && setPath((current) => current.slice(0, -1))} disabled={path.length < 2}>
          Back
        </button>
        <nav aria-label="Folder path">
          {crumbs.map((crumb, index) => (
            <button key={crumb.id} type="button" onClick={() => setPath(path.slice(0, index + 1))}>
              {crumb.name}
            </button>
          ))}
        </nav>
        <div className="pc-views">
          <button type="button" className={cx(view === 'grid' && 'is-on')} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
            Grid
          </button>
          <button type="button" className={cx(view === 'list' && 'is-on')} aria-pressed={view === 'list'} onClick={() => setView('list')}>
            List
          </button>
        </div>
      </div>
      <div className="pc-body">
        <div
          className={cx('pc-files', view === 'list' && 'is-list')}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && selected) openNode(selected);
            if (event.key === 'Backspace' && path.length > 1) setPath((current) => current.slice(0, -1));
          }}
        >
          {children.length === 0 && <p className="muted pc-empty">This folder is empty.</p>}
          {children.map((child) => (
            <button
              key={child.id}
              type="button"
              className={cx('pc-file', selectedId === child.id && 'is-on')}
              onClick={() => {
                setSelectedId(child.id);
                if (window.matchMedia('(pointer: coarse)').matches) openNode(child);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  openNode(child);
                }
              }}
              onDoubleClick={() => {
                if (window.matchMedia('(pointer: coarse)').matches) return;
                openNode(child);
              }}
            >
              <Glyph id={child.kind === 'folder' ? 'projects' : 'resume'} size={22} />
              <span>{child.name}</span>
              {view === 'list' && (
                <small>
                  {child.kind === 'folder'
                    ? countLabel(childCount(child))
                    : child.detail || child.kind}
                </small>
              )}
            </button>
          ))}
        </div>
        <aside className="pc-preview">
          <p className="kicker">{selected ? selected.kind : 'Folder'}</p>
          <h3>{selected?.name ?? node.name}</h3>
          {previewSrc && (
            <div className="pc-preview-media">
              <img src={previewSrc} alt="" />
            </div>
          )}
          <p>{inspectionCopy}</p>
          {selected && (
            <button type="button" className="text-btn" onClick={() => openNode(selected)}>
              Open
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
