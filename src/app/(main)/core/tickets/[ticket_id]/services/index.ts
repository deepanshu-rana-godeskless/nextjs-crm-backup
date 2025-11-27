
import { fetchApi } from '@/lib/api-utils';
import type { frListDataResponse, frListRequest, TicketDetailsResponse } from '../types/ticket-details';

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
export async function frListLocation(
	token: string,
	payload: frListRequest,
	cookies?: string
): Promise<frListDataResponse> {
	return fetchApi({
		endpoint: `/api/v2/FR/list/`,
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

export async function getTicketComments(
	token: string,
	payload: { visit_id: string; ticket_id: string },
	cookies?: string
): Promise<TicketDetailsResponse> {
	return fetchApi({
		endpoint: `/api/visit/comments/list/`,
		token,
		method: 'POST',
		cookies,
		body: payload,
	});
}
