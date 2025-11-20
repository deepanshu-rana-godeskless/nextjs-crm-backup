
import { fetchApi } from '@/lib/api-utils';
import type { TicketDetailsResponse } from '../types/ticket-details';

/**
 * Fetch ticket details by ticketId
 * @param token Bearer token for authentication
 * @param ticketId Ticket ID to fetch details for
 * @param cookies Optional cookies string
 */
export async function getTicketDetails(
	token: string,
	ticketId: number | string,
	cookies?: string
): Promise<TicketDetailsResponse> {
	return fetchApi({
		endpoint: `/api/admin/ticket/${ticketId}/`,
		token,
		method: 'GET',
		cookies,
	});
}
