import { projectById } from '../data/projects';
import { useOs } from '../os/OsContext';

export default function GameStudio() {
  const { openApp } = useOs();
  const game = projectById('subject-null');
  const hunt = projectById('hazard-hunt');
  if (!game) return null;

  return (
    <div className="game app-scroll">
      <article className="game-poster">
        <p className="kicker">Short title · February 2026</p>
        <h3>SUBJECT NULL</h3>
        <p className="game-quote">You are not escaping a facility; you are finding a way to let go.</p>
        <p>{game.summary}</p>
        <div className="game-modes" aria-label="Vision states named on the resume">
          {game.features.map((mode) => (
            <div key={mode}>
              <strong>{mode.replace(' vision state', '')}</strong>
              <span>Named on the resume. The mode is not described further.</span>
            </div>
          ))}
        </div>
        <p className="muted">{game.role}</p>
        <button type="button" className="text-btn" onClick={() => openApp('project', game.id)}>
          Open the record
        </button>
      </article>
      <aside className="game-side">
        <h3>Tools on the record</h3>
        <ul className="chips">
          {game.technologies.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <h3>Also in the archive</h3>
        {hunt && (
          <>
            <p>
              <strong>{hunt.name}</strong> is filed as a VR simulation. The resume also calls it scenario-based gameplay.
            </p>
            <button type="button" className="text-btn" onClick={() => openApp('project', hunt.id)}>
              Open Hazard Hunt
            </button>
          </>
        )}
        <p className="muted">
          Firefighting and driving stay in the XR Laboratory. They are training simulations, not listed as games.
        </p>
      </aside>
    </div>
  );
}
