import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useOs } from '../os/OsContext';
import {
  clearNotifications,
  dismissNotification,
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  unreadCount,
  type CenterNotice,
} from '../os/notificationStore';
import { themes } from '../os/themes';
import { cx } from '../utils/format';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NotificationTrayButton({ open, onOpenChange }: Props) {
  const [count, setCount] = useState(() => unreadCount());
  useEffect(() => {
    const refresh = () => setCount(unreadCount());
    window.addEventListener('aos-notifications', refresh);
    return () => window.removeEventListener('aos-notifications', refresh);
  }, []);

  return (
    <button
      type="button"
      className={cx('task-sound task-bell', open && 'is-on')}
      aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
      aria-expanded={open}
      onClick={() => onOpenChange(!open)}
    >
      <Bell size={16} />
      {count > 0 && <i className="task-bell-count">{count > 9 ? '9+' : count}</i>}
    </button>
  );
}

export function NotificationCenter({ open, onOpenChange }: Props) {
  const { openApp, settings, patchSettings, setQuickOpen } = useOs();
  const [items, setItems] = useState<CenterNotice[]>(() => loadNotifications());

  useEffect(() => {
    const refresh = () => setItems(loadNotifications());
    window.addEventListener('aos-notifications', refresh);
    return () => window.removeEventListener('aos-notifications', refresh);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="notice-center" role="dialog" aria-label="Notification center">
      <header className="notice-center-head">
        <div>
          <p className="kicker">Notifications</p>
          <strong>{unreadCount(items)} unread</strong>
        </div>
        <div className="notice-center-actions">
          <button type="button" className="text-btn" onClick={() => setItems(markAllNotificationsRead())}>
            Mark all read
          </button>
          <button type="button" className="text-btn" onClick={() => setItems(clearNotifications())}>
            Clear all
          </button>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)}>
            ×
          </button>
        </div>
      </header>

      <div className="notice-center-quick">
        <p className="kicker">Quick settings</p>
        <div className="quick-swatches theme-quick">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={cx('swatch', settings.theme === theme.id && 'is-on')}
              aria-label={theme.label}
              title={theme.label}
              style={{ background: `linear-gradient(135deg, ${theme.swatches[0]}, ${theme.swatches[1]})` }}
              onClick={() => patchSettings({ theme: theme.id }, `Theme: ${theme.label}.`)}
            />
          ))}
        </div>
        <div className="quick-row">
          <span>Sound</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.sound}
            className={cx('switch', settings.sound && 'is-on')}
            onClick={() => patchSettings({ sound: !settings.sound }, settings.sound ? 'Sound is off.' : 'Sound is on.')}
          >
            <i />
          </button>
        </div>
        <div className="quick-row">
          <span>Screensaver</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.screensaverEnabled}
            className={cx('switch', settings.screensaverEnabled && 'is-on')}
            onClick={() =>
              patchSettings(
                { screensaverEnabled: !settings.screensaverEnabled },
                settings.screensaverEnabled ? 'Screensaver off.' : 'Screensaver on.',
              )
            }
          >
            <i />
          </button>
        </div>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            onOpenChange(false);
            setQuickOpen(false);
            openApp('settings');
          }}
        >
          Open Settings
        </button>
      </div>

      <ul className="notice-center-list">
        {!items.length && <li className="muted">No notifications yet.</li>}
        {items.map((item) => (
          <li key={item.id} className={cx(!item.read && 'is-unread')}>
            <button
              type="button"
              className="notice-center-item"
              onClick={() => {
                setItems(markNotificationRead(item.id));
                if (item.projectId) openApp('project', item.projectId);
                else if (item.appId) openApp(item.appId as 'about');
              }}
            >
              <span className="kicker">{item.category}</span>
              <strong>{item.title}</strong>
              <p>{item.message}</p>
              <small>{new Date(item.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
            </button>
            <button type="button" aria-label="Dismiss" onClick={() => setItems(dismissNotification(item.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
