/**
 *Dashboard Services
 * All API calls for the default dashboard page
 */
import { fetchApi } from '@/lib/api-utils';
import type { TicketVisitCountResponse, GetTicketVisitCountRequest } from '../types/dashboard';

export const defaultDashboardServices = {
  // 1. Get Timezones
  getTimezones: (token: string) =>
    fetchApi({ endpoint: '/api/timezone/', token }),

  // 2. Get User Access Permission
  getUserAccessPermission: (token: string) =>
    fetchApi({ endpoint: '/api/admin/user_access_permission/v2/', token }),

  // 3. Get Steps Status
  getStepsStatus: (token: string) =>
    fetchApi({ endpoint: '/api/admin/steps_status/', token }),

  // 4. Validate Token (POST)
  validateToken: (token: string) =>
    fetchApi({ endpoint: '/api/validate/token/', token, method: 'POST', body: { token } }),

  // 5. Get Login Status
  getLoginStatus: (token: string) =>
    fetchApi({ endpoint: '/api/login/status/', token }),

  // 6. Get Dashboard Analytics (POST, empty from_date/to_date)
  getDashboardAnalytics: (token: string) =>
    fetchApi({ endpoint: '/api/admin/analytics/dashboard/count/', token, method: 'POST', body: { from_date: '', to_date: '' } }),

  // 7. Get Language List
  getLanguageList: (token: string) =>
    fetchApi({ endpoint: '/api/language_list/', token }),

  // 8. Get Logged In Users (POST, paginated, with search)
  getLoggedInUsers: (token: string, page: number, searchText: string) => {
    return fetchApi({
      endpoint: `/api/admin/login/users/?page=${page}`,
      token,
      method: 'POST',
      body: { search_text: searchText },
    });
  },

  // 9. Get Utilization Details (POST, paginated, category, with search)
  getUtilizationDetails: (token: string, page: number, category: string) => {
    // Always send only { category } as payload
    return fetchApi({
      endpoint: `/api/service/utilization/?page=${page}`,
      token,
      method: 'POST',
      body: { category },
    });
  },

  // 10. Get Tickets & Visits Count (POST)
  getTicketsVisitsCount: (token: string, payload: GetTicketVisitCountRequest) =>
    fetchApi<TicketVisitCountResponse>({
      endpoint: '/api/get/tickets/visits/count/',
      token,
      method: 'POST',
      body: payload,
    }),
};
