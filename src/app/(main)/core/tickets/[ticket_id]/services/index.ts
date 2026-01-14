import { fetchApi } from '@/lib/api-utils';
import type { frListDataApiResponse, frListDataResponse, frListRequest, TicketDetailsResponse,RouteRequest,RoutesApiResponse,AssociatedAssetsApiResponse, UserAccessPermissionsResponse, AutoScheduleVisitRequest, AutoScheduleVisitResponse, ServiceCatalogResponse as ServiceCatalogTasksResponse, ServiceCatalogScheduleRequest, ServiceCatalogScheduleResponse } from '../types/ticket-details';
import type {RequestorDropdownResponse,TicketPrioritiesResponse,AssetTypesResponse,ServiceCatalogResponse,TicketDropdownV2Response,TicketListFilterDataResponse} from '../../types/ticket';
import { getAssetType } from '../lib/ticket-details-utils';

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


// Update ticket details (configurable method: PATCH or PUT)
export async function updateTicketDetails(
	token: string,
	ticketId: number | string,
	payload: any,
	cookies?: string,
	method: 'PATCH' | 'PUT' = 'PATCH'
): Promise<any> {
	return fetchApi({
		endpoint: `/api/admin/ticket/${ticketId}/`,
		token,
		method,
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

// FR List Location API
export async function frListLocation(
	token: string,
	payload: frListRequest,
	cookies?: string
): Promise<frListDataApiResponse> {
	return fetchApi({
		endpoint: `/api/v2/FR/list/`,
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

export async function getAssociatedAssets(
	token: string,
	ticketId: number | string,
	cookies?: string
): Promise<AssociatedAssetsApiResponse> {
	return fetchApi({
		endpoint: `/api/assets/associated/`,
		token,
		method: 'POST',
		body: { ticket_id: ticketId },
		cookies,
	});
}


/*** Schedule a visit for a ticket*/
export async function scheduleVisit(
	token: string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/admin/schedule_visit/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

// Best Match AI - Get best matching field agents
export async function getBestMatchAgents(
	token: string,
	payload: { preferred_time: string; ticket_id: number; timezone: string },
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/get/best/match/fr/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

// AutoSchedule AI - Broadcast work order to best available field agents
export async function autoScheduleVisit(
	token: string,
	payload: AutoScheduleVisitRequest,
	cookies?: string
): Promise<AutoScheduleVisitResponse> {
	return fetchApi({
		endpoint: '/api/auto/schedule/visit/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

// ============ Google Maps Routes API ============
/**
 * Fetch route using Google Maps Routes API (new replacement for Directions API)
 * @see https://developers.google.com/maps/documentation/routes/compute_route_directions
 * 
 * @param request Route request parameters
 * @returns Promise with routes data
 */
export async function fetchRoute(request: RouteRequest): Promise<RoutesApiResponse> {
	const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
	
	if (!apiKey) {
		throw new Error('Google Maps API key is not configured');
	}

	const {
		origin,
		destination,
		travelMode = 'DRIVE',
		routingPreference,
		computeAlternativeRoutes = true,
		departureTime,
		languageCode = 'en-US',
		units = 'METRIC',
	} = request;

	// Determine if routingPreference should be included
	// Only DRIVE and TWO_WHEELER support routingPreference (traffic-aware routing)
	const supportsRoutingPreference = travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER';

	// Build request body
	const requestBody: Record<string, unknown> = {
		origin: {
			location: {
				latLng: {
					latitude: origin.lat,
					longitude: origin.lng,
				},
			},
		},
		destination: {
			location: {
				latLng: {
					latitude: destination.lat,
					longitude: destination.lng,
				},
			},
		},
		travelMode,
		routingPreference: supportsRoutingPreference ? (routingPreference || 'TRAFFIC_AWARE_OPTIMAL') : undefined,
		computeAlternativeRoutes,
		languageCode,
		units,
	};

	// Add departure time only if it's in the future (Routes API requires future time)
	// If not provided or in the past, the API defaults to "now" which is what we want
	if (departureTime && departureTime.getTime() > Date.now()) {
		requestBody.departureTime = departureTime.toISOString();
	}

	// Field mask - only request the fields we need (cost optimization)
	const fieldMask = [
		'routes.duration',
		'routes.staticDuration',
		'routes.distanceMeters',
		'routes.polyline.encodedPolyline',
		'routes.description',
		'routes.legs.duration',
		'routes.legs.staticDuration',
		'routes.legs.distanceMeters',
		'routes.legs.startLocation',
		'routes.legs.endLocation',
		'routes.travelAdvisory',
		'routes.routeLabels',
	].join(',');

	const response = await fetch(
		'https://routes.googleapis.com/directions/v2:computeRoutes',
		{
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Goog-Api-Key': apiKey,
				'X-Goog-FieldMask': fieldMask,
			},
			body: JSON.stringify(requestBody),
		}
	);

	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		throw new Error(
			`Routes API error: ${response.status} - ${errorData?.error?.message || response.statusText}`
		);
	}

	return response.json();
}

// User Access Permissions API
export async function getUserAccessPermissions(token: string, cookies?: string): Promise<UserAccessPermissionsResponse> {
    return fetchApi({ endpoint: '/api/admin/user_access_permission/v2/', token, cookies });
}

export async function getNotesPagination(token: string, pageNumber: number, ticketId: number | undefined): Promise<any> {
	console.log("getNotesPagination", ticketId, pageNumber)
	return fetchApi({
		endpoint: `/api/comment/?page=${pageNumber}&ticket=${ticketId}`,
		token,
		method: 'GET',
		// cookies,
	});
}

export async function getPCCNumbers(token: string, payload: any): Promise<any> {
	console.log("getPCCNumbers", payload)
	return fetchApi({
		endpoint: `/api/get/unified_chat/data/`,
		token,
		method: 'POST',
		// cookies,
		body: payload
	});
}

export async function getWaSmsChatMessages(token: string, pageNumber: number, payload: any): Promise<any> {
	console.log("getWaSmsChatMessages", payload, pageNumber)
	return fetchApi({
		endpoint: `/api/whatsapp_msg_list/?page=${pageNumber}`,
		token,
		method: 'POST',
		// cookies,
		body: payload
	});
}

export async function getChatMessages(token: string, pageNumber: number, ticketId: any, senderId: any): Promise<any> {
	console.log("getChatMessages", ticketId, pageNumber)
	return fetchApi({
		endpoint: `/api/private-message/?page=${pageNumber}&ticket=${ticketId}&user_read=true&opponent=${senderId}`,
		token,
		method: 'GET',
	});
}
export async function sendSmsWhatsappMessage(token: string, payload: any): Promise<any> {
	console.log("sendSmsWhatsappMessage", payload)
	return fetchApi({
		endpoint: `/api/send/message/`,
		token,
		method: 'POST',
		// cookies,
		body: payload,
	});
}
export async function uploadAttachment(token: string, file: any): Promise<any> {
	console.log("uploadAttachment", file)
	const formData = new FormData();
	formData.append("attachment", file);           // (binary)
	formData.append("name", file.name);             // filename
	formData.append("asset_type", String(getAssetType(file))); // e.g., 'image', 'document'
	return fetchApi({
		endpoint: `/api/v3/assets/multipart/`,
		token,
		method: 'POST',
		body: formData,
		isFormData: true
	});
}

export async function getSuggetion(token: string, pageNumber: number): Promise<any> {
	console.log("getSuggetion", pageNumber)

	return fetchApi({
		endpoint: `/api/create/suggestion/msg/?page=${pageNumber}`,
		token,
		method: 'GET',
	});
}
export async function sendVideoReqToCust(token: string, payload: any): Promise<any> {
	console.log("sendVideoReqToCust", payload)

	return fetchApi({
		endpoint: `/api/v5/session/generate/`,
		token,
		method: 'POST',
		body: payload,
	});
}

export async function getFaToDispChatMessages(token: string, pageNumber: number, ticketId: any, visitId: any): Promise<any> {
	console.log("getFaToDispChatMessages", ticketId, pageNumber)
	return fetchApi({
		endpoint: `/api/private-message/?page=${pageNumber}&ticket=${ticketId}&visit=${visitId}`,
		token,
		method: 'GET',
	});
}

// Service Catalog API Functions
export async function getServiceCatalogTasks(
	token: string,
	ticketId: number,
	cookies?: string
): Promise<ServiceCatalogTasksResponse> {
	return fetchApi({
		endpoint: '/api/service_catalog/alloted/tasks/',
		token,
		method: 'POST',
		body: { ticket_id: ticketId },
		cookies,
	});
}

export async function scheduleServiceCatalogVisits(
	token: string,
	payload: ServiceCatalogScheduleRequest,
	cookies?: string
): Promise<ServiceCatalogScheduleResponse> {
	return fetchApi({
		endpoint: '/api/service_catalog/manual/sc_visit/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}
export async function getPreferredUsers(
    token: string,
	visitID: number,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/admin/preferred_user_list/${visitID}`,
        token,
        method: 'GET',
        cookies,
    });
}

export async function fetchVisitDetails(
    token: string,
	visitID: number,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/admin/schedule_visit/${visitID}`,
        token,
        method: 'GET',
        cookies,
    });
}

export async function fetchActivities(
   	token: string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/visit/comments/list/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

export async function rfcApproval(
   	token: string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/v3/rfc/approval/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}

export async function reassignApproval(
   	token: string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/v3/reassignment/accept_reject/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}
export async function rescheduleApproval(
   	token: string,
	payload: any,
	cookies?: string
): Promise<any> {
	return fetchApi({
		endpoint: '/api/v3/reschedule/accept_reject/',
		token,
		method: 'POST',
		body: payload,
		cookies,
	});
}
