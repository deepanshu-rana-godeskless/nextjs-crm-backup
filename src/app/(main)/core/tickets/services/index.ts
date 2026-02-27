import type {
    ValidateTokenResponse,
    UserAccessPermissionsResponse,
    RequestorDropdownResponse,
    TicketPrioritiesResponse,
    AssetTypesResponse,
    ServiceCatalogResponse,
    TicketDropdownV2Response,
    TicketListFilterDataResponse,
    AllTicketsListRequest,
    AllTicketsListResponse,
    CreateTicketRequest,
    TicketDetailsResponse,
    ChildTicketCountResponse,
} from '../types/ticket';
import { fetchApi, getApiBaseUrl } from '@/lib/api-utils';


export async function validateToken(token: string, cookies?: string): Promise<ValidateTokenResponse> {
    return fetchApi({ endpoint: '/api/validate/token/', token, method: 'POST', body: { token }, cookies });
}

export async function getUserAccessPermissions(token: string, cookies?: string): Promise<UserAccessPermissionsResponse> {
    return fetchApi({ endpoint: '/api/admin/user_access_permission/v2/', token, cookies });
}

export async function getRequestorDropdown(token: string, cookies?: string): Promise<RequestorDropdownResponse> {
    return fetchApi({ endpoint: '/api/requestor/dropdown/list/', token, cookies });
}

export async function getTicketPriorities(token: string, cookies?: string): Promise<TicketPrioritiesResponse> {
    return fetchApi({ endpoint: '/api/get/ticket_priority/', token, cookies });
}

export async function getAssetTypes(token: string, cookies?: string): Promise<AssetTypesResponse> {
    return fetchApi({ endpoint: '/api/admin/all_inv_asset_type/', token, cookies });
}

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

// All Tickets List API (POST, dynamic timezone)
export async function getAllTicketsList(token: string, params: Omit<AllTicketsListRequest, 'timezone'>, page: number = 1, cookies?: string): Promise<AllTicketsListResponse> {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return fetchApi({
        // endpoint: `/api/admin/all_ticket/?page=${page}`, (Old Working API)
        endpoint: `/api/v2/admin/all_ticket/?page=${page}`, // (New Optimised API )
        token,
        method: 'POST',
        body: { ...params, timezone },
        cookies
    });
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

// File upload API for ticket attachments
export async function uploadFileAttachment(token: string, file: File, cookies?: string): Promise<{ status: boolean; data?: Array<{ id: string; url: string; asset_type: number; name: string }>; error?: { msg: string }; }> {
    const formData = new FormData();
    formData.append("attachment", file);
    formData.append("name", file.name);
    const assetType = file.type.startsWith("image/")
        ? "1"
        : file.type.startsWith("video/")
            ? "3"
            : "1";
    formData.append("asset_type", assetType);
    return fetchApi({
        endpoint: "/api/v3/assets/multipart/",
        token,
        method: "POST",
        body: formData,
        isFormData: true,
        cookies,
    });
}

// --- Create Ticket API ---
export async function createTicket(
    token: string,
    payload: CreateTicketRequest,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: "/api/admin/ticket/",
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}


// --- Delete Ticket API ---
export async function deleteTicket(
    token: string,
    ticketId: number | string,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/admin/ticket/${ticketId}/`,
        token,
        method: 'DELETE',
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
        body: {asset_type: assetType,requestor_id: requesterId},
        cookies,
    });
}

// close video call Session
export async function sessionDelete(
    token: string,
    ticketId: number | string,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v4/session/detail/${ticketId}/`,
        token,
        method: 'DELETE',
    });
}

export async function userSessionCheck(
    token: string,
    sessionID: number
): Promise<any> {
    return fetchApi({
        endpoint: `/api/check/user_token/`,
        token,
        body: { "session_id": sessionID, "device_type": "web", "auth_token": token },
        method: 'POST',
    });
}

// Get Child Ticket Count API
export async function getChildTicketCount(
    token: string,
    ticketId: number,
    cookies?: string
): Promise<ChildTicketCountResponse> {
    return fetchApi({
        endpoint: `/api/get/child_ticket_count/${ticketId}`,
        token,
        cookies,
    });
}