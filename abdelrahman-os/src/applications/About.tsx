import { education, profile } from '../content/catalog';

export default function About() {
  const schools = education;
  return (
    <div className="about app-scroll">
      <aside className="about-id">
        {profile.photo ? (
          <div className="about-photo-frame">
            <img className="about-photo" src={profile.photo} alt={profile.displayName} />
          </div>
        ) : (
          <div className="monogram lg" aria-hidden="true">
            AH
          </div>
        )}
        <h3>{profile.displayName}</h3>
        <p className="about-title">{profile.title}</p>
        <p className="muted">{profile.siteRole}</p>
        <dl>
          <div>
            <dt>Resume name</dt>
            <dd>{profile.resumeName}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Nationality</dt>
            <dd>{profile.nationality}</dd>
          </div>
          <div>
            <dt>Born</dt>
            <dd>{profile.birth}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              {profile.status}
              <small>{profile.statusNote}</small>
            </dd>
          </div>
        </dl>
      </aside>
      <div className="about-main">
        <section>
          <h3>Introduction</h3>
          <p>{profile.intro}</p>
        </section>
        <section>
          <h3>Biography</h3>
          <p>{profile.about}</p>
        </section>
        <section>
          <h3>Education</h3>
          <div className="about-edu">
            {schools.map((school) => (
              <article key={school.id}>
                <p className="kicker">{school.period}</p>
                <h4>{school.title}</h4>
                <p>
                  {school.organization} · {school.place}
                </p>
                <p className="muted">{school.summary}</p>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h3>Focus</h3>
          <ul className="chips">
            {profile.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
            <li>Unity</li>
            <li>C#</li>
            <li>Vuforia</li>
          </ul>
          <p className="muted">
            Interests come from the portfolio introduction. Unity, C#, and Vuforia are named in the biography or on the
            project entries.
          </p>
        </section>
      </div>
    </div>
  );
}
