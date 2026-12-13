import type { AppId } from '../../data/types';

const SHORTCUTS: { label: string; appId: AppId }[] = [
  { label: 'My Projects', appId: 'projects' },
  { label: 'XR Laboratory', appId: 'xr' },
  { label: 'Game Studio', appId: 'games' },
  { label: 'Art Studio', appId: 'art' },
  { label: 'My Resume', appId: 'resume' },
  { label: 'Contact', appId: 'contact' },
];

type Props = {
  openApp: (appId: AppId, projectId?: string) => void;
};

export function QuickLaunchWidget({ openApp }: Props) {
  return (
    <div className="widget-launch">
      {SHORTCUTS.map((item) => (
        <button key={item.appId} type="button" className="text-btn" data-widget-action onClick={() => openApp(item.appId)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
