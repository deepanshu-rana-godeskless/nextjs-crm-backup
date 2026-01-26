// ============================================================================
// Skills Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// User Access Permissions
// ============================================================================

export interface UserAccessPermissions {
    is_asset_allowed: boolean;
    is_user_allowed: boolean;
    is_requestor_allowed: boolean;
    is_ticket_allowed: boolean;
    is_roles_allowed: boolean;
    is_groups_allowed: boolean;
    is_dispatcher_allowed: boolean;
    is_skill_show: boolean;
    is_ticket_type_show: boolean;
    is_customer_trail_expired: boolean;
    parts_activity: boolean;
    preferred_time_limit: number;
    godeskless_tracking: boolean;
    godeskless_calendar: boolean;
    nearassetchecked: boolean;
    recurringvisitenabled: boolean;
    recurring_visit_days: number;
    customer_sms_chat: boolean;
    customer_whatsapp_chat: boolean;
    whatsapp_from_number: string;
    sms_from_number: string;
    cust_using_snaphelp_app: boolean;
    is_cutomer_chat_enabled: boolean;
    show_location_fields: boolean;
    max_visit_interval_limit: number;
    show_schedule_visit: boolean;
    snaphelp_onepage_webapp: boolean;
    auto_schedule: {
        include_rating: number;
        include_all_if_not_found: boolean;
        schedule_work_order_for_time: number;
        schedule_work_order_after_time: number;
        send_work_order_to_how_many_fr: number;
    };
    service_catalog_manual_flow: boolean;
    fr_base_location: boolean;
    is_dedicated_field_agent: boolean;
    visit_time_interval: number;
    inventory_third_party_sync: boolean;
    rating_limit: number;
    requesters_sync: boolean;
}

export interface UserAccessPermissionsResponse {
    status: boolean;
    data: UserAccessPermissions[];
    error: Record<string, unknown>;
}

// ============================================================================
// Skill Item (Table Row)
// ============================================================================

export interface Skill {
    id: number;
    name: string;
    description?: string;
    is_active: boolean;
    name_es?: string;
    name_pt?: string;
    name_de?: string;
    name_fr?: string;
    [key: string]: any;
}

// ============================================================================
// Extended Skill Row (with Sr.No)
// ============================================================================

export interface SkillRow extends Skill {
    srNo: number; // Display serial number (1, 2, 3...)
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface SkillListResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: Skill[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Search Skills Types
// ============================================================================

export interface SearchSkillsPayload {
    search_key: string; // Search term/character
    module: "skill"; // Hardcoded as "skill"
}

export interface SearchSkillsResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: Skill[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Create Skill Types
// ============================================================================

export interface CreateSkillPayload {
    name: string;
    description?: string;
}

export interface CreateSkillResponse {
    status: boolean;
    data: Skill[];
    error: Record<string, unknown>;
}

// ============================================================================
// Update Skill Types
// ============================================================================

export interface UpdateSkillPayload {
    id: number;
    name: string;
    description?: string;
    is_active: boolean;
    name_es?: string;
    name_pt?: string;
    name_de?: string;
    name_fr?: string;
}

export interface UpdateSkillResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Delete Skill Types
// ============================================================================

export interface DeleteSkillResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code?: number;
    }>;
    error: {
        msg?: string;
        error_code?: number;
    };
}

// ============================================================================
// Sync Skills Types
// ============================================================================

export interface SyncSkillsResponse {
    status: boolean;
    data: any[];
    error: {
        msg?: string;
        error_code?: number;
    };
}

// ============================================================================
// Toggle Skill Status Types
// ============================================================================

export interface ToggleSkillStatusPayload {
    is_active: boolean;
    force?: boolean;
}

export interface ToggleSkillStatusSuccessResponse {
    msg: string;
    success_code: number;
}

export interface ToggleSkillStatusUserWarning {
    users: Array<{
        id: number;
        email: string;
        full_name: string;
        phone_number?: string;
        country_code?: string;
        role: string;
    }>;
}

export interface ToggleSkillStatusTicketWarning {
    msg: string;
    error_code: number;
    skill_ticket_id: Array<{
        id: string;
        subject: string;
    }>;
}

export interface ToggleSkillStatusResponse {
    status?: boolean;
    msg?: string;
    success_code?: number;
    error_code?: number;
    users?: Array<{
        id: number;
        email: string;
        full_name: string;
        phone_number?: string;
        country_code?: string;
        role: string;
    }>;
    skill_ticket_id?: Array<{
        id: string;
        subject: string;
    }>;
}