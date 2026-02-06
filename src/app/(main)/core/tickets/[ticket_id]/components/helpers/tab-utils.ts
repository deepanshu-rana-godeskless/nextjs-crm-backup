import type { TicketDetails } from '../../types/ticket-details';

// Tab config and switching logic for ticket details page
export const TABS = [
  { key: 'child-ticket', label: 'Child Tickets', requiredCrmTypes: ['GoDeskless', 'other'], badge: (ticket?: any) => ticket?.visit_details?.length ?? 0 },
  { key: 'schedule-visit',label: 'Schedule Visit',requiredCrmTypes: ['GoDeskless'],
    exclude: (ticket?: TicketDetails) => {
      // Exclude if ticket type is Asset Replenish
      if (ticket?.ticket_type === 'Asset Replenish') return true;
      
      // Exclude if latitude or longitude are missing or empty
      const hasValidCoordinates = 
        ticket?.location_address?.latitude?.toString().trim() && 
        ticket?.location_address?.longitude?.toString().trim();
      
      return !hasValidCoordinates;
    },
    badge: null
  },
  { key: 'engage', label: 'Engage', requiredCrmTypes: ['GoDeskless'], badge: null },
  // { key: 'map', label: 'Map', requiredCrmTypes: ['GoDeskless'] },
  { key: 'activities', label: 'Activities', requiredCrmTypes: ['GoDeskless', 'other'], badge: null },
];

/**
 * Get visible tabs based on CRM type and ticket properties
 * crmType - The CRM type from localStorage.client_info.crm_type
 * ticket - The ticket details object used for conditional tab exclusion
 */
export function getVisibleTabs(crmType: string | undefined, ticket?: TicketDetails) {
  // Default to GoDeskless behavior if CRM type is undefined
  const effectiveCrmType = crmType || 'GoDeskless';

  return TABS.filter(tab =>{
    const crmTypeMatch =
      (tab.requiredCrmTypes.includes('GoDeskless') && effectiveCrmType === 'GoDeskless') ||
      (tab.requiredCrmTypes.includes('other') && effectiveCrmType !== 'GoDeskless');
    const notExcluded = typeof tab.exclude === 'function' ? !tab.exclude(ticket) : true;
    return crmTypeMatch && notExcluded;
  });
}

export function getTabLabel(key: string) {
  return TABS.find(tab => tab.key === key)?.label || '';
}

// Format badge count: cap at 99+ for counts over 99
export const formatBadgeCount = (count: number | null | undefined): string | number => {
  if (!count || count === 0) return 0;
  if (count > 99) return '99+';
  return count;
};