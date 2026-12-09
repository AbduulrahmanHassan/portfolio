import { projects, projectsIn } from '../content/catalog';
import { useOs } from '../os/OsContext';

export default function GameStudio() {
  const { openApp } = useOs();
  const games = projectsIn('game');
  const game = games.find((item) => item.featured) ?? games[0];
  const gameplaySims = projects.filter(
    (item) => item.categories.includes('simulation') && /gameplay/i.test(`${item.summary} ${item.features.join(' ')}`),
  );
  if (!game) {
    return (
      <div className="game app-scroll">
        <p>No game projects are in the archive yet. Add one in src/data/projects.ts with category "game".</p>
      </div>
    );
  }

  return (
    <div className="game app-scroll">
      <article className="game-poster">
        <p className="kicker">{[game.status, game.period].filter(Boolean).join(' · ') || 'Game'}</p>
        <h3>{game.name}</h3>
        {game.quote && <p className="game-quote">{game.quote}</p>}
        <p>{game.summary}</p>
        {game.features.length > 0 && (
          <div className="game-modes">
            {game.features.map((mode) => (
              <div key={mode}>
                <strong>{mode.replace(' vision state', '')}</strong>
                {mode.includes('vision state') && <span>Named on the resume. The mode is not described further.</span>}
              </div>
            ))}
          </div>
        )}
        {game.role && <p className="muted">{game.role}</p>}
        <button type="button" className="text-btn" onClick={() => openApp('project', game.id)}>
          Open the record
        </button>
      </article>
      <aside className="game-side">
        {game.technologies.length > 0 && (
          <>
            <h3>Tools on the record</h3>
            <ul className="chips">
              {game.technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </>
        )}
        {games.length > 1 && (
          <>
            <h3>Other games</h3>
            <div className="link-row">
              {games
                .filter((item) => item.id !== game.id)
                .map((item) => (
                  <button key={item.id} type="button" onClick={() => openApp('project', item.id)}>
                    {item.name}
                  </button>
                ))}
            </div>
          </>
        )}
        {gameplaySims.length > 0 && (
          <>
            <h3>Also in the archive</h3>
            {gameplaySims.map((item) => (
              <p key={item.id}>
                <strong>{item.name}</strong> is filed as a simulation. Its write-up also mentions gameplay.
                <button type="button" className="text-btn" onClick={() => openApp('project', item.id)}>
                  Open {item.name}
                </button>
              </p>
            ))}
          </>
        )}
      </aside>
    </div>
  );
}
