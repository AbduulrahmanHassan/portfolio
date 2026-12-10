import { profile, resume } from '../content/catalog';

export default function Resume() {
  const src = `${resume.url}?v=${resume.cacheKey}`;
  return (
    <div className="resume app-fill">
      <div className="resume-bar">
        <div>
          <strong>{resume.fileName}</strong>
          <p className="muted">
            {profile.displayName} · {profile.title}
          </p>
        </div>
        <a className="text-btn" href={src} download={resume.fileName}>
          Download
        </a>
        <a className="text-btn" href={src} target="_blank" rel="noreferrer">
          Open in a tab
        </a>
      </div>
      <iframe title="Abdelrahman Hassan resume" src={src} />
    </div>
  );
}
