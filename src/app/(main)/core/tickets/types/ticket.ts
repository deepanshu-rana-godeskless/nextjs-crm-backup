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
    assign_dispatcher?: {
        first_name: string;
        last_name: string;
        full_name: string;
};
        location_address?: {
            id: number;
            street1: string;
            street2: string;
            city: string;
            state: string;
            pincode: string;
            country: string;
            address_type: string;
            latitude: string;
            longitude: string;
            is_primary: boolean;
            created_at: string;
            updated_at: string;
            nearby_places: any;
            location_name: string;
        };
}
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
    data: Record<string, any>;
    error: Record<string, unknown>;
}

// Create Ticket API
export interface CreateTicketRequest {
    subject: string;
    description: string;
    requester_email: string;
    priority: string;
    assign_agent_email: string;
}

// Agent type for form state and API responses
export interface AgentType {
    id: number;
    agent_id: number;
    full_name: string;
    email: string;
    role: string;
    agent_type?: string;
    code?: string;
    country_code?: string;
    date_joined?: string;
    dedicated_location?: any[];
    first_name?: string;
    last_name?: string;
    fw_time_zone?: string;
    group_name?: string[];
    is_deactivated?: boolean;
    is_delete?: boolean;
    last_activity?: any;
    location?: string;
    manager?: string;
    multi_role?: string;
    phone_number?: string;
    phone_with_code?: string;
    profile_pic?: string;
    role_id?: number;
    role_list?: string[];
    user_id?: number;
    agent_roles?: {
        fr_role: boolean;
        fm_role: boolean;
    };
    additional_role?: any;
}

// Requester type for form state and API responses  
export interface RequesterType {
    id: number;
    email: string;
    full_name: string;
    is_staff: boolean;
    company_name?: string;
    complete_address?: string;
    country_code?: string;
    date_joined?: string;
    first_name?: string;
    last_name?: string;
    fw_time_zone?: string;
    is_active?: boolean;
    is_audetemi_user?: boolean;
    is_deactivated?: boolean;
    is_email_verified?: boolean;
    is_superuser?: boolean;
    location_name?: string;
    phone_number?: string;
    role?: string;
    source?: string;
}

// Priority type for form state (same as TicketPriority but with cleaner naming)
export interface PriorityType {
    name: string;
    value: string;
}

// Filter state type for tickets view container
export interface FilterState {
    search: string;
    fromDate?: Date | undefined;
    toDate?: Date | undefined;
    agent: string | null;
    requester: string | null;
    status: string | null;
}

export interface TicketDetailsResponse {
    status: boolean;
    data: [TicketDetails];
    error: Record<string, unknown>;
}

export interface TicketDetails {
    id: number;
    name: string;
    description: string;
    ticket_status: string;
    ticket_priority: string;
    reported_date: string;
    source: string;
    ticket_type: string;
    address?: any;
    location_address?: any;
    assign_agent?: any;
    assign_dispatcher?: any;
    group_id?: any;
    tags?: string;
    requester_email?: string;
    requester_id?: number;
    requester_name?: string;
    visit_details?: any[];
    asset?: any;
    location?: any;
    fw_ticket_id?: string | number;
    assign_assets?: any[];
    attachments?: any[];
    ticket_source?: string;
    preferred_time?: any;
    componant_name?: string;
    is_child_ticket_open?: boolean;
    skill?: string;
    incident_type?: string;
    location_information_flag?: number;
    requestor_info?: any;
    solutions?: any;
    visit_count?: number;
    reported_by_language?: string;
    note?: any;
    feedback?: any;
    fr_rating?: any[];
    total_visit_count?: number;
    close_visit_count?: number;
    timezone?: string;
    sc_name?: string;
    inv_asset_id?: string;
    part_required?: any[];
    inv_asset_type?: string;
    is_active?: boolean;
    company?: string;
    preferred_communication_channel?: boolean;
    preferred_channel_selected?: any;
    payment_details?: any;
    associated_assets?: any[];
    inv_asset_name?: string;
    disable_schedule?: boolean;
    is_payment_required?: boolean;
}

// Status List Item for ticket status dropdown
export interface StatusListItem {
    name: string;
}

// Child Ticket Count API Response
export interface ChildTicketCountData {
    child_ticket_count: number;
    is_payment_pending: boolean;
}

export interface ChildTicketCountResponse {
    status: boolean;
    data: ChildTicketCountData[];
    error: Record<string, unknown>;
}
