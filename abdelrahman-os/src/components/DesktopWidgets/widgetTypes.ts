export type WidgetId = 'clock' | 'featured' | 'recent' | 'launch' | 'activity';

export type WidgetInstance = {
  id: WidgetId;
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
};

export type WidgetMeta = {
  title: string;
  description: string;
  minW: number;
  minH: number;
  defaultW: number;
  defaultH: number;
};
