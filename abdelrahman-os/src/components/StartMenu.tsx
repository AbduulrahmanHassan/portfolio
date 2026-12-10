import { useEffect, useRef, useState } from 'react';
import { apps } from '../data/apps';
import { profile, socials } from '../content/catalog';
import { searchPortfolio, type SearchHit } from '../os/search';
import { BOOT_KEY } from '../os/settings';
import { useOs } from '../os/OsContext';
import { cx, externalLink } from '../utils/format';
import { Glyph } from './Icons';

export function StartMenu() {
  const { startOpen, setStartOpen, openApp } = useOs();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!startOpen) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [startOpen]);

  if (!startOpen) return null;

  const hits = searchPortfolio(query);
  const pinned = apps.filter((app) => app.pinned);
  const groups = ['Portfolio', 'System'] as const;

  function activate(hit: SearchHit) {
    if (hit.skillId) {
      sessionStorage.setItem('aos-skill', hit.skillId);
      window.dispatchEvent(new CustomEvent('aos-skill', { detail: hit.skillId }));
    }
    if (hit.projectId) {
      openApp('project', hit.projectId);
      return;
    }
    if (hit.href && !hit.appId) {
      if (hit.href.startsWith('mailto:') || hit.href.startsWith('tel:')) window.location.href = hit.href;
      else window.open(hit.href, '_blank', 'noopener,noreferrer');
      setStartOpen(false);
      return;
    }
    if (hit.appId) openApp(hit.appId);
  }

  return (
    <div className="start-menu" role="dialog" aria-label="Start menu">
      <header className="start-head">
        {profile.photo ? (
          <img className="start-photo" src={profile.photo} alt="" />
        ) : (
          <div className="monogram" aria-hidden="true">
            AH
          </div>
        )}
        <div>
          <strong>{profile.displayName}</strong>
          <p>{profile.title}</p>
        </div>
      </header>
      <form
        className="start-search"
        onSubmit={(event) => {
          event.preventDefault();
          if (hits[0]) activate(hits[0]);
        }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search applications, projects, skills"
          aria-label="Search the portfolio"
        />
      </form>
      {query.trim() ? (
        <div className="start-results">
          {hits.length === 0 && <p className="muted">No matches in the archive.</p>}
          {hits.map((hit) => (
            <button key={hit.id} type="button" className="start-hit" onClick={() => activate(hit)}>
              <span>{hit.group}</span>
              <strong>{hit.title}</strong>
              <small>{hit.subtitle}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="start-body">
          <section>
            <h3>Pinned</h3>
            <div className="start-pinned">
              {pinned.map((app) => (
                <button key={app.id} type="button" onClick={() => openApp(app.id)}>
                  <Glyph id={app.id} size={18} />
                  <span>{app.desktopLabel}</span>
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3>Applications</h3>
            {groups.map((group) => (
              <div key={group} className="start-group">
                <p>{group}</p>
                {apps
                  .filter((app) => app.listed && app.group === group)
                  .map((app) => (
                    <button key={app.id} type="button" onClick={() => openApp(app.id)}>
                      <Glyph id={app.id} size={16} />
                      <span>{app.title}</span>
                    </button>
                  ))}
              </div>
            ))}
          </section>
        </div>
      )}
      <footer className="start-foot">
        <button type="button" onClick={() => openApp('resume')}>
          Resume
        </button>
        <button type="button" onClick={() => openApp('contact')}>
          Contact
        </button>
        <button type="button" onClick={() => openApp('settings')}>
          Settings
        </button>
        <div className="start-links">
          {socials.links.slice(0, 3).map((link) => (
            <a key={link.id} href={link.href} {...externalLink}>
              {link.label}
            </a>
          ))}
        </div>
        <button type="button" className={cx('start-power')} onClick={() => setStartOpen(false)}>
          Close menu
        </button>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem(BOOT_KEY);
            window.location.reload();
          }}
        >
          Restart
        </button>
      </footer>
    </div>
  );
}
