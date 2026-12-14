import type { Project } from '../../data/schema';
import { RadarCover } from './RadarCover';

type Props = {
  project: Project;
  compact?: boolean;
  className?: string;
};

export function ProjectStill({ project, compact, className }: Props) {
  if (project.illustration === 'radar-scan') {
    return <RadarCover className={className} compact={compact} />;
  }
  if (project.thumbnail) {
    return <img className={className} src={project.thumbnail} alt="" />;
  }
  return <span>{project.name}</span>;
}
