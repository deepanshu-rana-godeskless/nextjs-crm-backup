// Main ticket row type for table and views
export type TicketRow = {
    id: number;
    fw_ticket_id?: string | number;
    name: string;
    ticket_priority: string;
    ticket_status: string;
    requester_name: string;
    requester_email?: string;
    requestor_info?: { is_deleted?: boolean };
    reported_date: string;
    visit_details: Array<{
        assigned_user?: {
            first_name: string;
            last_name: string;
            full_name: string;
        };
    }>;
    // ...other fields as needed
};
// TypeScript types for Tickets APIs and entities

export interface ValidateTokenResponse {
    status: boolean;
    data: Array<{ is_expired: boolean }>;
    error: Record<string, unknown>;
}

export interface UserAccessPermissionsResponse {
    status: boolean;
    data: Array<Record<string, any>>;
    error: Record<string, unknown>;
}

export interface RequestorDropdownItem {
    id: number;
    full_name: string | null;
}

export interface RequestorDropdownResponse {
    status: boolean;
    data: RequestorDropdownItem[];
    error: Record<string, unknown>;
}

export interface TicketPriority {
    name: string;
    value: string;
}

export interface TicketPrioritiesResponse {
    status: boolean;
    data: Array<{ result: TicketPriority[] }>;
    error: Record<string, unknown>;
}

export interface AssetType {
    id: number;
    root_asset_type_name: string;
    name: string;
    description: string | null;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
    source: string;
    fw_asset_type_id: number | null;
    created_by: number;
    updated_by: number;
    fw_parent_asset_type: number | null;
    anchestor_id: number | null;
}

export interface AssetTypesResponse {
    status: boolean;
    data: AssetType[][];
    error: Record<string, unknown>;
}

export interface ServiceCatalogItem {
    id: number;
    name: string;
    total_cost: number;
}

export interface ServiceCatalogResponse {
    status: boolean;
    data: Array<{ result: ServiceCatalogItem[] }>;
    error: Record<string, unknown>;
}


// Ticket Dropdown API v2
export interface TicketDropdownV2Response {
    status: boolean;
    data: Record<string, any>; // You can refine this as per actual API response
    error: Record<string, unknown>;
}

// Ticket List Filter Data API
export interface TicketListFilterDataResponse {
    status: boolean;
    data: Record<string, any>; // You can refine this as per actual API response
    error: Record<string, unknown>;
}

// All Tickets List API
export interface AllTicketsListRequest {
    fr_id: string;
    search_text: string;
    status: string;
    timezone: string;
}
export interface AllTicketsListResponse {
    status: boolean;
    data: Record<string, any>; // You can refine this as per actual API response
    error: Record<string, unknown>;
}
