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
        ? [{ src: project.thumbnail, caption: `${project.name}. Frame from the showreel.` }]
        : [];
    return shots.map((shot) => ({
      src: shot.src,
      alt: shot.caption || `Still from ${project.name}`,
      caption: shot.caption || project.name,
    }));
  });
  const [index, setIndex] = useState<number | null>(null);
  const behance = socials.links.find((link) => link.id === 'behance');

  return (
    <div className="art app-scroll">
      <header>
        <p className="kicker">Showreel stills</p>
        <h3>Art Studio</h3>
        <p>
          Game art and 3D design are named as interests in the introduction. This archive does not include standalone
          illustrations, pixel art, 3D models, or graphic design files. The images below are frames from the project
          videos.
        </p>
        {behance && (
          <a href={behance.href} {...externalLink}>
            Behance
          </a>
        )}
      </header>
      <div className="art-grid">
        {projects
          .filter((project) => project.thumbnail || project.screenshots.length)
          .map((project) => (
            <figure key={project.id}>
              <button type="button" onClick={() => setIndex(images.findIndex((image) => image.src === (project.thumbnail || project.screenshots[0]?.src)))}>
                <img src={project.thumbnail || project.screenshots[0]?.src} alt={`Still from the ${project.name} showreel`} />
              </button>
              <figcaption>
                <strong>{project.name}</strong>
                <button type="button" onClick={() => openApp('project', project.id)}>
                  Open project
                </button>
              </figcaption>
            </figure>
          ))}
        {projects
          .filter((project) => project.video && !project.thumbnail && project.screenshots.length === 0)
          .map((project) => (
            <figure key={project.id} className="art-missing">
              <div>
                <strong>{project.name}</strong>
                <p>No still is stored for this video.</p>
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
