import { useState } from 'react';
import { Lightbox, type GalleryImage } from '../components/Lightbox';
import { MediaStage } from '../components/MediaStage';
import { ProjectStill } from '../components/projectCovers/ProjectStill';
import { projectById, timeline } from '../content/catalog';
import type { Project } from '../data/types';
import { useOs, useWindowScope } from '../os/OsContext';
import { categoryLabel, externalLink, formatDuration } from '../utils/format';

function footageLine(project: Project): string | null {
  const video = project.video;
  if (!video) return null;
  if (video.kind === 'file') return video.duration ? formatDuration(video.duration) : 'Video file';
  if (video.kind === 'youtube') return video.duration ? formatDuration(video.duration) : 'YouTube';
  const parts = [video.duration ? formatDuration(video.duration) : '', video.uploaded ? `uploaded ${video.uploaded}` : ''].filter(Boolean);
  return parts.join(' · ') || 'Video';
}

export default function ProjectDetail() {
  const { projectId } = useWindowScope();
  const { openApp } = useOs();
  const project = projectById(projectId);
  const [openStill, setOpenStill] = useState<number | null>(null);
  const relatedExperience = timeline.filter(
    (item) => item.kind === 'Work' && (item.projectIds ?? []).includes(projectId ?? ''),
  );

  if (!project) return <p className="app-error">This project could not be found.</p>;

  const still: GalleryImage[] = (project.screenshots.length ? project.screenshots : project.thumbnail ? [{ src: project.thumbnail, caption: project.footage[0] }] : []).map(
    (shot) => ({
      src: shot.src,
      alt: shot.caption || `${project.name} still`,
      caption: shot.caption || project.name,
    }),
  );

  return (
    <article className="detail app-scroll">
      <div className="detail-top">
        {project.video ? (
          <MediaStage project={project} />
        ) : project.illustration ? (
          <div className="detail-illustration">
            <ProjectStill project={project} />
          </div>
        ) : (
          <div className="detail-poster">
            <p className="kicker">Project overview</p>
            <h3>{project.name}</h3>
            <p>{project.quote || project.summary}</p>
          </div>
        )}
        <header className="detail-head">
          <div>
            <p className="kicker">{project.categories.map(categoryLabel).join(' · ')}</p>
            <h3>{project.name}</h3>
            {project.clients.length > 0 && (
              <p className="project-client">
                {project.clients.length === 1 ? 'Client' : 'Clients'}: {project.clients.join(' · ')}
              </p>
            )}
            {project.showreelTitle && project.showreelTitle !== project.name && (
              <p className="muted">Showreel title: {project.showreelTitle}</p>
            )}
          </div>
          <dl>
            {project.clients.length > 0 && (
              <div>
                <dt>{project.clients.length === 1 ? 'Client' : 'Clients'}</dt>
                <dd>{project.clients.join(' · ')}</dd>
              </div>
            )}
            {project.period && (
              <div>
                <dt>Period</dt>
                <dd>{project.period}</dd>
              </div>
            )}
            {footageLine(project) && (
              <div>
                <dt>Footage</dt>
                <dd>{footageLine(project)}</dd>
              </div>
            )}
            {project.status && (
              <div>
                <dt>Status</dt>
                <dd>{project.status}</dd>
              </div>
            )}
            {project.technologies.length > 0 && (
              <div>
                <dt>Tools</dt>
                <dd>{project.technologies.join(', ')}</dd>
              </div>
            )}
          </dl>
        </header>
      </div>
      {project.overview.length > 0 && (
        <section>
          <h3>Overview</h3>
          {project.overview.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}
      {project.role && (
        <section>
          <h3>Role</h3>
          <p>{project.role}</p>
        </section>
      )}
      {project.features.length > 0 && (
        <section>
          <h3>Features</h3>
          <ul>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      )}
      {project.footage.length > 0 && (
        <section>
          <h3>Footage</h3>
          {project.footage.map((note) => (
            <p key={note}>{note}</p>
          ))}
          </section>
      )}
      {still.length > 0 && (
        <section>
          <h3>Stills</h3>
          <div className="detail-shots">
            {still.map((shot, index) => (
              <button key={shot.src} type="button" className="detail-still" onClick={() => setOpenStill(index)}>
                <img src={shot.src} alt={shot.alt} />
              </button>
            ))}
          </div>
        </section>
      )}
      {project.development.length > 0 && (
        <section>
          <h3>Development</h3>
          {project.development.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}
      {project.outcomes.length > 0 && (
        <section>
          <h3>Outcome</h3>
          {project.outcomes.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}
      {project.links.length > 0 && (
        <section>
          <h3>Links</h3>
          <div className="link-row">
            {project.links.map((link) => (
              <a key={link.href} href={link.href} {...externalLink}>
                {link.label}
              </a>
            ))}
          </div>
        </section>
      )}
      {relatedExperience.length > 0 && (
        <section>
          <h3>Related experience</h3>
          {relatedExperience.map((item) => (
            <article key={item.id}>
              <p className="kicker">{item.period}</p>
              <h4>
                {item.title} · {item.organization}
              </h4>
              <p>{item.summary}</p>
              <div className="link-row">
                <button type="button" onClick={() => openApp('experience')}>
                  Open Experience
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
      {openStill !== null && (
        <Lightbox images={still} index={openStill} onIndex={setOpenStill} onClose={() => setOpenStill(null)} />
      )}
    </article>
  );
}
