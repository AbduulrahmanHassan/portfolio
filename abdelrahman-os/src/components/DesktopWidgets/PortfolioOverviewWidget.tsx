import { useState } from 'react';
import { categories, pickRandomProject, projects } from '../../content/catalog';
import type { AppId } from '../../data/types';

type Props = {
  openApp: (appId: AppId, projectId?: string) => void;
};

export function PortfolioOverviewWidget({ openApp }: Props) {
  const [spotlight] = useState(() => pickRandomProject());
  const categoryLabels = categories.filter((item) => item.id !== 'all').map((item) => item.label);

  return (
    <div className="widget-activity">
      <p>
        <strong>{projects.length}</strong> projects
      </p>
      <p className="muted">{categoryLabels.join(' · ')}</p>
      <p>
        Spotlight: <strong>{spotlight?.name ?? '—'}</strong>
      </p>
      {spotlight && (
        <button
          type="button"
          className="text-btn"
          data-widget-action
          onClick={() => openApp('project', pickRandomProject()?.id ?? spotlight.id)}
        >
          Open a random project
        </button>
      )}
    </div>
  );
}
