// ============================================================================
// Agents Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Role data from list/data API
 */
export interface RoleData {
  id: number;
  name: string;
  fw_id: string;
  description?: string;
  source: string;
  is_system_generated: boolean;
}

/**
 * Group data from list/data API
 */
export interface GroupData {
  id: number;
  name: string;
  group_id: string;
  description?: string;
  source: string;
  colour?: string;
  is_system_generated: boolean;
  read_only: boolean;
}

/**
 * Skill data from list/data API
 */
export interface SkillData {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  name_es?: string;
  name_pt?: string;
  name_de?: string;
  name_fr?: string;
}

/**
 * Response from /api/list/data/ API
 * Contains roles, groups, and skills data
 */
export interface ListDataResponse {
  status: boolean;
  data: Array<{
    role_data: RoleData[];
    group_data: GroupData[];
    skill_data: SkillData[];
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Agent Location Object
// ============================================================================

export interface AgentLocation {
  id: number;
  name: string;
  primary_contact_id?: number;
  created_at?: string;
  updated_at?: string;
  latitude?: number;
  longitude?: number;
  line1?: string;
  line2?: string;
  [key: string]: any;
}

// ============================================================================
// Main Agent Item (Table Row)
// ============================================================================

export interface AgentItem {
  id: number;
  email: string;
  full_name: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  country_code: string;
  date_joined: string; // ISO 8601 datetime: "2026-01-29T04:44:16.250036Z"
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  is_email_verified: boolean;
  is_dispatcher_verified: boolean;
  is_deactivated: boolean;
  is_deleted: boolean;
  is_audetemi_user: boolean;
  agent_role: string; // e.g., "Warehouse Manager", "Dispatcher", "Field Agent"
  agent_type: string; // e.g., "Warehouse Manager", "Dispatcher"
  multi_role: string[]; // Array of roles, e.g., ["Dispatcher", "Field Agent"]
  role: string; // Primary role, e.g., "Agent", "Admin"
  source: string; // e.g., "GoDeskless", "Freshdesk"
  user_location: AgentLocation;
  dedicated_location: string[]; // Array of location names
  fw_time_zone: string; // e.g., "Kolkata", "Mumbai"
  componant_name: string; // e.g., "web"
  responder_id: string;
  [key: string]: any;
}

// ============================================================================
// Paginated List Response
// ============================================================================

export interface AgentsListResponse {
  status: boolean;
  data: Array<{
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: AgentItem[];
    admin_user_count: number;
    max_admin_user_allowed: number;
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// UI Models
// ============================================================================

/**
 * Agent Filter State
 * Manages filter inputs in the header
 */
export interface AgentFilterState {
  search: string;
  fromDate: Date | undefined;
  toDate: Date | undefined;
  role: string;
  groupName: string;
  status: "active" | "suspended";
}

/**
 * Agent Search Payload
 * Sent to the search API
 */
export interface AgentSearchPayload {
  search_text: string;
  from_date: string; // YYYY-MM-DD format
  to_date: string; // YYYY-MM-DD format
  role: string;
  group_name: string;
  source: string;
}

/**
 * Agent Row for Table
 * Extends AgentItem with serial number
 */
export interface AgentRow extends AgentItem {
  srNo: number;
}

// ============================================================================
// Timezone API Types
// ============================================================================

/**
 * Single timezone entry from /api/timezone/
 */
export interface TimezoneData {
  name: string;
  code: string;
}

/**
 * Response from /api/timezone/
 */
export interface TimezonesListResponse {
  status: boolean;
  data: TimezoneData[];
  error: Record<string, unknown>;
}

// ============================================================================
// Country Dial Code API Types
// ============================================================================

/**
 * Single country dial code entry from /api/get/country_dial_code/
 */
export interface CountryDialCodeData {
  name: string;
  dial_code: string;
  code: string; // Country code like "IN", "US", "IL"
}

/**
 * Response from /api/get/country_dial_code/
 */
export interface CountryDialCodesListResponse {
  status: boolean;
  data: CountryDialCodeData[];
  error: Record<string, unknown>;
}

// ============================================================================
// Skill Proficiency API Types
// ============================================================================

/**
 * Response from /api/get/skills/sublevel/
 * Returns array of proficiency levels
 */
export interface SkillProficiencyResponse {
  status: boolean;
  data: string[]; // ["Beginner", "Intermediate", "Professional", "Expert"]
  error: Record<string, unknown>;
}

// ============================================================================
// Location Search API Types
// ============================================================================

/**
 * Single location entry from /api/get/locations/
 */
export interface LocationData {
  id: number;
  name: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  zipcode?: string;
  latitude?: number;
  longitude?: number;
  location_type?: string;
  fw_location_id?: string;
  source?: string;
  primary_contact_id?: number;
  created_at?: string;
  updated_at?: string;
  company?: string | null;
}

/**
 * Response from POST /api/get/locations/
 */
export interface LocationSearchResponse {
  status: boolean;
  data: LocationData[];
  error: Record<string, unknown>;
}

/**
 * Payload for POST /api/get/locations/
 */
export interface LocationSearchPayload {
  name: string;
}

// ============================================================================
// Create Agent API Types
// ============================================================================

/**
 * Skill with proficiency for agent creation
 */
export interface SkillWithProficiency {
  id: number;
  name: string;
  is_active: boolean;
  name_es?: string;
  name_pt?: string;
  name_de?: string;
  name_fr?: string;
  proficiency: string;
}

/**
 * Payload for POST /api/admin/agent/
 */
export interface CreateAgentPayload {
  first_name: string;
  last_name: string;
  email: string;
  country_code: string;
  code: string; // Country code like "IN", "US"
  phone_number: string;
  timezone: string;
  group_ids: string[];
  role_ids: string[];
  location_id: string;
  agent_type: string;
  skills?: SkillWithProficiency[];
  language?: string;
  occasional?: boolean;
  assendents?: string;
  scoreboard_level_id?: number;
  manager?: string; // Manager email (optional, only for Field Agent or Troubleshooter)
}

/**
 * Agent info in create agent response
 */
export interface CreatedAgentInfo {
  id: number;
  agent_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  additional_role: string;
  date_joined: string;
  role: string;
  role_id: string;
  location: string;
  manager: string;
  full_name: string;
  is_delete: boolean;
  country_code: string;
  code: string;
  user_id: number;
  fw_time_zone: string;
  is_deactivated: boolean;
  phone_with_code: string;
  profile_pic: string;
  dedicated_location: string[];
  multi_role: string;
  group_name: string[];
  last_activity: Record<string, unknown>;
  role_list: string[];
  agent_roles: {
    fr_role: boolean;
    fm_role: boolean;
  };
  agent_type: string;
}

/**
 * Single created agent data
 */
export interface CreatedAgent {
  id: number;
  email: string;
  full_name: string;
  is_staff: boolean;
  is_active: boolean;
  is_email_verified: boolean;
  date_joined: string;
  phone_number: string;
  country_code: string;
  role: string;
  responder_id: string;
  first_name: string;
  last_name: string;
  is_superuser: boolean;
  is_deleted: boolean;
  is_audetemi_user: boolean;
  last_login: string | null;
  source: string;
  agent_info: CreatedAgentInfo;
  company_name: string;
  profile_picture: string;
  profile_pic_id: number | null;
}

/**
 * Response from POST /api/admin/agent/
 */
export interface CreateAgentResponse {
  status: boolean;
  data: CreatedAgent[];
  error: Record<string, unknown>;
}

// ============================================================================
// Get Agent Details API Types (Edit Mode)
// ============================================================================

/**
 * Agent roles object
 */
export interface AgentRoles {
  fr_role: boolean;
  fm_role: boolean;
}

/**
 * Agent detail data from GET /api/admin/agent/details/:id/
 */
export interface AgentDetailData {
  id: number;
  agent_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  additional_role: string | null;
  date_joined: string;
  role: string;
  role_id: number;
  location: string;
  manager: string;
  full_name: string;
  is_delete: boolean;
  country_code: string;
  code: string;
  user_id: number;
  fw_time_zone: string;
  is_deactivated: boolean;
  phone_with_code: string;
  profile_pic: string;
  dedicated_location: string[];
  multi_role: string;
  group_name: string[];
  last_activity: Record<string, unknown>;
  role_list: string[];
  agent_roles: AgentRoles;
  agent_type: string;
  user_source: string;
}

/**
 * Group data in agent details response
 */
export interface AgentDetailGroupData {
  id: number;
  name: string;
}

/**
 * Skill data in agent details response
 */
export interface AgentDetailSkillData {
  id: number;
  name: string;
  proficiency?: string;
}

/**
 * Response from GET /api/admin/agent/details/:id/
 */
export interface GetAgentDetailsResponse {
  agent_data: AgentDetailData;
  group_data: AgentDetailGroupData[];
  location: LocationData;
  skills: AgentDetailSkillData[];
}

// ============================================================================
// Update Agent API Types
// ============================================================================

/**
 * Payload for POST /api/admin/update/agent/
 */
export interface UpdateAgentPayload {
  id: number;
  agent_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  country_code: string;
  code: string;
  fw_time_zone: string;
  timezone: string;
  role: string;
  role_id: number;
  role_ids: string[];
  role_list: string[];
  group: string;
  group_id: number;
  group_name: string[];
  location: LocationData;
  skills: SkillWithProficiency[];
  // Copied from original agent data
  additional_role: string | null;
  date_joined: string;
  full_name: string;
  is_delete: boolean;
  user_id: number;
  is_deactivated: boolean;
  phone_with_code: string;
  profile_pic: string;
  dedicated_location: string[];
  dedicated_loc_id: number | null;
  multi_role: string;
  last_activity: Record<string, unknown>;
  agent_roles: AgentRoles;
  agent_type: string;
  user_source: string;
  manager: string;
}

/**
 * Response from POST /api/admin/update/agent/
 */
export interface UpdateAgentResponse {
  status: boolean;
  data: Array<{ msg: string }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Delete Agent API Types
// ============================================================================

/**
 * Open visit item when agent cannot be deleted
 */
export interface AgentOpenVisitItem {
  id: number;
  subject: string;
  ticket: boolean;
}

/**
 * Payload for POST /api/admin/delete/agent/
 */
export interface DeleteAgentPayload {
  id: number;
  email: string;
  full_name: string;
  is_staff: boolean;
  is_active: boolean;
  is_superuser: boolean;
  is_email_verified: boolean;
  is_dispatcher_verified: boolean;
  is_deactivated: boolean;
  is_deleted: boolean;
  is_audetemi_user: boolean;
  agent_role: string;
  agent_type: string;
  componant_name: string;
  country_code: string;
  date_joined: string;
  dedicated_location: string[];
  first_name: string;
  last_name: string;
  fw_time_zone: string;
  multi_role: string[];
  phone_number: string;
  responder_id: string;
  role: string;
  source: string;
  user_location: AgentLocation;
}

/**
 * Response from POST /api/admin/delete/agent/
 * Case 1: Successful deletion - data contains { msg: "Agent Successfully deleted !" }
 * Case 2: Has open visits - data contains array of visit objects
 */
export interface DeleteAgentResponse {
  status: boolean;
  data: Array<{ msg: string } | AgentOpenVisitItem>;
  error: Record<string, unknown>;
}

// ============================================================================
// Bulk Upload Agents API Types
// ============================================================================

/**
 * Response from POST /api/user/bulk/upload/
 */
export interface BulkUploadAgentsResponse {
  status: boolean;
  data: Array<{
    msg: string;
    success_code?: number;
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Bulk Deactivate Agents API Types
// ============================================================================

/**
 * Payload for POST /api/agent/bulk/deactivation/
 */
export interface BulkDeactivateAgentPayload {
  user_ids: number[];
  check_data: boolean;
}

/**
 * Agent data for deactivation response
 */
export interface DeactivatableAgent {
  id: number;
  full_name: string;
}

/**
 * Response from POST /api/agent/bulk/deactivation/
 */
export interface BulkDeactivateAgentResponse {
  status: boolean;
  data: Array<{
    user_list: DeactivatableAgent[];
    deactivate_user: DeactivatableAgent[];
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Bulk Delete Agents API Types
// ============================================================================

/**
 * Payload for POST /api/agent/bulk/delete/
 */
export interface BulkDeleteAgentPayload {
  user_ids: number[];
  check_data: boolean;
}

/**
 * Agent data for deletion response
 */
export interface DeletableAgent {
  id: number;
  full_name: string;
}

/**
 * Response from POST /api/agent/bulk/delete/
 */
export interface BulkDeleteAgentResponse {
  status: boolean;
  data: Array<{
    delete_user?: DeletableAgent[];
    user_list?: DeletableAgent[];
    msg?: string;
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Single Agent Deactivation API Types
// ============================================================================

/**
 * Payload for POST /api/user/deactvation/ (single agent)
 */
export interface DeactivateAgentPayload {
  user_id: number;
}

/**
 * Work order/visit item in deactivation error response
 */
export interface WorkOrderItem {
  id: string;
  subject: string;
  ticket: boolean;
}

/**
 * Response from POST /api/user/deactvation/
 * Can be:
 * 1. Success: { status: true, data: [{ msg: "...", success_code: 1066 }] }
 * 2. Has open references: { status: true, data: [...WorkOrderItem[]] }
 */
export interface DeactivateAgentResponse {
  status: boolean;
  data?: Array<{
    msg?: string;
    success_code?: number;
    id?: string;
    subject?: string;
    ticket?: boolean;
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Activate Agent API Types
// ============================================================================

export interface ActivateAgentPayload {
  user_id: number;
}

/**
 * Response from POST /api/user/activation/
 * Success: { status: true, data: [{ msg: "...", success_code: 1067 }] }
 */
export interface ActivateAgentResponse {
  status: boolean;
  data?: Array<{
    msg?: string;
    success_code?: number;
  }>;
  error: Record<string, unknown>;
}

// ============================================================================
// Manager List API Types
// ============================================================================

/**
 * Manager data from GET /api/admin/manager/list/
 */
export interface ManagerData {
  id: number;
  email: string;
  full_name: string;
  profile_picture: string;
  agent_type: string; // e.g., "Field Manager"
  additional_role: string | null;
  assendents: string | null;
  is_active: boolean;
  manager_name: string | null;
  manager_id: number | null;
  location_service_active: boolean;
  is_eula_signed: boolean;
  eula_signed_version: string | null;
  eula_latest_version: string;
  agent_id: number;
}

//manager list API response contains array of manager data arrays
export interface ManagerListResponse {
  status: boolean;
  data: ManagerData[][];
  error: Record<string, unknown>;
}

