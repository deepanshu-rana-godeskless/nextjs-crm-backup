import { fetchApi } from '@/lib/api-utils';
import type { frListDataResponse, frListRequest, TicketDetailsResponse } from '../types/ticket-details';
import type {RequestorDropdownResponse,TicketPrioritiesResponse,AssetTypesResponse,ServiceCatalogResponse,TicketDropdownV2Response,TicketListFilterDataResponse} from '../../types/ticket';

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


// Update ticket details (PATCH)
export async function updateTicketDetails(
	token: string,
	ticketId: number | string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: `/api/admin/ticket/${ticketId}/`,
		token,
		method: 'PATCH',
		body: payload,
		cookies,
	});
}

// Get requestor dropdown
export async function getRequestorDropdown(token: string, cookies?: string): Promise<RequestorDropdownResponse> {
	return fetchApi({ endpoint: '/api/requestor/dropdown/list/', token, cookies });
}

// Get ticket priorities
export async function getTicketPriorities(token: string, cookies?: string): Promise<TicketPrioritiesResponse> {
	return fetchApi({ endpoint: '/api/get/ticket_priority/', token, cookies });
}

// Get asset types
export async function getAssetTypes(token: string, cookies?: string): Promise<AssetTypesResponse> {
	return fetchApi({ endpoint: '/api/admin/all_inv_asset_type/', token, cookies });
}

// Get service catalog
export async function getServiceCatalog(token: string, cookies?: string): Promise<ServiceCatalogResponse> {
	return fetchApi({ endpoint: '/api/service_catalog/get/catalog/', token, cookies });
}

// Ticket Dropdown v2 API
export async function getTicketDropdownV2(token: string, cookies?: string): Promise<TicketDropdownV2Response> {
	return fetchApi({ endpoint: '/api/v2/admin/ticket_dropdown/', token, cookies });
}

// Ticket List Filter Data API
export async function getTicketListFilterData(token: string, cookies?: string): Promise<TicketListFilterDataResponse> {
	return fetchApi({ endpoint: '/api/ticket/list/filter/data/', token, cookies });
}

// Requester search API for ComboBox autocomplete
export async function searchRequestors(token: string, search_key: string, cookies?: string): Promise<RequestorDropdownResponse> {
	return fetchApi({ endpoint: '/api/admin/requester_dropdown/', token, method: 'POST', body: { search_key }, cookies });
}

// Agent group API for Assigned Agent ComboBox
export async function getAgentGroups(token: string, cookies?: string): Promise<any> {
	return fetchApi({ endpoint: '/api/admin/agent_group/', token, method: 'GET', cookies });
}

// Get agents by group
export async function getAgentsByGroup(token: string, groupId: string, cookies?: string): Promise<any> {
	return fetchApi({
		endpoint: `/api/admin/agent_group/${groupId}/`,
		token,
		method: 'GET',
		cookies,
	});
}

// ---Assets Dropdown API ---
export async function getAssetDropdown(token: string, { asset_type = "", search_text = "", page = 1 } = {}) {
	return fetchApi({
		endpoint: `/api/assets/dropdown/?page=${page}`,
		token,
		method: "POST",
		body: { asset_type, search_text },
	});
}

// Fetch assets by asset type and requester id
export async function getAssetsByTypeAndRequester(token: string, assetType: string, requesterId: number, cookies?: string): Promise<any> {
	return fetchApi({
		endpoint: '/api/inventory/location/asset/',
		token,
		method: 'POST',
		body: { asset_type: assetType, requestor_id: requesterId },
		cookies,
	});
}

// Preferred Communication Channel
export async function updatePreferredChannel(token: string, ticketId: number | string, channels: string[], cookies?: string) {
	return fetchApi({
		endpoint: '/api/communication-channel-selection/',
		token,
		method: 'POST',
		body: { ticket_id: ticketId, preferred_comm_channel: channels },
		cookies,
	});
}