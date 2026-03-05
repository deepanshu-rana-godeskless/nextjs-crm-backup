/**
 * Calendar Services
 * All API calls for the calendar page
 */

import { fetchApi } from '@/lib/api-utils';
import type { FRListPayload, TicketsVisitsDataPayload, ScheduleVisitPayload } from '../types/calendar';

export const calendarServices = {
  /**
   * Fetch dropdown data (groups, locations, skills, etc.)
   * GET /api/v2/admin/ticket_dropdown/
   */
  getTicketDropdown: (token: string) =>
    fetchApi({ endpoint: '/api/v2/admin/ticket_dropdown/', token }),

  /**
   * Fetch user access permissions
   * GET /api/admin/user_access_permission/v2/
   */
  getUserAccessPermissions: (token: string) =>
    fetchApi({ endpoint: '/api/admin/user_access_permission/v2/', token }),

  /**
   * Fetch field rep list with visits for calendar display
   * POST /api/FR/list/
   */
  getFRList: (token: string, payload: FRListPayload) =>
    fetchApi({ endpoint: '/api/FR/list/', token, method: 'POST', body: payload }),

  /**
   * Fetch overview data: counts + upcoming visits + unassigned tickets
   * POST /api/get/tickets/visits/data/
   */
  getTicketsVisitsData: (token: string, payload: TicketsVisitsDataPayload) =>
    fetchApi({ endpoint: '/api/get/tickets/visits/data/', token, method: 'POST', body: payload }),

  /**
   * Schedule a visit by assigning an unassigned ticket to a field agent
   * POST /api/admin/schedule_visit/
   */
  scheduleVisit: (token: string, payload: ScheduleVisitPayload) =>
    fetchApi({ endpoint: '/api/admin/schedule_visit/', token, method: 'POST', body: payload }),
};
