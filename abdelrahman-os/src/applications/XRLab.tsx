import { useState } from 'react';
import { MediaStage } from '../components/MediaStage';
import { projects } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { cx, formatDuration } from '../utils/format';

export default function XRLab() {
  const { openApp } = useOs();
  const xrProjects = projects.filter((project) => project.categories.includes('xr'));
  const showreelOnly = projects.filter(
    (project) => project.categories.includes('showreel') && !project.categories.includes('xr'),
  );
  const all = [...xrProjects, ...showreelOnly];
  const [activeId, setActiveId] = useState(xrProjects[0]?.id ?? showreelOnly[0]?.id);
  const active = all.find((project) => project.id === activeId) ?? all[0];

  return (
    <div className="xr app-fill">
      <aside>
        <p className="kicker">Modules</p>
        {xrProjects.map((project) => (
          <button
            key={project.id}
            type="button"
            className={cx(project.id === active?.id && 'is-on')}
            onClick={() => setActiveId(project.id)}
          >
            <strong>{project.name}</strong>
            <small>{project.technologies.join(' · ') || 'XR'}</small>
          </button>
        ))}
        {showreelOnly.length > 0 && (
          <>
            <p className="kicker xr-extra">Showreel</p>
            {showreelOnly.map((project) => (
              <button
                key={project.id}
                type="button"
                className={cx(project.id === active?.id && 'is-on')}
                onClick={() => setActiveId(project.id)}
              >
                <strong>{project.name}</strong>
                <small>Video</small>
              </button>
            ))}
          </>
        )}
      </aside>
      {active && (
        <section className="xr-monitor">
          <header>
            <p className="kicker">Viewport</p>
            <h3>{active.name}</h3>
          </header>
          <MediaStage project={active} />
          <dl className="xr-readout">
            {active.clients.length > 0 && (
              <div>
                <dt>{active.clients.length === 1 ? 'Client' : 'Clients'}</dt>
                <dd>{active.clients.join(' · ')}</dd>
              </div>
            )}
            {active.technologies[0] && (
              <div>
                <dt>Engine</dt>
                <dd>{active.technologies[0]}</dd>
              </div>
            )}
            {active.technologies[1] && (
              <div>
                <dt>Language</dt>
                <dd>{active.technologies[1]}</dd>
              </div>
            )}
            {active.video && (
              <div>
                <dt>Duration</dt>
                <dd>{active.video.duration ? formatDuration(active.video.duration) : 'Video'}</dd>
              </div>
            )}
            {active.video?.kind === 'vimeo' && active.video.uploaded && (
              <div>
                <dt>Upload</dt>
                <dd>{active.video.uploaded}</dd>
              </div>
            )}
          </dl>
          <p>{active.summary}</p>
          <button type="button" className="text-btn" onClick={() => openApp('project', active.id)}>
            Open project
          </button>
        </section>
      )}
    </div>
  );
}
