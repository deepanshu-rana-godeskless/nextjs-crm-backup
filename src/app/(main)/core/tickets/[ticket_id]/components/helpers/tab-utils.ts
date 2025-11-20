// Tab config and switching logic for ticket details page
export const TABS = [
  { key: 'schedule-visit', label: 'Schedule Visit' },
  { key: 'child-ticket', label: 'Child Tickets' },
  { key: 'engage', label: 'Engage' },
  { key: 'map', label: 'Map' },
  { key: 'activities', label: 'Activities' },
];

export function getTabLabel(key: string) {
  return TABS.find(tab => tab.key === key)?.label || '';
}
