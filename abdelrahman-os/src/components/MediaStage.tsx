import { useState } from 'react';
import type { Project } from '../data/types';
import { useOs } from '../os/OsContext';
import { formatDuration, vimeoEmbed, youtubeEmbed } from '../utils/format';

const walkthroughs: Record<string, string[]> = {
  dvi: ['/assets/projects/dvi-walkthrough.mp4'],
  'electrical-hazards': Array.from({ length: 7 }, (_, i) => `/assets/projects/electric-full-0${i}.mp4`),
};

function TrailerPlayer({ project, trailer, parts, onPlay }: {
  project: Project;
  trailer: string;
  parts: string[];
  onPlay: () => void;
}) {
  const [part, setPart] = useState(-1);
  const full = part >= 0;
  return (
    <div style={{ minWidth: 0 }}>
      <div className="media-stage" style={{ aspectRatio: '16 / 9' }}>
        <video
          key={part}
          src={full ? parts[part] : trailer}
          aria-label={project.name + (full ? ' full video' : ' trailer')}
          poster={full ? undefined : project.cover || project.thumbnail}
          controls playsInline preload="metadata" autoPlay={full}
          onPlay={onPlay}
          onEnded={() => { if (full && part + 1 < parts.length) setPart(part + 1); }}
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={() => setPart(full ? -1 : 0)}
          style={{ background: '#ffbf47', color: '#101723', padding: '9px 15px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>
          {full ? 'Back to Trailer' : '▶ Watch Full Video'}
        </button>
        {full && parts.length > 1 && (
          <select aria-label="Video chapter" value={part} onChange={e => setPart(Number(e.target.value))}
            style={{ background: '#162235', color: 'white', padding: 7, borderRadius: 6 }}>
            {parts.map((src, i) => <option key={src} value={i}>Chapter {i + 1} of {parts.length}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}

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
    const parts = walkthroughs[project.id];
    if (parts && video.src.endsWith('-trailer.mp4')) {
      return <TrailerPlayer key={project.id} project={project} trailer={video.src} parts={parts} onPlay={() => markPlayed(project.id)} />;
    }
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
