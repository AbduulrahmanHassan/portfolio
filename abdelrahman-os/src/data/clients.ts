/** Standardized public display names for selected clients / partner organizations. */
export const selectedClients = [
  'General Motors',
  'Danone',
  'Nestlé',
  'Cairo Petroleum',
  'Amazon',
  "L'Oréal",
  'Weatherford',
  'Coca-Cola',
] as const;

export type SelectedClient = (typeof selectedClients)[number];
