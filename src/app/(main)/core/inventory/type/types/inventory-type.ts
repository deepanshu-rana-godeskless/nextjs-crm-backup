/**
 * Types for the Inventory Type module
 */

// =========================================================================
// API RESPONSE TYPES
// =========================================================================

export interface InventoryType {
    id: number;
    name: string;
    description: string | null;
    root_asset_type_name: string;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
    source: string;
    fw_asset_type_id: number | null;
    created_by: number;
    updated_by: number;
    fw_parent_asset_type: number | null;
    anchestor_id: number;
}

export interface InventoryTypeListData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: InventoryType[];
}

export interface InventoryTypeListResponse {
    status: boolean;
    data: InventoryTypeListData[];
    error: Record<string, any>;
}

export interface CreateInventoryTypePayload {
    name: string;
    description?: string | null;
}

export interface UpdateInventoryTypePayload {
    id: number;
    name: string;
    description?: string | null;
}

export interface CreateInventoryTypeResponse {
    status: boolean;
    data: InventoryType[];
    error: Record<string, any>;
}

export interface UpdateInventoryTypeResponse {
    status: boolean;
    data: InventoryType[];
    error: Record<string, any>;
}

export interface SearchInventoryTypePayload {
    name?: string;
    description?: string | null;
}

export interface SearchInventoryTypeResponse {
    status: boolean;
    data: InventoryTypeListData[];
    error: Record<string, any>;
}

export interface UserAccessPermissionsData {
    is_asset_allowed?: boolean;
    is_user_allowed?: boolean;
    is_requestor_allowed?: boolean;
    is_ticket_allowed?: boolean;
    is_roles_allowed?: boolean;
    is_groups_allowed?: boolean;
    is_dispatcher_allowed?: boolean;
    is_skill_show?: boolean;
    is_ticket_type_show?: boolean;
    is_customer_trail_expired?: boolean;
    parts_activity?: boolean;
    preferred_time_limit?: number;
    godeskless_tracking?: boolean;
    godeskless_calendar?: boolean;
    nearassetchecked?: boolean;
    recurringvisitenabled?: boolean;
    recurring_visit_days?: number;
    customer_sms_chat?: boolean;
    customer_whatsapp_chat?: boolean;
    whatsapp_from_number?: string;
    sms_from_number?: string;
    cust_using_snaphelp_app?: boolean;
    is_cutomer_chat_enabled?: boolean;
    show_location_fields?: boolean;
    max_visit_interval_limit?: number;
    show_schedule_visit?: boolean;
    snaphelp_onepage_webapp?: boolean;
    auto_schedule?: Record<string, any>;
    service_catalog_manual_flow?: boolean;
    fr_base_location?: boolean;
    is_dedicated_field_agent?: boolean;
    visit_time_interval?: number;
    inventory_third_party_sync: boolean;
    rating_limit?: number;
    requesters_sync?: boolean;
}

export interface UserAccessPermissionsResponse {
    status: boolean;
    data: UserAccessPermissionsData[];
    error: Record<string, any>;
}

export interface InventoryTypeRow extends InventoryType {
    srNo: number;
}

// =========================================================================
// FILTER & STATE TYPES
// =========================================================================

export interface InventoryTypeFilterState {
    search: string;
}