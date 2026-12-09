import { useOs } from '../os/OsContext';

export function Notifications() {
  const { notices, dismissNotice } = useOs();
  if (!notices.length) return null;
  return (
    <div className="notes" aria-live="polite">
      {notices.map((notice) => (
        <button key={notice.id} type="button" className="note" onClick={() => dismissNotice(notice.id)}>
          {notice.text}
        </button>
      ))}
    </div>
  );
}
