// ============================================================================
// Knowledge Base Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// Attachment Object
// ============================================================================

export interface KnowledgeBaseAttachment {
    id: number;
    name: string;
    asset_type: number; // 1 for images, 4 for PDFs
    attachment: string; // URL to the attachment
}

// ============================================================================
// Knowledge Base Item (API Response)
// ============================================================================

export interface KnowledgeBase {
    id: number;
    kb_name: string;
    external_kb_link: string; // Can be empty string if attachment exists
    attachment: KnowledgeBaseAttachment | Record<string, never>; // Empty object if no attachment
    tags: string; // Comma-separated tags (e.g., "solar,power")
}

// ============================================================================
// Extended Knowledge Base Row (with Sr.No)
// ============================================================================

export interface KnowledgeBaseRow extends KnowledgeBase {
    srNo: number; // Display serial number (1, 2, 3...)
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface GetKnowledgeBasesResponse {
    status: boolean;
    data: Array<{
        next: string | null;
        previous: string | null;
        count: number;
        total_pages: number;
        results: KnowledgeBase[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Create Knowledge Base Types
// ============================================================================

export interface CreateKBPayload {
    kb_name: string; // Mandatory
    external_kb_link?: string; // Optional if attachment provided
    tags: string; // Mandatory, comma-separated (e.g., "solar,power")
    file_name?: string; // Only if attachment uploaded
    asset_type?: number; // Only if attachment (1 for image, 4 for PDF)
    attachment_id?: number; // Not used in create, only in edit
}

export interface CreateKnowledgeBaseResponse {
    status: boolean;
    data: Array<{
        result: boolean;
        error_data: any[];
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Update Knowledge Base Types
// ============================================================================

export interface UpdateKBPayload {
    id: number; // KB ID
    kb_name: string;
    external_kb_link: string; // Can be empty if attachment exists
    tags: string; // Comma-separated
    attachment_id?: number; // Optional, for attachment updates
}

export interface UpdateKnowledgeBaseResponse {
    status: boolean;
    data: Array<{
        id: number;
        kb_name: string;
        external_kb_link: string;
        attachment: KnowledgeBaseAttachment | Record<string, never>;
        tags: string;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Delete Knowledge Base Types
// ============================================================================

export interface DeleteKnowledgeBaseResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Bulk Delete Knowledge Bases Types
// ============================================================================

export interface BulkDeleteKnowledgeBasesPayload {
    kb_ids: number[]; // Array of KB IDs to delete
}

export interface BulkDeleteKnowledgeBasesResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Asset Upload Types (for attachments)
// ============================================================================

export interface AssetUploadPayload {
    asset_type: number; // 1 for images, 4 for PDFs
    attachment: File; // Binary file
    name: string; // Filename
    kb_type: boolean; // true for KB assets
}

export interface AssetUploadResponse {
    status: boolean;
    data: Array<{
        id: number;
        name: string;
        attachment: string; // URL to uploaded asset
        asset_type: number;
        created_at: string; // ISO 8601 datetime
        is_active: boolean;
        duration: string;
        created_by: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Bulk Upload Knowledge Bases Types
// ============================================================================

export interface BulkUploadKnowledgeBasesResponse {
    status: boolean;
    data: Array<{
        msg: string;
        success_code: number;
    }>;
    error: Record<string, unknown>;
}

// ============================================================================
// Dialog State Types
// ============================================================================

export interface DeleteKBDialogState {
    open: boolean;
    mode: "single" | "bulk"; // single = delete one KB, bulk = delete multiple
    kbToDelete?: KnowledgeBase; // For single delete
    kbIdsToDelete?: number[]; // For bulk delete
    isDeleting?: boolean;
}

export interface AddKBDialogState {
    open: boolean;
    mode: "create" | "edit";
    kbToEdit?: KnowledgeBase;
}

// ============================================================================
// Form State Types
// ============================================================================

export interface KBFormState {
    name: string;
    tags: string[]; // Array in UI for easier tag management
    externalLink: string;
    attachment: File | null;
    attachmentId?: number; // For edit mode when attachment already exists
}

export interface KBFormErrors {
    name?: string;
    tags?: string;
    externalLink?: string;
    attachment?: string;
}

// ============================================================================
// View State Types
// ============================================================================

export interface KnowledgeBaseViewState {
    kbs: KnowledgeBase[];
    loading: boolean;
    currentPage: number;
    totalPages: number;
    totalCount: number;
}
