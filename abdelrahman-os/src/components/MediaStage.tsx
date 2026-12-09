import { useState } from 'react';
import type { Project } from '../data/types';
import { useOs } from '../os/OsContext';
import { formatDuration, vimeoEmbed } from '../utils/format';

export function MediaStage({ project }: { project: Project }) {
  const { markPlayed } = useOs();
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const video = project.video;

  if (!video) {
    return (
      <div className="media-stage is-empty">
        <p>No video is stored for this project.</p>
      </div>
    );
  }

  return (
    <div className="media-stage" style={{ aspectRatio: String(video.aspect) }}>
      {playing && (
        <iframe
          className={ready ? 'is-ready' : undefined}
          src={vimeoEmbed(video.vimeoId, video.hash, true)}
          title={`${project.name} footage`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          onLoad={() => setReady(true)}
        />
      )}
      <button
        type="button"
        className={playing ? 'media-poster is-under' : 'media-poster'}
        tabIndex={playing ? -1 : 0}
        aria-hidden={playing}
        onClick={() => {
          setPlaying(true);
          markPlayed(project.id);
        }}
      >
        {project.thumbnail ? (
          <img src={project.thumbnail} alt="" />
        ) : (
          <span className="media-blank">{project.showreelTitle || project.name}</span>
        )}
        {!playing && <span className="media-play">Play footage · {formatDuration(video.duration)}</span>}
      </button>
    </div>
  );
}
