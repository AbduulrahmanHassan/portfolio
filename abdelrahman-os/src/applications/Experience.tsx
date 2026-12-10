import { certificates, profile, projectById, timeline } from '../content/catalog';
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
        {timeline.map((item) => (
          <li key={item.id}>
            <span>{item.period}</span>
            <article>
              <p className="kicker">{item.kind}</p>
              <h3>{item.title}</h3>
              <p>
                {item.organization} · {item.place}
              </p>
              <p>{item.summary}</p>
              {(item.points ?? []).map((point) => (
                <p key={point} className="muted">
                  {point}
                </p>
              ))}
              {(item.organizations ?? []).length > 0 && (
                <div className="exp-orgs">
                  <p className="kicker">Training programs involving</p>
                  <ul>
                    {item.organizations?.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                  <p className="muted">
                    These organizations appear as employee training audiences for the work, not as employers.
                  </p>
                </div>
              )}
              {(item.projectIds ?? []).length > 0 && (
                <div className="link-row">
                  {(item.projectIds ?? []).map((id) => {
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
      {certificates.length > 0 && (
        <section>
          <h3>Certificates</h3>
          {certificates.map((item) => (
            <article key={item.id}>
              <h3>{item.name}</h3>
              <p>{[item.issuer, item.period].filter(Boolean).join(' · ')}</p>
              {item.note && <p className="muted">{item.note}</p>}
              {item.file && (
                <a href={item.file} target="_blank" rel="noreferrer">
                  Open file
                </a>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
