import { fetchApi } from '@/lib/api-utils';
import type { frListDataApiResponse, frListDataResponse, frListRequest, TicketDetailsResponse,RouteRequest,RoutesApiResponse,AssociatedAssetsApiResponse, UserAccessPermissionsResponse, AutoScheduleVisitRequest, AutoScheduleVisitResponse } from '../types/ticket-details';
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

/**
 * Helper function to parse duration string from Routes API
 * Converts "1920s" to { value: 1920, text: "32 mins" }
 */
export function parseRouteDuration(duration: string): { value: number; text: string } {
	// Duration format is "Xs" where X is seconds
	const seconds = parseInt(duration.replace('s', ''), 10);
	
	if (isNaN(seconds)) {
		return { value: 0, text: 'N/A' };
	}

	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	let text: string;
	if (hours > 0) {
		text = minutes > 0 ? `${hours} hr ${minutes} mins` : `${hours} hr`;
	} else if (minutes > 0) {
		text = `${minutes} mins`;
	} else {
		text = `${seconds} secs`;
	}

	return { value: seconds, text };
}

/**
 * Helper function to decode polyline from Routes API
 * Uses the Google polyline algorithm
 */
export function decodePolyline(encoded: string): Array<{ lat: number; lng: number }> {
	const points: Array<{ lat: number; lng: number }> = [];
	let index = 0;
	let lat = 0;
	let lng = 0;

	while (index < encoded.length) {
		let shift = 0;
		let result = 0;
		let byte: number;

		// Decode latitude
		do {
			byte = encoded.charCodeAt(index++) - 63;
			result |= (byte & 0x1f) << shift;
			shift += 5;
		} while (byte >= 0x20);

		const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
		lat += deltaLat;

		shift = 0;
		result = 0;

		// Decode longitude
		do {
			byte = encoded.charCodeAt(index++) - 63;
			result |= (byte & 0x1f) << shift;
			shift += 5;
		} while (byte >= 0x20);

		const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
		lng += deltaLng;

		points.push({
			lat: lat / 1e5,
			lng: lng / 1e5,
		});
	}

	return points;
}

// User Access Permissions API
export async function getUserAccessPermissions(token: string, cookies?: string): Promise<UserAccessPermissionsResponse> {
    return fetchApi({ endpoint: '/api/admin/user_access_permission/v2/', token, cookies });
}