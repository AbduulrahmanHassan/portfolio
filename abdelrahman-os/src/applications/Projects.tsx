import { useMemo, useState } from 'react';
import { categories } from '../data/projects';
import { projects } from '../data/projects';
import type { CategoryId } from '../data/types';
import { useOs } from '../os/OsContext';
import { categoryLabel, cx } from '../utils/format';

export default function Projects() {
  const { openApp } = useOs();
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');
  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => project.categories.includes(filter))),
    [filter],
  );
  const [featured, ...rest] = visible;

  return (
    <div className="proj app-fill">
      <aside className="proj-filters" aria-label="Project categories">
        {categories.map((category) => {
          const categoryId = category.id;
          const count =
            categoryId === 'all'
              ? projects.length
              : projects.filter((project) => project.categories.includes(categoryId)).length;
          return (
            <button
              key={category.id}
              type="button"
              className={cx(filter === category.id && 'is-on')}
              aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
            >
              <span>{category.label}</span>
              <small>{count}</small>
            </button>
          );
        })}
      </aside>
      <div className="proj-main">
        {!featured && <p className="muted">Nothing in this category is archived.</p>}
        {featured && (
          <button type="button" className="proj-feature" onClick={() => openApp('project', featured.id)}>
            <div className="proj-still">
              {featured.thumbnail ? <img src={featured.thumbnail} alt="" /> : <span>{featured.name}</span>}
            </div>
            <div>
              <p className="kicker">{featured.categories.map(categoryLabel).join(' · ')}</p>
              <h3>{featured.name}</h3>
              {featured.showreelTitle && featured.showreelTitle !== featured.name && (
                <p className="muted">Showreel title: {featured.showreelTitle}</p>
              )}
              <p>{featured.summary}</p>
              <ul className="chips">
                {(featured.technologies.length ? featured.technologies : ['Tools not stated']).map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </button>
        )}
        <div className="proj-list">
          {rest.map((project) => (
            <button key={project.id} type="button" className="proj-row" onClick={() => openApp('project', project.id)}>
              <div className="proj-still sm">
                {project.thumbnail ? <img src={project.thumbnail} alt="" /> : <span>No still</span>}
              </div>
              <div>
                <strong>{project.name}</strong>
                <p>{project.summary}</p>
                <small>{project.categories.map(categoryLabel).join(' · ')}</small>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
