import { useEffect, useState } from 'react';
import { projectById } from '../content/catalog';
import { skillGroups, skills } from '../data/skills';
import { useOs } from '../os/OsContext';
import { cx } from '../utils/format';

export default function Skills() {
  const { openApp } = useOs();
  const [selectedId, setSelectedId] = useState(skills[0]?.id ?? '');
  const selected = skills.find((skill) => skill.id === selectedId) ?? skills[0];

  useEffect(() => {
    const stored = sessionStorage.getItem('aos-skill');
    if (stored && skills.some((skill) => skill.id === stored)) setSelectedId(stored);
    const onPick = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (id && skills.some((skill) => skill.id === id)) setSelectedId(id);
    };
    window.addEventListener('aos-skill', onPick);
    return () => window.removeEventListener('aos-skill', onPick);
  }, []);

  return (
    <div className="skills app-fill">
      <div className="skills-groups">
        {skillGroups.map((group) => (
          <section key={group}>
            <h3>{group}</h3>
            {skills
              .filter((skill) => skill.group === group)
              .map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  className={cx(skill.id === selected?.id && 'is-on')}
                  aria-pressed={skill.id === selected?.id}
                  onClick={() => setSelectedId(skill.id)}
                >
                  {skill.name}
                </button>
              ))}
          </section>
        ))}
      </div>
      {selected && (
        <aside className="skills-detail">
          <p className="kicker">{selected.source}</p>
          <h3>{selected.name}</h3>
          <p>{selected.note}</p>
          <p className="muted">No proficiency percentages are listed in the source, so none are shown here.</p>
          {selected.projectIds.length > 0 && (
            <div className="link-row">
              {selected.projectIds.map((id) => {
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
        </aside>
      )}
    </div>
  );
}
