// Assigned User
export interface AssignedUser {
  id: number;
  agent_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  additional_role: string | null;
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
  agent_type: string;
  profile_pic: string;
}

// Visit Location
export interface VisitLocation {
  primary_contact_id: number | null;
  name: string;
  city: string;
  country: string;
  zipcode: string;
  line1: string;
  line2: string;
  state: string;
  fw_location_id: string;
  latitude: number | null;
  longitude: number | null;
  fw_updated_at: string;
  source: number | null;
  location_type: string | null;
  company: string | null;
}

export interface deleteVisitResponse {
  status: boolean;
  data: deleteVisitInDataResponse[];
  error: errorResponse | null;
}
export interface bulkUpdateVisitResponse {
  status: boolean;
  data: bulkUpdateVisitInDataResponse[];
  error: errorResponse | null;
}

export interface bulkUpdateVisitInDataResponse {
  assigned_user: number;
  end_time: string;
  group_id: number;
  past_visit_count: number;
  start_time: string;
  todays_visit_included: boolean;
  visit_list_length: number;
}

export interface errorResponse {
  message?: string;
  success?: boolean;
  diff_fr_flag?: boolean;
  diff_time_and_fr?: boolean;
  diff_time_flag?: boolean;
}

export interface deleteVisitInDataResponse {
  success: boolean;
  msg: string;
}

export interface deleteVisitRequest {
  visit_ids: number[];
  ticket_id: number;
}

export interface bulkUpdateVisitRequest {
  visit_ids: string[];
}
// Main Visit Item
export interface VisitItem {
  id: number;
  name: string;
  description: string;
  description_text: string | null;
  visit_priority: string;
  status: string;
  expected_start_time: string;
  expected_end_time: string;
  scheduled_date: string;
  latitude: number;
  longitude: number;
  assigned_user: AssignedUser;
  visit_location_source: number;
  visit_location: VisitLocation;
  group_id: number | null;
  child_ticket_id: number | null;
  accept_reject_flag: number;
  travel_visit_flag: boolean;
  is_recurring: boolean;
  accept_reject: number;
  ticket_id: number;
  note: Record<string, unknown>;
  reassign_request: boolean;
  reshedule_request: boolean;
  reassign_detail: ReassignDetails[];
  reshedule_detail: ResheduleDetails[];
  rfc_id: number;
  selected_assets: any[];
  visit_type: string;
  payment_details: Record<string, unknown>;
  part_required: AssociatedAsset[] | null;
  is_payment_required: boolean;
  service_task_details: Record<string, unknown>;
  disable_update: boolean;
  collect_on: string | null;
}

export interface AssociatedAsset {
  id: number;
  name: string;
  serial_no: string;
  inv_type: string;
  parent_inv_type: string;
}

// Response type (array)
export interface ReassignDetails {
  id: number;
  created_at: string;
  comments: string;
  is_completed: boolean;
  state: number;
  status: number;
  updated_at: string;
  visit_id: number;

}
export interface ResheduleDetails {
  id: number;
  created_at: string;
  comments: string;
  is_completed: boolean;
  state: number;
  status: number;
  updated_at: string;
  visit_id: number;
  reschedule_start_time: string;
  reschedule_end_time: string;
  //make above in type script format
}
export type VisitListResponse = VisitItem[];