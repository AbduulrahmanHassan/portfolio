import { projectsIn } from '../content/catalog';
import { useOs } from '../os/OsContext';

export default function GameStudio() {
  const { openApp } = useOs();
  const games = [...projectsIn('game'), ...projectsIn('2d')].filter(
    (project, index, list) => list.findIndex((item) => item.id === project.id) === index,
  );

  if (!games.length) {
    return (
      <div className="game app-scroll">
        <p>Game projects will appear here when they are added.</p>
      </div>
    );
  }

  return (
    <div className="game app-scroll game-library">
      <header className="game-library-head">
        <p className="kicker">Library</p>
        <h3>Game projects</h3>
        <p className="muted">Jam titles and gameplay work from Abdelrahman’s portfolio.</p>
      </header>
      <div className="game-library-grid">
        {games.map((game) => (
          <article key={game.id} className="game-card">
            {game.thumbnail ? <img src={game.thumbnail} alt="" /> : <div className="game-card-fallback" aria-hidden />}
            <div className="game-card-body">
              <p className="kicker">
                {[game.categories.includes('2d') ? '2D' : 'Game', game.period, game.status].filter(Boolean).join(' · ')}
              </p>
              <h4>{game.name}</h4>
              <p>{game.summary}</p>
              <button type="button" className="text-btn" onClick={() => openApp('project', game.id)}>
                Open project
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
