import { useState } from 'react';
import { Lightbox, type GalleryImage } from '../components/Lightbox';
import { MediaStage } from '../components/MediaStage';
import { projectById } from '../data/projects';
import { useWindowScope } from '../os/OsContext';
import { categoryLabel, externalLink, formatDuration } from '../utils/format';

export default function ProjectDetail() {
  const { projectId } = useWindowScope();
  const project = projectById(projectId);
  const [openStill, setOpenStill] = useState(false);

  if (!project) return <p className="app-error">This project is not in the archive.</p>;

  const still: GalleryImage[] = project.thumbnail
    ? [{ src: project.thumbnail, alt: `${project.name} showreel still`, caption: project.footage[0] || project.name }]
    : [];

  return (
    <article className="detail app-scroll">
      <div className="detail-top">
        {project.video ? (
          <MediaStage project={project} />
        ) : (
          <div className="detail-poster">
            <p className="kicker">No still or video in the archive</p>
            <h3>{project.name}</h3>
            <p>
              {project.id === 'subject-null'
                ? 'You are not escaping a facility; you are finding a way to let go.'
                : project.summary}
            </p>
          </div>
        )}
        <header className="detail-head">
          <div>
            <p className="kicker">{project.categories.map(categoryLabel).join(' · ')}</p>
            <h3>{project.name}</h3>
            {project.showreelTitle && project.showreelTitle !== project.name && (
              <p className="muted">Showreel title: {project.showreelTitle}</p>
            )}
          </div>
          <dl>
            {project.period && (
              <div>
                <dt>Period</dt>
                <dd>{project.period}</dd>
              </div>
            )}
            {project.video && (
              <div>
                <dt>Footage</dt>
                <dd>
                  {formatDuration(project.video.duration)} · uploaded {project.video.uploaded}
                </dd>
              </div>
            )}
            <div>
              <dt>Tools</dt>
              <dd>{project.technologies.length ? project.technologies.join(', ') : 'Not stated'}</dd>
            </div>
          </dl>
        </header>
      </div>
      <section>
        <h3>Overview</h3>
        {project.overview.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>
      <section>
        <h3>Role</h3>
        <p>{project.role}</p>
      </section>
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
          {project.thumbnail && (
            <button type="button" className="detail-still" onClick={() => setOpenStill(true)}>
              <img src={project.thumbnail} alt={`${project.name} showreel still`} />
            </button>
          )}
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
      {openStill && (
        <Lightbox images={still} index={0} onIndex={() => undefined} onClose={() => setOpenStill(false)} />
      )}
    </article>
  );
}
