import { useState } from 'react';
import { ProjectStill } from '../projectCovers/ProjectStill';
import { pickRandomProject } from '../../content/catalog';
import type { AppId } from '../../data/types';

type Props = {
  openApp: (appId: AppId, projectId?: string) => void;
};

export function FeaturedWidget({ openApp }: Props) {
  const [featured] = useState(() => pickRandomProject());
  if (!featured) return <p className="muted">No featured project yet.</p>;

  return (
    <div className="widget-featured">
      {(featured.thumbnail || featured.illustration) && <ProjectStill project={featured} compact />}
      <strong>{featured.name}</strong>
      <p>{featured.summary}</p>
      <button type="button" className="text-btn" data-widget-action onClick={() => openApp('project', featured.id)}>
        Open project
      </button>
    </div>
  );
}
