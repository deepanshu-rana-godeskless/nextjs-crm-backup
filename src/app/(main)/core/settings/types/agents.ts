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
