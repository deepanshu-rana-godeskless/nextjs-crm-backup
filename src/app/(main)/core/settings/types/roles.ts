// ============================================================================
// Roles Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// Role Item (Table Row)
// ============================================================================

export interface Role {
    id: number;
    name: string;
    fw_id: string;
    description?: string;
    source: string; // "GoDeskless", "Freshservice", etc.
    is_system_generated: boolean;
    [key: string]: any;
}

// ============================================================================
// Extended Role Row (with Sr.No)
// ============================================================================

export interface RoleRow extends Role {
    srNo: number; // Display serial number (1, 2, 3...)
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface RoleListResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: Role[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Search Roles Types
// ============================================================================

export interface SearchRolesPayload {
    search_key: string; // Search term/character
    module: "role"; // Hardcoded as "role"
}

export interface SearchRolesResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: Role[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Create Role Types
// ============================================================================

export interface CreateRolePayload {
    name: string; // Mandatory
    description?: string; // Optional
}

export interface CreateRoleResponse {
    status: boolean;
    data: Array<{
        id: number;
        name: string;
        fw_id: string;
        description: string;
        source: string;
        is_system_generated: boolean;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Update Role Types
// ============================================================================

export interface UpdateRolePayload {
    id: number;
    name: string;
    fw_id: string;
    description: string;
    source: string;
    is_system_generated: boolean;
}

export interface UpdateRoleResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Delete Role Types
// ============================================================================

export interface DeleteRoleResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Filter State
// ============================================================================

export interface RoleFilterState {
    search: string; // Search input value
}
