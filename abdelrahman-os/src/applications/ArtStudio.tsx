import { useState } from 'react';
import { Lightbox, type GalleryImage } from '../components/Lightbox';
import { projects, socials } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { externalLink } from '../utils/format';

export default function ArtStudio() {
  const { openApp } = useOs();
  const images: GalleryImage[] = projects.flatMap((project) => {
    const shots = project.screenshots.length
      ? project.screenshots
      : project.thumbnail
        ? [{ src: project.thumbnail, caption: project.name }]
        : [];
    return shots.map((shot) => ({
      src: shot.src,
      alt: shot.caption || `Still from ${project.name}`,
      caption: shot.caption || project.name,
    }));
  });
  const [index, setIndex] = useState<number | null>(null);
  const behance = socials.links.find((link) => link.id === 'behance');
  const withStills = projects.filter((project) => project.thumbnail || project.screenshots.length);
  const videoOnly = projects.filter((project) => project.video && !project.thumbnail && project.screenshots.length === 0);

  return (
    <div className="art app-scroll">
      <header>
        <p className="kicker">Showreel stills</p>
        <h3>Art Studio</h3>
        <p>Frames from project showreels. Browse the gallery or open Behance for external work.</p>
        {behance && (
          <a href={behance.href} {...externalLink}>
            Behance
          </a>
        )}
      </header>
      <div className="art-grid">
        {withStills.map((project) => (
          <figure key={project.id}>
            <button
              type="button"
              onClick={() =>
                setIndex(images.findIndex((image) => image.src === (project.thumbnail || project.screenshots[0]?.src)))
              }
            >
              <img src={project.thumbnail || project.screenshots[0]?.src} alt={`Still from ${project.name}`} />
            </button>
            <figcaption>
              <strong>{project.name}</strong>
              <button type="button" onClick={() => openApp('project', project.id)}>
                Open project
              </button>
            </figcaption>
          </figure>
        ))}
        {videoOnly.map((project) => (
          <figure key={project.id} className="art-missing">
            <div>
              <strong>{project.name}</strong>
              <p>Open the project to watch the video.</p>
              <button type="button" onClick={() => openApp('project', project.id)}>
                Open video
              </button>
            </div>
          </figure>
        ))}
      </div>
      {index !== null && (
        <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
      )}
    </div>
  );
}
