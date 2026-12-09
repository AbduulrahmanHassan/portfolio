import { profile, socials } from '../content/catalog';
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
        {socials.emails.map((email) => (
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
          <span>{socials.phone.label}</span>
          <a href={socials.phone.href}>{socials.phone.value}</a>
          <small>Phone</small>
          <button type="button" onClick={() => copy(socials.phone.value)}>
            Copy
          </button>
        </li>
        <li>
          <span>{socials.whatsapp.label}</span>
          <a href={socials.whatsapp.href} {...externalLink}>
            WhatsApp
          </a>
          <small>wa.me</small>
          <button type="button" onClick={() => window.open(socials.whatsapp.href, '_blank', 'noopener,noreferrer')}>
            Open
          </button>
        </li>
        {socials.links.map((link) => (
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
