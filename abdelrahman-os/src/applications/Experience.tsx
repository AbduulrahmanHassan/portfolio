import { experience } from '../data/experience';
import { projectById } from '../data/projects';
import { profile } from '../data/profile';
import { useOs } from '../os/OsContext';

export default function Experience() {
  const { openApp } = useOs();
  return (
    <div className="exp app-scroll">
      <header>
        <p className="kicker">Dossier</p>
        <h3>{profile.displayName}</h3>
        <p>
          {profile.location}. Status on the resume: {profile.status}. {profile.statusNote}
        </p>
      </header>
      <ol className="exp-timeline">
        {experience.map((item) => (
          <li key={item.id}>
            <span>{item.period}</span>
            <article>
              <p className="kicker">{item.kind}</p>
              <h3>{item.title}</h3>
              <p>
                {item.organization} · {item.place}
              </p>
              <p>{item.summary}</p>
              {item.points.map((point) => (
                <p key={point} className="muted">
                  {point}
                </p>
              ))}
              {item.projectIds.length > 0 && (
                <div className="link-row">
                  {item.projectIds.map((id) => {
                    const project = projectById(id);
                    if (!project) return null;
                    return (
                      <button key={id} type="button" onClick={() => openApp('project', id)}>
                        {project.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
