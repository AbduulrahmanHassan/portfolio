import { profile, RESUME_FILE, RESUME_URL } from '../data/profile';

export default function Resume() {
  return (
    <div className="resume app-fill">
      <div className="resume-bar">
        <div>
          <strong>{RESUME_FILE}</strong>
          <p className="muted">The resume shipped with the portfolio. Name on the file: {profile.resumeName}.</p>
        </div>
        <a className="text-btn" href={RESUME_URL} download={RESUME_FILE}>
          Download
        </a>
        <a className="text-btn" href={RESUME_URL} target="_blank" rel="noreferrer">
          Open in a tab
        </a>
      </div>
      <iframe title="Abdelrahman Hassan resume" src={RESUME_URL} />
    </div>
  );
}
