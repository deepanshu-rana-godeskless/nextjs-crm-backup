// Types for ticket details page
// Follows project type conventions

export interface TicketDetailsResponse {
    status: boolean;
    data: TicketDetails[];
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
    whatsapp_from_number?: string;
}

export interface frListRequest {   
    scheduled_date?: string,
    city? : string,
    ticket_id: number,
    radius:number,
    latitude: number,
    longitude: number,
    email: string,
    fr_location: string,
    part_required: string,
    reported_by: number,
    timezone: string
}



export interface frListDataApiResponse {
  status: boolean;
  data: frListDataResponse[];
  error: Record<string, any>;
}

export interface frListDataResponse {
  calender_sync: boolean;
  visits: Visit[];
  agent_id: number;
  is_admin: boolean;
  is_supervisor: boolean;
  user_id: number;
  assendents: number;
  is_active: boolean;
  created_by: number;
  created_at: string;
  total_resolved_issues: number;
  total_open_issue: number;
  field_rep_name: string;
  location_service_active: boolean;
  base_latitude: number;
  base_longitude: number;
  current_latitude: number;
  current_longitude: number;
  status: string;
  rating: number;
  read_only: boolean;
}

export interface Visit {
  id: number;
  fr_name: string;
  is_active: boolean;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  scheduled_date: string;
  scheduled_slot: number;
  status: number;
  description: string;
  assigned_user: number;
  ticket: number;
  priority: string;
  site_name: string;
  site_address: string;
  expected_start_time: string;
  expected_end_time: string;
  child_ticket_id: string;
  accept_reject: number;
  accept_reject_flag: number;
  start_travel_time: string;
  end_travel_time: string;
  visit_type: string;
  parent_subject: string;
  expected_start_time_converted: string;
  expected_end_time_converted: string;
  group: Group;
  parent_case_address: ParentCaseAddress;
  instance_url: string;
  crm_ticket_id: number;
  customer_name: string;
  company_name: string;
  fr_status: string;
}

export interface Group {
  id: number;
  name: string;
  group_id: string;
  description: string;
  fw_business_hours_id: number | null;
  fw_updated_at: string;
  source: string;
  is_system_generated: boolean;
  is_deleted: boolean;
  colour: string | null;
  read_only: boolean;
  permissions: any[];
}

export interface ParentCaseAddress {
  id: number;
  street1: string;
  street2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude: string;
  longitude: string;
  is_primary: boolean;
  location_name: string;
}

// Additional types for scheduling visits
export type ScheduleState = {
  start?: Date
  end?: Date
  showOverDurationDialog: boolean
  pendingEnd?: Date | null // end time user tried to set
}


// Types for routing API integration
export type RouteTravelMode = 'DRIVE' | 'WALK' | 'BICYCLE' | 'TWO_WHEELER' | 'TRANSIT';

export type RoutingPreference = 
	| 'TRAFFIC_UNAWARE' 
	| 'TRAFFIC_AWARE' 
	| 'TRAFFIC_AWARE_OPTIMAL';

export interface RouteLocation {
	lat: number;
	lng: number;
}

export interface RouteRequest {
	origin: RouteLocation;
	destination: RouteLocation;
	travelMode?: RouteTravelMode;
	routingPreference?: RoutingPreference;
	computeAlternativeRoutes?: boolean;
	departureTime?: Date;
	languageCode?: string;
	units?: 'METRIC' | 'IMPERIAL';
}

export interface RoutePolyline {
	encodedPolyline: string;
}

export interface RouteLeg {
	distanceMeters: number;
	duration: string; // e.g., "1920s"
	staticDuration: string; // duration without traffic
	polyline: RoutePolyline;
	startLocation: {
		latLng: { latitude: number; longitude: number };
	};
	endLocation: {
		latLng: { latitude: number; longitude: number };
	};
}

export interface Route {
	distanceMeters: number;
	duration: string; // e.g., "1920s"
	staticDuration: string; // duration without traffic
	polyline: RoutePolyline;
	description: string; // e.g., "via NH-48"
	legs: RouteLeg[];
	travelAdvisory?: {
		tollInfo?: {
			estimatedPrice?: Array<{
				currencyCode: string;
				units: string;
				nanos: number;
			}>;
		};
		speedReadingIntervals?: Array<{
			startPolylinePointIndex: number;
			endPolylinePointIndex: number;
			speed: 'NORMAL' | 'SLOW' | 'TRAFFIC_JAM';
		}>;
		/** Transit fare information (only for TRANSIT mode) */
		transitFare?: {
			currencyCode: string;
			units: string;
			nanos?: number;
		};
	};
	routeLabels?: string[];
}

export interface RoutesApiResponse {
	routes: Route[];
}

// Types for associated assets API
export interface AssociatedAssetsApiResponse {
  status: boolean;
  data: AssociatedAsset[];
  error: Record<string, any>;
}
export interface AssociatedAsset {
  id: number;
  name: string;
  visit_created: string | null;
}

// Types for user access permissions API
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
  error: Record<string, any>;
}

// Types for Best Match AI API
export interface BestMatchApiRequest {
  preferred_time: string;
  ticket_id: number;
  timezone: string;
}

export interface BestMatchApiResponse {
  status: boolean;
  data: BestMatchAgent[][];
  error: Record<string, any>;
}

// Types for Best Match AI API
export interface BestMatchAgentSkill {
  name: string;
  proficiency: string;
}

export interface BestMatchAgent {
  agent_id: number;
  is_admin: boolean;
  is_supervisor: boolean;
  account: string | null;
  user_id: number;
  assendents: number | null;
  is_active: boolean;
  created_by: number;
  created_at: string;
  total_resolved_issues: number;
  total_open_issue: number;
  gender: string | null;
  field_rep_name: string;
  location_service_active: boolean;
  base_latitude: number;
  base_longitude: number;
  current_latitude: number | null;
  current_longitude: number | null;
  status: string;
  rating: number;
  skills: BestMatchAgentSkill[];
  slots: any[];
}

// Types for AutoSchedule AI API
export interface AutoScheduleVisitRequest {
  ticket_id: number;
  timezone: string;
  is_payment_required: boolean;
  payment_type: "Full" | "Partial";
  payment_amount: number;
  remaining_amount: number;
  advanced_amount: number;
}

export interface AutoScheduleVisitResponse {
  status: boolean;
  data: { status: string }[];
  error: Record<string, any>;
}

// Types for Schedule Recurring Visits
export type RecurringPatternType = "Daily" | "Weekly" | "Monthly";

export interface RecurringVisitState {
  startDate: Date | undefined;
  endDate: Date | undefined;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  patternType: RecurringPatternType;
  repeatFrequency: number; // 1-99
  selectedWeekdays: number[]; // 0-6 (Sunday-Saturday)
  selectedMonthDates: number[]; // 1-31
  generatedDates: string[]; // YYYY-MM-DD format
}

export interface RecurringVisitPayload {
  status: string;
  ticket_id: number;
  assigned_agent_id: number;
  expected_start_time: string; // UTC ISO 8601
  expected_end_time: string; // UTC ISO 8601
  date: string; // YYYY-MM-DD (first date)
  group_id?: string;
  timezone: string;
  // Recurring-specific fields
  recurring_start_time: string; // HH:mm
  recurring_end_time: string; // HH:mm
  recurring_start_date: string; // YYYY-MM-DD
  recurring_end_date: string; // YYYY-MM-DD
  days_list: string[]; // ["Monday", "Friday"] for weekly
  recurring_event: RecurringPatternType | "Never";
  custom_dates: string[]; // All generated dates
  // Optional payment fields
  is_payment_required?: boolean;
  payment_type?: "Full" | "Partial";
  payment_amount?: number;
  remaining_amount?: number;
  advanced_amount?: number;
  // Service catalog integration
  task_ids?: number;
}

// Types for Service Catalog
export interface ServiceCatalogTask {
  id: number;
  name: string;
  visit_created: boolean;
  amount: number;
}

export interface ServiceCatalogResponse {
  status: boolean;
  data: [{
    sc_id: [{ sc_id: number }];
    tasks: ServiceCatalogTask[];
  }];
  error: Record<string, any>;
}

export interface ServiceCatalogScheduleRequest {
  ticket_id: number;
  tasks: [{ id: number }];
  is_payment_required: boolean;
}

export interface ServiceCatalogScheduleResponse {
  status: boolean;
  data: [{ msg: string; success_code: number }];
  error: Record<string, any>;
}

