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
    AllTicketsListResponse
} from '../types/ticket';
import { fetchApi } from '@/lib/api-utils';


export async function validateToken(token: string, cookies?: string): Promise<ValidateTokenResponse> {
    return fetchApi({ endpoint: '/validate/token/', token, method: 'POST', body: { token }, cookies });
}

export async function getUserAccessPermissions(token: string, cookies?: string): Promise<UserAccessPermissionsResponse> {
    return fetchApi({ endpoint: '/admin/user_access_permission/v2/', token, cookies });
}

export async function getRequestorDropdown(token: string, cookies?: string): Promise<RequestorDropdownResponse> {
    return fetchApi({ endpoint: '/requestor/dropdown/list/', token, cookies });
}

export async function getTicketPriorities(token: string, cookies?: string): Promise<TicketPrioritiesResponse> {
    return fetchApi({ endpoint: '/get/ticket_priority/', token, cookies });
}

export async function getAssetTypes(token: string, cookies?: string): Promise<AssetTypesResponse> {
    return fetchApi({ endpoint: '/admin/all_inv_asset_type/', token, cookies });
}

export async function getServiceCatalog(token: string, cookies?: string): Promise<ServiceCatalogResponse> {
    return fetchApi({ endpoint: '/service_catalog/get/catalog/', token, cookies });
}

// Ticket Dropdown v2 API
export async function getTicketDropdownV2(token: string, cookies?: string): Promise<TicketDropdownV2Response> {
    return fetchApi({ endpoint: '/v2/admin/ticket_dropdown/', token, cookies });
}

// Ticket List Filter Data API
export async function getTicketListFilterData(token: string, cookies?: string): Promise<TicketListFilterDataResponse> {
    return fetchApi({ endpoint: '/ticket/list/filter/data/', token, cookies });
}

// All Tickets List API (POST, dynamic timezone)
export async function getAllTicketsList(token: string, params: Omit<AllTicketsListRequest, 'timezone'>, page: number = 1, cookies?: string): Promise<AllTicketsListResponse> {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return fetchApi({
        endpoint: `/admin/all_ticket/?page=${page}`,
        token,
        method: 'POST',
        body: { ...params, timezone },
        cookies
    });
}
