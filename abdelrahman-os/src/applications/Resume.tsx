import { profile, resume } from '../content/catalog';

export default function Resume() {
  return (
    <div className="resume app-fill">
      <div className="resume-bar">
        <div>
          <strong>{resume.fileName}</strong>
          <p className="muted">The resume shipped with the portfolio. Name on the file: {profile.resumeName}.</p>
        </div>
        <a className="text-btn" href={resume.url} download={resume.fileName}>
          Download
        </a>
        <a className="text-btn" href={resume.url} target="_blank" rel="noreferrer">
          Open in a tab
        </a>
      </div>
      <iframe title="Abdelrahman Hassan resume" src={resume.url} />
    </div>
  );
}
