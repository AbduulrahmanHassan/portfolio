import { projectsIn } from '../content/catalog';
import { useOs } from '../os/OsContext';

export default function GameStudio() {
  const { openApp } = useOs();
  const games = [...projectsIn('game'), ...projectsIn('2d')].filter(
    (project, index, list) => list.findIndex((item) => item.id === project.id) === index,
  );
  const twod = games.filter((project) => project.categories.includes('2d'));
  const game = games.find((item) => item.featured) ?? games.find((item) => !item.categories.includes('2d')) ?? games[0];
  if (!game) {
    return (
      <div className="game app-scroll">
        <p>Game projects will appear here when they are added.</p>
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
                <strong>{mode.replace(/ vision state$/i, '')}</strong>
              </div>
            ))}
          </div>
        )}
        {game.role && <p className="muted">{game.role}</p>}
        <button type="button" className="text-btn" onClick={() => openApp('project', game.id)}>
          Open project
        </button>
      </article>
      <aside className="game-side">
        {game.technologies.length > 0 && (
          <>
            <h3>Tools</h3>
            <ul className="chips">
              {game.technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </>
        )}
        {twod.length > 0 && (
          <>
            <h3>2D games</h3>
            <div className="link-row">
              {twod.map((item) => (
                <button key={item.id} type="button" onClick={() => openApp('project', item.id)}>
                  {item.name}
                </button>
              ))}
            </div>
          </>
        )}
        {games.filter((item) => item.id !== game.id && !item.categories.includes('2d')).length > 0 && (
          <>
            <h3>Other games</h3>
            <div className="link-row">
              {games
                .filter((item) => item.id !== game.id && !item.categories.includes('2d'))
                .map((item) => (
                  <button key={item.id} type="button" onClick={() => openApp('project', item.id)}>
                    {item.name}
                  </button>
                ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
