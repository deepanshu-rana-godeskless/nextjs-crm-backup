// ============================================================================
// Groups Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// Group Item (Table Row)
// ============================================================================

export interface Group {
    id: number;
    name: string;
    group_id: string;
    description?: string;
    source: string; // "GoDeskless", "Freshdesk", etc.
    colour?: string; // Hex color code (e.g., "#00ff49")
    is_system_generated: boolean;
    read_only: boolean;
    [key: string]: any;
}

// ============================================================================
// Extended Group Row (with Sr.No)
// ============================================================================

export interface GroupRow extends Group {
    srNo: number; // Display serial number (1, 2, 3...)
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface GroupListResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: Group[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Create Group Types
// ============================================================================

export interface CreateGroupPayload {
    name: string; // Mandatory
    description?: string; // Optional
    colour?: string; // Optional, hex code
    read_only?: boolean; // Optional, only send if true
}

export interface CreateGroupResponse {
    status: boolean;
    data: Array<{
        id: number;
        name: string;
        group_id: string;
        source: string;
        is_system_generated: boolean;
        read_only: boolean;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Update Group Types
// ============================================================================

export interface UpdateGroupPayload {
    id: number;
    group_id: string;
    name: string;
    source: string;
    is_system_generated: boolean;
    read_only: boolean;
    colour?: string; // Optional for update
    description?: string; // Optional for update
}

export interface UpdateGroupResponse {
    status: boolean;
    data: Array<{
        id: number;
        name: string;
        group_id: string;
        source: string;
        is_system_generated: boolean;
        read_only: boolean;
        colour?: string;
        description?: string;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Delete Group Types
// ============================================================================

export interface DeleteGroupResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// UI Models
// ============================================================================

export interface GroupFilterState {
    search: string; // Search by group name or description
}
