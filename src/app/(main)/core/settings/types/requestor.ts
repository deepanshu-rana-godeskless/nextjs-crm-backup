// ============================================================================
// Requestor Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Response from getUserAccessPermissions API
 * Used to determine which buttons/features to show in the UI
 */
export interface UserAccessPermissionsResponse {
    status: boolean;
    data: Array<{
        is_requestor_allowed: boolean; // Controls: Upload Bulk & Add New buttons
        requesters_sync: boolean;       // Controls: Sync Requestor button
        [key: string]: any;             // Other permission fields
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Requestor User Object (nested in results)
// ============================================================================

export interface RequestorUser {
    id: number;
    email: string;
    full_name: string;
    phone_number: string;
    date_joined: string; // ISO 8601 datetime: "2025-12-17T10:24:46.755951Z"
    first_name?: string;
    last_name?: string;
    is_active?: boolean;
    is_deactivated?: boolean;
    role?: string;
    source?: string;
    country_code?: string; // e.g., "+1", "+91"
    fw_time_zone?: string; // e.g., "America/New_York", "Asia/Kolkata"
    [key: string]: any;
}

// ============================================================================
// Requestor Location Object
// ============================================================================

export interface RequestorLocation {
    id: number;
    name: string;
    primary_contact_id?: number;
    created_at?: string;
    updated_at?: string;
    [key: string]: any;
}

// ============================================================================
// Main Requestor Item (Table Row)
// ============================================================================

export interface RequestorItem {
    id: number;
    user: RequestorUser;
    location: RequestorLocation;
    location_name: string;
    created_at: string; // ISO 8601 datetime
    city: string;
    country: string;
    complete_address: string;
    company_name?: string;
    fw_location_id?: string;
    source?: string;
    state?: string;
    zipcode?: string;
    latitude?: number;
    longitude?: number;
    line1?: string;
    line2?: string;
    location_type?: string;
    [key: string]: any;
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface RequestorListResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: RequestorItem[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// UI Models
// ============================================================================

/**
 * Filter state for the UI
 * Used for controlled inputs in RequestorHeader
 */
export interface RequestorFilterState {
    search: string;           // Name, Email, or Phone
    fromDate?: Date;
    toDate?: Date;
}

/**
 * Extended requestor row for table display
 * Adds Sr.No for serial numbering
 */
export interface RequestorRow extends RequestorItem {
    srNo: number;             // Display serial number (1, 2, 3...)
}

// ============================================================================
// API Request Payload
// ============================================================================

export interface GetRequestorsListRequest {
    search_text: string;      // Search by name, email, phone, etc. or ""
    from_date: string;        // "YYYY-MM-DD" format or ""
    to_date: string;          // "YYYY-MM-DD" format or ""
    source: string;           // Filter by source or ""
    timezone: string;         // e.g., "Asia/Kolkata"
}

// ============================================================================
// Delete Requestor Types
// ============================================================================

/**
 * Open visit item - returned when deletion is blocked due to open visits
 */
export interface OpenVisitItem {
    id: number;
    subject: string;
}

/**
 * Successful deletion message
 */
export interface DeleteSuccessMessage {
    msg: string;
    success_code: number;
}

/**
 * Delete requestor API response
 * Can return either open visits (blocking deletion) or success message
 */
export interface DeleteRequestorResponse {
    status: boolean;
    data: Array<OpenVisitItem | DeleteSuccessMessage>;
    error: Record<string, unknown>;
}

/**
 * Type guard to check if response contains open visits
 */
export function hasOpenVisits(
    data: DeleteRequestorResponse["data"]
): data is OpenVisitItem[] {
    return data.length > 0 && "subject" in data[0];
}

/**
 * Type guard to check if response is successful deletion
 */
export function isSuccessfulDeletion(
    data: DeleteRequestorResponse["data"]
): data is DeleteSuccessMessage[] {
    return data.length > 0 && "success_code" in data[0];
}

// ============================================================================
// Add Requestor Form Types
// ============================================================================

/**
 * Country dial code option for combobox
 */
export interface CountryDialCode {
    name: string;
    dial_code: string;
    code: string;
}

/**
 * Timezone option for combobox
 */
export interface Timezone {
    name: string;
    code: string;
}

/**
 * Location option for combobox
 */
export interface LocationOption {
    id: number;
    name: string | null;
    city?: string;
    state?: string;
    country?: string;
    line1?: string;
    location_type?: string;
}

/**
 * Country dial codes API response
 */
export interface CountryDialCodesResponse {
    status: boolean;
    data: CountryDialCode[];
    error: Record<string, unknown>;
}

/**
 * Timezones API response
 */
export interface TimezonesResponse {
    status: boolean;
    data: Timezone[];
    error: Record<string, unknown>;
}

/**
 * Locations API response
 * Note: API returns data as nested array [[{...}, {...}]]
 */
export interface LocationsResponse {
    status: boolean;
    data: LocationOption[][] | LocationOption[];
    error: Record<string, unknown>;
}

/**
 * Create requestor request payload
 */
export interface CreateRequestorPayload {
    first_name: string;
    last_name: string;
    email: string;
    country_code: string;
    phone_number: string;
    location: number;
    timezone?: string;
}

/**
 * Create requestor API response
 */
export interface CreateRequestorApiResponse {
    status: boolean;
    data: Array<{
        user: RequestorUser;
        location: RequestorLocation;
    }>;
    error: Record<string, unknown>;
}

/**
 * Update requestor request payload
 * All fields are optional for partial updates
 */
export interface UpdateRequestorPayload {
    first_name?: string;
    last_name?: string;
    email?: string;
    country_code?: string;
    phone_number?: string;
    location?: number;
    timezone?: string;
}

/**
 * Update requestor API response
 */
export interface UpdateRequestorApiResponse {
    status: boolean;
    data: Array<{
        user: RequestorUser;
        location: RequestorLocation;
    }>;
    error: Record<string, unknown>;
}
/**
 * Sync requestors response item
 */
export interface SyncRequestorsMessage {
    msg: string;
    success_code: number;
}

/**
 * Sync requestors API response
 */
export interface SyncRequestorsResponse {
    status: boolean;
    data: SyncRequestorsMessage[];
    error: Record<string, unknown>;
}

/**
 * Bulk upload requestors API response
 */
export interface BulkUploadMessage {
    msg: string;
    success_code: number;
}

export interface BulkUploadResponse {
    status: boolean;
    data: BulkUploadMessage[];
    error: Record<string, unknown>;
}

/**
 * User item in bulk delete response
 */
export interface BulkDeleteUser {
    id: number;
    full_name: string;
}

/**
 * Bulk delete check response data structure
 */
export interface BulkDeleteCheckData {
    delete_user: BulkDeleteUser[];      // Users that can be deleted
    user_list: BulkDeleteUser[];        // Users that cannot be deleted (active refs)
}

/**
 * Bulk delete API response
 * Used for both check_data: true and check_data: false
 */
export interface BulkDeleteResponse {
    status: boolean;
    data: BulkDeleteCheckData[];
    error: Record<string, unknown>;
}

/**
 * Bulk delete request payload
 */
export interface BulkDeleteRequest {
    check_data: boolean;                // true for validation, false for actual delete
    req_ids: number[];                  // List of requestor user IDs
}