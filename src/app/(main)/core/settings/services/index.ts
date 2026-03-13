import { fetchApi } from "@/lib/api-utils";
import { AllServiceCatalogResponse } from "../types/service-catalog";
import type { UserAccessPermissionsResponse, RequestorListResponse, GetRequestorsListRequest, DeleteRequestorResponse, CountryDialCodesResponse, TimezonesResponse, LocationsResponse, CreateRequestorPayload, CreateRequestorApiResponse, UpdateRequestorPayload, UpdateRequestorApiResponse, SyncRequestorsResponse, BulkUploadResponse, BulkDeleteResponse, BulkDeleteRequest } from "../types/requestor";
import type { GroupListResponse, CreateGroupPayload, CreateGroupResponse, UpdateGroupPayload, UpdateGroupResponse, DeleteGroupResponse } from "../types/groups";
import type { RoleListResponse, SearchRolesPayload, SearchRolesResponse, CreateRolePayload, CreateRoleResponse, UpdateRolePayload, UpdateRoleResponse, DeleteRoleResponse } from "../types/roles";
import type { UserAccessPermissionsResponse as SkillsUserAccessPermissionsResponse, SkillListResponse, SearchSkillsPayload, SearchSkillsResponse, CreateSkillPayload, CreateSkillResponse, UpdateSkillPayload, UpdateSkillResponse, DeleteSkillResponse, SyncSkillsResponse, ToggleSkillStatusPayload, ToggleSkillStatusResponse } from "../types/skills";
import type { GetKnowledgeBasesResponse, CreateKBPayload, CreateKnowledgeBaseResponse, UpdateKBPayload, UpdateKnowledgeBaseResponse, DeleteKnowledgeBaseResponse, BulkDeleteKnowledgeBasesPayload, BulkDeleteKnowledgeBasesResponse, AssetUploadPayload, AssetUploadResponse, BulkUploadKnowledgeBasesResponse } from "../types/knowledge-base";
import type { GetNotificationConfigResponse, UpdateNotificationConfigResponse, ConfigServerParam } from "../types/notifications";
import type { ListDataResponse, AgentsListResponse, AgentSearchPayload, SkillProficiencyResponse, LocationSearchResponse, CreateAgentPayload, CreateAgentResponse, GetAgentDetailsResponse, UpdateAgentPayload, UpdateAgentResponse, DeleteAgentPayload, DeleteAgentResponse, BulkUploadAgentsResponse, BulkDeactivateAgentPayload, BulkDeactivateAgentResponse, BulkDeleteAgentPayload, BulkDeleteAgentResponse, ManagerListResponse, DeactivateAgentPayload, DeactivateAgentResponse, ActivateAgentPayload, ActivateAgentResponse } from "../types/agents";
import { getAssetType } from "../../tickets/[ticket_id]/lib/ticket-details-utils";
import type { ConfigServerParams, GetPaymentConfigResponse, UpdatePaymentConfigResponse } from '../types/payment-settings';
import { WhiteLabelResponse } from "../types/white-label";


export async function getAllServiceCatalog(token: string, pageNo: number, cookies?: string): Promise<AllServiceCatalogResponse> {
    return fetchApi({ endpoint: `/api/service_catalog/get/service_catalog/?page=${pageNo}`, token, cookies });
}
export async function getLinkedServiceTasks(
    token: string,
    catalogId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/alloted/service_tasks/${catalogId}/`,
        token,
        cookies,
    });
}


export async function detachCatalogTask(
    token: string,
    payload: {
        sc_id: number;
        st_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/detach/catalog_task/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function deleteServiceCatalog(
    token: string,
    catalogId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/update/delete/${catalogId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}
export async function updateServiceCatalog(
    token: string,
    catalogId: number,
    payload: {
        id: number;
        name: string;
        description: string | null;
        discount: number | null;
        is_deleted: boolean;
        created_by: number;
        last_updated_by: number;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/update/delete/${catalogId}/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}

export async function associateCatalogTask(
    token: string,
    payload: {
        sc_id: number;
        st_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/associate/task/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function createServiceCatalog(
    token: string,
    payload: {
        name: string;
        description: string | null;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/create/catalog/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}
export async function getAllServiceTask(token: string, pageNo: number, cookies?: string): Promise<AllServiceCatalogResponse> {
    return fetchApi({ endpoint: `/api/service_catalog/get/service_tasks/?page=${pageNo}`, token, cookies });
}


export async function getAssociatedChecklists(
    token: string,
    taskid: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/get/associated_checklist/${taskid}/`,
        token,
        cookies,
    });
}

export async function detachChecklist(
    token: string,
    payload: {
        st_id: number;
        checklist_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/get/deassociated/checklist/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}


export async function deleteServiceTask(
    token: string,
    taskId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/service_tasks/update_delete/${taskId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}



export async function updateServiceTask(
    token: string,
    taskId: number,
    payload: {
        id: number;
        name: string;
        description: string | null;
        discount: number | null;
        time: number;
        cost: number | null;
        created_by: number;
        last_updated_by: number;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/service_tasks/update_delete/${taskId}/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}


export async function associateChecklist(
    token: string,
    payload: {
        st_id: number;
        checklist_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/associate/checklist/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function createServiceTask(
    token: string,
    payload: {
        name: string;
        description: string | null;
        cost: number | null;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/add/tasks/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}
export async function getAllChecklist(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/form/checklist/view/?page=${pageNo}`, token, cookies });
}

export async function deleteChecklist(
    token: string,
    checklistId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/form/checklist/${checklistId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}

// ============================================================================
// MOBILE CONFIGURATION APIs
// ============================================================================

export async function getMobileConfig(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/admin/set_config_param/`, token, cookies });
}

export async function updateMobileConfig(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/admin/set_config_param/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function uploadAttachment(token: string, file: any): Promise<any> {
    console.log("uploadAttachment", file)
    const formData = new FormData();
    formData.append("attachment", file);           // (binary)
    formData.append("name", file.name);             // filename
    formData.append("asset_type", String(getAssetType(file))); // e.g., 'image', 'document'
    return fetchApi({
        endpoint: `/api/v3/assets/multipart/`,
        token,
        method: 'POST',
        body: formData,
        isFormData: true
    });
}

export async function getCsrPreview(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/csr/form/data/`, token, cookies });
}


// ============================================================================
// REQUESTOR APIs
// ============================================================================

/**
 * Get user access permissions for requestor module
 * Determines which buttons/features to show (is_requestor_allowed, requesters_sync)
 */
export async function getUserAccessPermissions(token: string, cookies?: string): Promise<UserAccessPermissionsResponse> {
    return fetchApi({
        endpoint: '/api/admin/user_access_permission/v2/',
        token,
        cookies,
    });
}

/**
 * Get paginated list of requestors with optional filters
 * POST endpoint with from_date, to_date, source, timezone payload
 */
export async function getRequestorsList(
    token: string,
    params: GetRequestorsListRequest,
    page: number = 1,
    cookies?: string
): Promise<RequestorListResponse> {
    return fetchApi({
        endpoint: `/api/admin/requestor/list/?page=${page}`,
        token,
        method: 'POST',
        body: params,
        cookies,
    });
}

/**
 * Delete a requestor by ID
 * Returns open visits if deletion is blocked, or success message if deleted
 */
export async function deleteRequestor(
    token: string,
    requestorId: number,
    cookies?: string
): Promise<DeleteRequestorResponse> {
    return fetchApi({
        endpoint: `/api/admin/requestor/${requestorId}/`,
        method: 'DELETE',
        token,
        cookies,
    });
}

/**
 * Get country dial codes for combobox
 */
export async function getCountryDialCodes(token: string): Promise<CountryDialCodesResponse> {
    return fetchApi({
        endpoint: '/api/get/country_dial_code/',
        token,
    });
}

/**
 * Get timezones for combobox
 */
export async function getTimezones(token: string): Promise<TimezonesResponse> {
    return fetchApi({
        endpoint: '/api/timezone/',
        token,
    });
}

/**
 * Get all locations for combobox
 */
export async function getAllLocations(token: string, cookies?: string): Promise<LocationsResponse> {
    return fetchApi({
        endpoint: '/api/admin/all_location/',
        token,
        cookies,
    });
}

/**
 * Create a new requestor
 */
export async function createRequestor(
    token: string,
    payload: CreateRequestorPayload,
    cookies?: string
): Promise<CreateRequestorApiResponse> {
    return fetchApi({
        endpoint: '/api/admin/requestor/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}
/**
 * Sync requestors from external source
 * GET endpoint with tenant_name query parameter
 */
export async function syncRequestors(
    token: string,
    tenantName: string,
    cookies?: string
): Promise<SyncRequestorsResponse> {
    return fetchApi({
        endpoint: `/api/get/requestors/sync/?tenant_name=${encodeURIComponent(tenantName)}`,
        method: 'GET',
        token,
        cookies,
    });
}
/**
 * Update an existing requestor by ID
 * Accepts partial payload - only provided fields will be updated
 */
export async function updateRequestor(
    token: string,
    requestorId: number,
    payload: UpdateRequestorPayload,
    cookies?: string
): Promise<UpdateRequestorApiResponse> {
    // Defensive validation: ensure ID is valid before making API call
    if (!requestorId || requestorId === undefined || typeof requestorId !== 'number') {
        throw new Error(`Invalid requestor ID for update: ${requestorId}. ID must be a valid number.`);
    }

    return fetchApi({
        endpoint: `/api/admin/requestor/${requestorId}/`,
        method: 'PUT',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Upload bulk requestors from CSV file
 * POST endpoint with multipart/form-data containing the CSV file
 */
export async function uploadBulkRequestors(
    token: string,
    file: File,
    cookies?: string
): Promise<BulkUploadResponse> {
    const formData = new FormData();
    formData.append('attachment', file);

    return fetchApi({
        endpoint: '/api/requestor/upload/',
        method: 'POST',
        token,
        body: formData,
        cookies,
        isFormData: true,
    });
}

/**
 * Bulk delete requestors
 * Single handles both validation (check_data: true) and deletion (check_data: false)
 */
export async function bulkDeleteRequestors(
    token: string,
    payload: BulkDeleteRequest,
    cookies?: string
): Promise<BulkDeleteResponse> {
    return fetchApi({
        endpoint: '/api/requester/bulk/delete/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}

// ============================================================================
// EULA / LICENSE AGREEMENT APIs
// ============================================================================

/**
 * Get list of EULA/license agreements
 */

export async function getEulaList(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/eula/licence/list/?page=${pageNo}`, token, cookies });
}

// Update existing EULA/license agreement
export async function updateEula(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/draft/agreement/data/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

// Delete EULA/license agreement by ID
export async function deleteAgreement(
    token: string,
    id: number,
    cookies?: string
) {
    console.log("deleteAgreementdeleteAgreementdeleteAgreementdeleteAgreement")
    return fetchApi({
        endpoint: `/api/user/license/agreement/${id}`,
        method: "DELETE",
        token,
        cookies,
    });
}

// Save EULA/license agreement
export async function saveEula(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/user/license/agreement/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}

// Accept default EULA/license agreement
export async function DefaultEula(
    token: string,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/user/license/agreement/`,
        method: "POST",
        body: { version: null },
        token,
        cookies,
    });
}

// ============================================================================
// GROUPS API FUNCTIONS
// ============================================================================

/**
 * Get paginated list of groups
 */
export async function getGroupsList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<GroupListResponse> {
    return fetchApi({
        endpoint: `/api/admin/groups/?page=${page}`,
        token,
        cookies,
    });
}

/**
 * Create a new group
 */
export async function createGroup(
    token: string,
    payload: CreateGroupPayload,
    cookies?: string
): Promise<CreateGroupResponse> {
    return fetchApi({
        endpoint: '/api/admin/groups/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Update an existing group by ID
 */
export async function updateGroup(
    token: string,
    groupId: number,
    payload: UpdateGroupPayload,
    cookies?: string
): Promise<UpdateGroupResponse> {
    return fetchApi({
        endpoint: `/api/admin/groups/${groupId}/`,
        method: 'PUT',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Delete a group by ID
 */
export async function deleteGroup(
    token: string,
    groupId: number,
    cookies?: string
): Promise<DeleteGroupResponse> {
    return fetchApi({
        endpoint: `/api/admin/groups/${groupId}/`,
        method: 'DELETE',
        token,
        cookies,
    });
}

// ============================================================================
// SUGGESTION MESSAGE API FUNCTIONS
// ============================================================================

/**
 * Get paginated list of suggestion messages
 */

export async function getSuggestions(token: string, pageNo: number, cookies?: string): Promise<AllServiceCatalogResponse> {
    return fetchApi({ endpoint: `/api/create/suggestion/msg/?page=${pageNo}`, token, cookies });
}

// Create a new suggestion message
export async function createSuggestion(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/create/suggestion/msg/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

// Remove a suggestion message by ID
export async function removeSuggestion(
    token: string,
    id: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/suggestion/msg/${id}`,
        method: "DELETE",
        token,
        cookies,
    });
}

// Edit an existing suggestion message by ID
export async function editSuggestion(
    token: string,
    id: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/suggestion/msg/${id}/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}


// ROLES API FUNCTIONS
// ============================================================================

/**
 * Get roles list with pagination
 */
export async function getRolesList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<RoleListResponse> {
    return fetchApi({
        endpoint: `/api/admin/roles/?page=${page}`,
        token,
        cookies,
    });
}

/**
 * Search roles by search_key
 */
export async function searchRoles(
    token: string,
    searchKey: string,
    page: number = 1,
    cookies?: string
): Promise<SearchRolesResponse> {
    return fetchApi({
        endpoint: `/api/admin/search/?page=${page}`,
        method: 'POST',
        token,
        body: {
            search_key: searchKey,
            module: 'role',
        },
        cookies,
    });
}

/**
 * Create a new role
 */
export async function createRole(
    token: string,
    payload: CreateRolePayload,
    cookies?: string
): Promise<CreateRoleResponse> {
    return fetchApi({
        endpoint: '/api/admin/roles/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Update an existing role by ID
 */
export async function updateRole(
    token: string,
    roleId: number,
    payload: UpdateRolePayload,
    cookies?: string
): Promise<UpdateRoleResponse> {
    return fetchApi({
        endpoint: `/api/admin/roles/${roleId}/`,
        method: 'PUT',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Delete a role by ID
 */
export async function deleteRole(
    token: string,
    roleId: number,
    cookies?: string
): Promise<DeleteRoleResponse> {
    return fetchApi({
        endpoint: `/api/admin/roles/${roleId}/`,
        method: 'DELETE',
        token,
        cookies,
    });
}

// ============================================================================
// SKILLS API FUNCTIONS
// ============================================================================

/**
 * Get user access permissions
 */
/**
 * Get user access permissions for skills
 */
export async function getSkillsUserAccessPermissions(
    token: string,
    cookies?: string
): Promise<SkillsUserAccessPermissionsResponse> {
    return fetchApi({
        endpoint: `/api/admin/user_access_permission/v2/`,
        token,
        cookies,
    });
}

/**
 * Get skills list with pagination
 */
export async function getSkillsList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<SkillListResponse> {
    return fetchApi({
        endpoint: `/api/admin/skills/?all=true&page=${page}`,
        token,
        cookies,
    });
}

/**
 * Search skills by search_key
 */
export async function searchSkills(
    token: string,
    searchKey: string,
    page: number = 1,
    cookies?: string
): Promise<SearchSkillsResponse> {
    const payload: SearchSkillsPayload = {
        module: 'skill',
        search_key: searchKey,
    };

    return fetchApi({
        endpoint: `/api/admin/search/?page=${page}`,
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Create a new skill
 */
export async function createSkill(
    token: string,
    payload: CreateSkillPayload,
    cookies?: string
): Promise<CreateSkillResponse> {
    return fetchApi({
        endpoint: `/api/admin/skills/`,
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Update an existing skill
 */
export async function updateSkill(
    token: string,
    skillId: number,
    payload: UpdateSkillPayload,
    cookies?: string
): Promise<UpdateSkillResponse> {
    return fetchApi({
        endpoint: `/api/admin/skills/${skillId}/`,
        method: 'PUT',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Delete a skill
 */
export async function deleteSkill(
    token: string,
    skillId: number,
    cookies?: string
): Promise<DeleteSkillResponse> {
    return fetchApi({
        endpoint: `/api/admin/skills/${skillId}/`,
        method: 'DELETE',
        token,
        cookies,
    });
}

/**
 * Sync skills (for non-GoDeskless CRM types)
 */
export async function syncSkills(
    token: string,
    cookies?: string
): Promise<SyncSkillsResponse> {
    return fetchApi({
        endpoint: `/api/sync/crm/skills/`,
        token,
        cookies,
    });
}

/**
 * Toggle skill status (activate/deactivate)
 */
export async function toggleSkillStatus(
    token: string,
    skillId: number,
    payload: ToggleSkillStatusPayload,
    cookies?: string
): Promise<any> {
    // Use 'any' for now since the API returns different structures
    return fetchApi({
        endpoint: `/api/admin/skills/${skillId}/status/`,
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}
// ============================================================================
// KNOWLEDGE BASE API FUNCTIONS
// ============================================================================

/**
 * Get paginated list of knowledge bases
 */
export async function getKnowledgeBasesList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<GetKnowledgeBasesResponse> {
    return fetchApi({
        endpoint: `/api/create/kb/?page=${page}`,
        token,
        cookies,
    });
}

/**
 * Create a new knowledge base
 * Supports both link-only (JSON) and file attachment (FormData) modes
 */
export async function createKnowledgeBase(
    token: string,
    payload: CreateKBPayload,
    file?: File,
    cookies?: string
): Promise<CreateKnowledgeBaseResponse> {
    // If file is provided, use FormData
    if (file) {
        const formData = new FormData();
        formData.append(file.name, file);
        formData.append('kb_type', 'true');
        formData.append('data', JSON.stringify([payload]));

        return fetchApi({
            endpoint: '/api/create/kb/',
            method: 'POST',
            token,
            body: formData,
            isFormData: true,
            cookies,
        });
    }

    // For link-only, use FormData with just data field
    const formData = new FormData();
    formData.append('data', JSON.stringify([payload]));

    return fetchApi({
        endpoint: '/api/create/kb/',
        method: 'POST',
        token,
        body: formData,
        isFormData: true,
        cookies,
    });
}

/**
 * Update an existing knowledge base
 */
export async function updateKnowledgeBase(
    token: string,
    kbId: number,
    payload: UpdateKBPayload,
    cookies?: string
): Promise<UpdateKnowledgeBaseResponse> {
    return fetchApi({
        endpoint: `/api/kb/links/${kbId}/`,
        method: 'PUT',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Delete a single knowledge base by ID
 */
export async function deleteKnowledgeBase(
    token: string,
    kbId: number,
    cookies?: string
): Promise<DeleteKnowledgeBaseResponse> {
    return fetchApi({
        endpoint: `/api/kb/links/${kbId}/`,
        method: 'DELETE',
        token,
        cookies,
    });
}

/**
 * Delete multiple knowledge bases by IDs
 */
export async function bulkDeleteKnowledgeBases(
    token: string,
    payload: BulkDeleteKnowledgeBasesPayload,
    cookies?: string
): Promise<BulkDeleteKnowledgeBasesResponse> {
    return fetchApi({
        endpoint: '/api/kb/bulk/delete/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}

/**
 * Upload an attachment file (image or PDF)
 * Returns asset with ID that can be used for KB creation/update
 */
export async function uploadAsset(
    token: string,
    file: File,
    assetType: 1 | 4,
    cookies?: string
): Promise<AssetUploadResponse> {
    const formData = new FormData();
    formData.append('attachment', file);
    formData.append('asset_type', assetType.toString());
    formData.append('name', file.name);
    formData.append('kb_type', 'true');

    return fetchApi({
        endpoint: '/api/v3/assets/multipart/',
        method: 'POST',
        token,
        body: formData,
        isFormData: true,
        cookies,
    });
}

/**
 * Bulk upload knowledge bases from CSV file
 */
export async function bulkUploadKnowledgeBases(
    token: string,
    file: File,
    cookies?: string
): Promise<BulkUploadKnowledgeBasesResponse> {
    const formData = new FormData();
    formData.append('kb_bulk_upload', file);

    return fetchApi({
        endpoint: '/api/kb/bulk/upload/',
        method: 'POST',
        token,
        body: formData,
        isFormData: true,
        cookies,
    });
}


// ============================================================================
// AUTO RESPONSES API FUNCTIONS
// ============================================================================

/**
 * Get paginated list of auto responses
 */
export async function getAllAutoResponses(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/get/all_communication/autoresponse/?page=${pageNo}`, token, cookies });
}

export async function getLanguageList(token: string): Promise<any> {
    return fetchApi({
        endpoint: '/api/language_list/',
        token,
    });
}

export async function getUserProfileInfo(token: string): Promise<any> {
    return fetchApi({
        endpoint: '/api/admin/profile/info/',
        token
    });
}

export async function patchUserProfile(token: string, payload: Partial<any>) {
    return fetchApi({
        endpoint: '/api/admin/profile/info/',
        method: "PATCH",
        body: payload,
        token
    });
}

// Change user password
export async function changePassword(
    token: string,
    payload: any
) {
    return fetchApi({
        endpoint: `/api/admin/change_password/`,
        method: "POST",
        body: payload,
        token
    });
}

// Update the customize message APi 
export async function editCustomizeResponse(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/communication-auto-response/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
    // ============================================================================
    // NOTIFICATION CONFIG API FUNCTIONS
    // ============================================================================
}
/**
 * Get notification configuration settings
 */
export async function getNotificationConfig(
    token: string,
    cookies?: string
): Promise<GetNotificationConfigResponse> {
    return fetchApi({
        endpoint: '/api/admin/noti_config_param/',
        method: 'GET',
        token,
        cookies,
    });
}

/**
 * Update notification configuration settings
 */
export async function updateNotificationConfig(
    token: string,
    payload: ConfigServerParam,
    cookies?: string
): Promise<UpdateNotificationConfigResponse> {
    return fetchApi({
        endpoint: '/api/admin/noti_config_param/',
        method: 'POST',
        token,
        body: payload,
        cookies,
    });
}

// ============================================================================
// AGENTS APIs
// ============================================================================

/**
 * Get roles, groups, and skills data
 * Used to populate filter dropdowns in agents view
 */
export async function getListData(
    token: string,
    cookies?: string
): Promise<ListDataResponse> {
    return fetchApi({
        endpoint: '/api/list/data/',
        method: 'GET',
        token,
        cookies,
    });
}

/**
 * Get agents list with optional filters
 * @param token - Authentication token
 * @param payload - Search filters (search_text, from_date, to_date, role, group_name, source)
 * @param page - Page number for pagination
 * @param status - "active" uses /registered/, "suspended" uses /deactive/
 * @param cookies - Optional cookies string
 */
export async function getAgentsList(
    token: string,
    payload: AgentSearchPayload,
    page: number = 1,
    status: "active" | "suspended" = "active",
    cookies?: string
): Promise<AgentsListResponse> {
    const endpoint = status === "suspended"
        ? `/api/admin/deactive/users/list/?page=${page}`
        : `/api/admin/registered/users/list/?page=${page}`;

    return fetchApi({
        endpoint,
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Get skill proficiency levels
 * Returns: ["Beginner", "Intermediate", "Professional", "Expert"]
 */
export async function getSkillProficiencyLevels(
    token: string,
    cookies?: string
): Promise<SkillProficiencyResponse> {
    return fetchApi({
        endpoint: '/api/get/skills/sublevel/',
        method: 'GET',
        token,
        cookies,
    });
}

/**
 * Search locations by name
 * @param token - Authentication token
 * @param searchName - Name to search for (partial match)
 * @param cookies - Optional cookies string
 */
export async function searchLocations(
    token: string,
    searchName: string,
    cookies?: string
): Promise<LocationSearchResponse> {
    return fetchApi({
        endpoint: '/api/get/locations/',
        method: 'POST',
        body: { name: searchName },
        token,
        cookies,
    });
}

/**
 * Create a new agent
 * @param token - Authentication token
 * @param payload - Agent creation data
 * @param cookies - Optional cookies string
 */
export async function createAgent(
    token: string,
    payload: CreateAgentPayload,
    cookies?: string
): Promise<CreateAgentResponse> {
    return fetchApi({
        endpoint: '/api/admin/agent/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Get agent details by ID (for edit mode)
 */
export async function getAgentDetails(
    token: string,
    agentId: number,
    cookies?: string
): Promise<GetAgentDetailsResponse> {
    return fetchApi({
        endpoint: `/api/admin/agent/details/${agentId}/`,
        method: 'GET',
        token,
        cookies,
    });
}

/**
 * Update an existing agent
 */
export async function updateAgent(
    token: string,
    payload: UpdateAgentPayload,
    cookies?: string
): Promise<UpdateAgentResponse> {
    return fetchApi({
        endpoint: '/api/admin/update/agent/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Delete an agent
 */
export async function deleteAgent(
    token: string,
    payload: DeleteAgentPayload,
    cookies?: string
): Promise<DeleteAgentResponse> {
    return fetchApi({
        endpoint: '/api/admin/delete/agent/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Upload bulk agents from CSV file
 */
export async function uploadBulkAgents(
    token: string,
    file: File,
    cookies?: string
): Promise<BulkUploadAgentsResponse> {
    const formData = new FormData();
    formData.append('attachment', file);

    return fetchApi({
        endpoint: '/api/user/bulk/upload/',
        method: 'POST',
        body: formData,
        token,
        cookies,
        isFormData: true,
    });
}

/**
 * Bulk deactivate agents
 */
export async function bulkDeactivateAgents(
    token: string,
    payload: BulkDeactivateAgentPayload,
    cookies?: string
): Promise<BulkDeactivateAgentResponse> {
    return fetchApi({
        endpoint: '/api/agent/bulk/deactivation/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Bulk delete agents
 */
export async function bulkDeleteAgents(
    token: string,
    payload: BulkDeleteAgentPayload,
    cookies?: string
): Promise<BulkDeleteAgentResponse> {
    return fetchApi({
        endpoint: '/api/agent/bulk/delete/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Get list of managers
 * Used when assigning managers to field agents or troubleshooters
 */
export async function getManagersList(
    token: string,
    cookies?: string
): Promise<ManagerListResponse> {
    return fetchApi({
        endpoint: '/api/admin/manager/list/',
        method: 'GET',
        token,
        cookies,
    });
}

/**
 * Deactivate a single agent
 * POST /api/user/deactvation/
 * 
 * Response can be:
 * 1. Success: { status: true, data: [{ msg: "User is deactivated successfully.", success_code: 1066 }] }
 * 2. Has open references: { status: true, data: [{ id, subject, ticket }...] }
 */
export async function deactivateAgent(
    token: string,
    userId: number,
    cookies?: string
): Promise<DeactivateAgentResponse> {
    return fetchApi({
        endpoint: '/api/user/deactvation/',
        method: 'POST',
        body: { user_id: userId },
        token,
        cookies,
    });
}

/**
 * Comment: Activate a single agent
 * POST /api/user/activation/
 * 
 * Response: { status: true, data: [{ msg: "User is activated successfully.", success_code: 1067 }] }
 */
export async function activateAgent(
    token: string,
    userId: number,
    cookies?: string
): Promise<ActivateAgentResponse> {
    return fetchApi({
        endpoint: '/api/user/activation/',
        method: 'POST',
        body: { user_id: userId },
        token,
        cookies,
    });
}


// ============================================================================
// PAYMENT CONFIG API FUNCTIONS
// ============================================================================

/**
 * Get payment configuration settings
 */
export async function getPaymentConfig(
    token: string,
    cookies?: string
): Promise<GetPaymentConfigResponse> {
    return fetchApi({
        endpoint: '/api/admin/noti_config_param/',
        token,
        cookies,
    });
}

/**
 * Update payment configuration settings
 */
export async function updatePaymentConfig(
    token: string,
    payload: ConfigServerParams,
    cookies?: string
): Promise<UpdatePaymentConfigResponse> {
    return fetchApi({
        endpoint: '/api/admin/noti_config_param/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * Validate payment gateway API key
 */
export async function validateGatewayKey(
    token: string,
    payload: {
        encrypted_api_key: string;
        gateway: string;
        currency: string;
    },
    cookies?: string
): Promise<{
    status: boolean;
    data?: { msg: string }[];
    error?: { msg: string };
}> {
    return fetchApi({
        endpoint: '/api/validate/gateway/key/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}
// ============================================================================
// WHITE LABEL API FUNCTIONS
// ============================================================================

/**
 * get white label API
 */
export async function getWhiteLabelData(
    token: string,
    payload: any,
    cookies?: string
): Promise<WhiteLabelResponse> {
    return fetchApi({
        endpoint: '/api/web/tenant/white/labels/',
        method: 'POST',
        body: payload,
        token,
        cookies,
    });
}

/**
 * save white label API
 */
export async function saveWhiteLabelImages(
    token: string,
    formData: any,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: '/api/snaphelp/white/labels/upload_image/',
        method: 'POST',
        body: formData,
        token,
        isFormData: true,
        cookies,
    });
}

// ============================================================================
// SERVER CONFIGURATION APIs
// ============================================================================

export async function getServerConfig(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/v2/admin/server_config_param/`, token, cookies });
}

export async function updateServerConfig(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/v2/admin/server_config_param/`,
        method: "PATCH",
        body: payload,
        token,
        cookies,
    });
}