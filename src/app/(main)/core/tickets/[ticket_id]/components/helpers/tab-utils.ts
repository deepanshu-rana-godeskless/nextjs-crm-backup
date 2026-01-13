// Tab config and switching logic for ticket details page
export const TABS = [
  { key: 'child-ticket', label: 'Child Tickets', requiredCrmTypes: ['GoDeskless', 'other'] },
  { key: 'schedule-visit', label: 'Schedule Visit', requiredCrmTypes: ['GoDeskless'] },
  { key: 'engage', label: 'Engage', requiredCrmTypes: ['GoDeskless'] },
  { key: 'map', label: 'Map', requiredCrmTypes: ['GoDeskless'] },
  { key: 'activities', label: 'Activities', requiredCrmTypes: ['GoDeskless', 'other'] },
];

/**
 * Get visible tabs based on CRM type
 * crmType - The CRM type from localStorage.client_info.crm_type
 * returns Filtered array of tabs visible for the given CRM type
 */
export function getVisibleTabs(crmType: string | undefined) {
  // Default to GoDeskless behavior if CRM type is undefined
  const effectiveCrmType = crmType || 'GoDeskless';
  
  return TABS.filter(tab => 
    tab.requiredCrmTypes.includes('GoDeskless') && effectiveCrmType === 'GoDeskless' ||
    tab.requiredCrmTypes.includes('other') && effectiveCrmType !== 'GoDeskless'
  );
}

export function getTabLabel(key: string) {
  return TABS.find(tab => tab.key === key)?.label || '';
}