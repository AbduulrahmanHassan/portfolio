import { useState } from 'react';
import { MediaStage } from '../components/MediaStage';
import { projects } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { cx, formatDuration } from '../utils/format';

export default function XRLab() {
  const { openApp } = useOs();
  const documented = projects.filter((project) => project.categories.includes('xr'));
  const extra = projects.filter((project) => project.categories.includes('showreel') && !project.categories.includes('xr'));
  const all = [...documented, ...extra];
  const [activeId, setActiveId] = useState(documented[0]?.id ?? extra[0]?.id);
  const active = all.find((project) => project.id === activeId) ?? all[0];

  return (
    <div className="xr app-fill">
      <aside>
        <p className="kicker">Modules</p>
        {documented.map((project) => (
          <button
            key={project.id}
            type="button"
            className={cx(project.id === active?.id && 'is-on')}
            onClick={() => setActiveId(project.id)}
          >
            <strong>{project.name}</strong>
            <small>{project.technologies.join(' · ') || 'Record'}</small>
          </button>
        ))}
        <p className="kicker xr-extra">Showreel without a written brief</p>
        {extra.map((project) => (
          <button
            key={project.id}
            type="button"
            className={cx(project.id === active?.id && 'is-on')}
            onClick={() => setActiveId(project.id)}
          >
            <strong>{project.name}</strong>
            <small>Video only</small>
          </button>
        ))}
      </aside>
      {active && (
        <section className="xr-monitor">
          <header>
            <p className="kicker">Viewport</p>
            <h3>{active.name}</h3>
          </header>
          <MediaStage project={active} />
          <dl className="xr-readout">
            <div>
              <dt>Engine</dt>
              <dd>{active.technologies[0] ?? 'Not stated'}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{active.technologies[1] ?? 'Not stated'}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{active.video?.duration ? formatDuration(active.video.duration) : active.video ? 'Video' : 'No video'}</dd>
            </div>
            <div>
              <dt>Upload</dt>
              <dd>{active.video?.kind === 'vimeo' ? active.video.uploaded ?? '—' : active.video ? 'File' : '—'}</dd>
            </div>
          </dl>
          <p>{active.summary}</p>
          <button type="button" className="text-btn" onClick={() => openApp('project', active.id)}>
            Open full record
          </button>
        </section>
      )}
    </div>
  );
}
