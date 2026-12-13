import type { AppId } from '../../data/types';
import type { RecentEntry } from '../../os/recentActivity';

type Props = {
  recent: RecentEntry[];
  openApp: (appId: AppId, projectId?: string) => void;
};

export function RecentWidget({ recent, openApp }: Props) {
  if (!recent.length) return <p className="muted">Open an app or project to fill this list.</p>;

  return (
    <ul className="widget-list">
      {recent.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <button
            type="button"
            data-widget-action
            onClick={() => (item.kind === 'project' ? openApp('project', item.id) : openApp(item.id as AppId))}
          >
            {item.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
