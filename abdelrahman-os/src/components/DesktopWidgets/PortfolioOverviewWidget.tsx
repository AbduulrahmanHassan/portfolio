import { categories, projects } from '../../content/catalog';
import type { AppId } from '../../data/types';

type Props = {
  openApp: (appId: AppId, projectId?: string) => void;
};

export function PortfolioOverviewWidget({ openApp }: Props) {
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const categoryLabels = categories.filter((item) => item.id !== 'all').map((item) => item.label);

  return (
    <div className="widget-activity">
      <p>
        <strong>{projects.length}</strong> projects
      </p>
      <p className="muted">{categoryLabels.join(' · ')}</p>
      <p>
        Featured: <strong>{featured?.name ?? '—'}</strong>
      </p>
      {featured && (
        <button type="button" className="text-btn" data-widget-action onClick={() => openApp('project', featured.id)}>
          Open featured
        </button>
      )}
    </div>
  );
}
