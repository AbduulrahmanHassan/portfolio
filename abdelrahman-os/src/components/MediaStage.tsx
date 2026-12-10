import { useState } from 'react';
import type { Project } from '../data/types';
import { useOs } from '../os/OsContext';
import { formatDuration, vimeoEmbed, youtubeEmbed } from '../utils/format';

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

  if (video.kind === 'file') {
    return (
      <div className="media-stage" style={{ aspectRatio: String(video.aspect) }}>
        <video
          src={video.src}
          poster={video.poster || project.thumbnail}
          controls
          playsInline
          preload="metadata"
          onPlay={() => markPlayed(project.id)}
        />
      </div>
    );
  }

  const length = video.duration ? ` · ${formatDuration(video.duration)}` : '';
  const embed =
    video.kind === 'youtube'
      ? youtubeEmbed(video.youtubeId, true)
      : vimeoEmbed(video.vimeoId, video.hash, true);

  return (
    <div className="media-stage" style={{ aspectRatio: String(video.aspect) }}>
      {playing && (
        <iframe
          className={ready ? 'is-ready' : undefined}
          src={embed}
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
        {!playing && <span className="media-play">Play footage{length}</span>}
      </button>
    </div>
  );
}
