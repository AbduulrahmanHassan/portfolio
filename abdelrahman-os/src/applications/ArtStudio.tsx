import { useState } from 'react';
import { Lightbox, type GalleryImage } from '../components/Lightbox';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { useOs } from '../os/OsContext';
import { externalLink } from '../utils/format';

export default function ArtStudio() {
  const { openApp } = useOs();
  const images: GalleryImage[] = projects
    .filter((project) => project.thumbnail)
    .map((project) => ({
      src: project.thumbnail as string,
      alt: `Still from the ${project.name} showreel`,
      caption: `${project.name}. Frame from the showreel video, not a standalone artwork file.`,
    }));
  const [index, setIndex] = useState<number | null>(null);
  const behance = profile.links.find((link) => link.id === 'behance');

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
          .filter((project) => project.thumbnail)
          .map((project, imageIndex) => (
            <figure key={project.id}>
              <button type="button" onClick={() => setIndex(imageIndex)}>
                <img src={project.thumbnail} alt={`Still from the ${project.name} showreel`} />
              </button>
              <figcaption>
                <strong>{project.name}</strong>
                <button type="button" onClick={() => openApp('project', project.id)}>
                  Open project
                </button>
              </figcaption>
            </figure>
          ))}
        <figure className="art-missing">
          <div>
            <strong>HazardFactory</strong>
            <p>The hosted poster frame is blank. The video is still in the archive.</p>
            <button type="button" onClick={() => openApp('project', 'hazard-factory')}>
              Open video
            </button>
          </div>
        </figure>
      </div>
      {index !== null && (
        <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
      )}
    </div>
  );
}
