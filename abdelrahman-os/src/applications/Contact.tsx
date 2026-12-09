import { profile } from '../data/profile';
import { useOs } from '../os/OsContext';
import { externalLink } from '../utils/format';

export default function Contact() {
  const { notify, openApp } = useOs();

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify('Copied.');
    } catch {
      notify('Copy is not available in this browser. Use the link instead.');
    }
  }

  return (
    <div className="contact app-scroll">
      <header>
        <p className="kicker">Channels</p>
        <h3>Contact</h3>
        <p>{profile.intro}</p>
      </header>
      <ul>
        {profile.emails.map((email) => (
          <li key={email.value}>
            <span>{email.label}</span>
            <a href={email.href}>{email.value}</a>
            <small>{email.source}</small>
            <button type="button" onClick={() => copy(email.value)}>
              Copy
            </button>
          </li>
        ))}
        <li>
          <span>{profile.phone.label}</span>
          <a href={profile.phone.href}>{profile.phone.value}</a>
          <small>Phone</small>
          <button type="button" onClick={() => copy(profile.phone.value)}>
            Copy
          </button>
        </li>
        <li>
          <span>{profile.whatsapp.label}</span>
          <a href={profile.whatsapp.href} {...externalLink}>
            WhatsApp
          </a>
          <small>wa.me</small>
          <button type="button" onClick={() => window.open(profile.whatsapp.href, '_blank', 'noopener,noreferrer')}>
            Open
          </button>
        </li>
        {profile.links.map((link) => (
          <li key={link.id}>
            <span>{link.label}</span>
            <a href={link.href} {...externalLink}>
              {link.href.replace(/^https?:\/\//, '')}
            </a>
            <small>External</small>
            <a href={link.href} {...externalLink}>
              Open
            </a>
          </li>
        ))}
      </ul>
      <button type="button" className="text-btn" onClick={() => openApp('resume')}>
        Open resume
      </button>
    </div>
  );
}
