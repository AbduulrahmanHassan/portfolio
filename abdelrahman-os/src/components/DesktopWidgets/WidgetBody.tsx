import type { AppId } from '../../data/types';
import type { RecentEntry } from '../../os/recentActivity';
import type { WidgetId } from './widgetTypes';
import { ClockWidget } from './ClockWidget';
import { FeaturedWidget } from './FeaturedWidget';
import { PortfolioOverviewWidget } from './PortfolioOverviewWidget';
import { QuickLaunchWidget } from './QuickLaunchWidget';
import { RecentWidget } from './RecentWidget';

type Props = {
  id: WidgetId;
  recent: RecentEntry[];
  openApp: (appId: AppId, projectId?: string) => void;
};

export function WidgetBody({ id, recent, openApp }: Props) {
  if (id === 'clock') return <ClockWidget />;
  if (id === 'featured') return <FeaturedWidget openApp={openApp} />;
  if (id === 'recent') return <RecentWidget recent={recent} openApp={openApp} />;
  if (id === 'launch') return <QuickLaunchWidget openApp={openApp} />;
  return <PortfolioOverviewWidget openApp={openApp} />;
}
