/**
 * Types for the Resources module
 */

import { ComboBoxOption } from "@/components/ui/combobox";

export interface ResourceLocationDetail {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}
export interface ResourceTypeDetail {
  id: number;
  type: "Fixed" | "Mobile";
  name: string;
}
export interface ResourceAsset {
  name: string;
  serial_no: string;
  asset_code: string;
  status: string;
  quantity: number;
  category: string;
  product_name?: string;
}
export interface ResourceFieldAgent {
  field_agent_name: string;
}
export interface Resource {
  id: number;

  name: string;
  description: string | null;

  resource_id: string;

  location: number;
  invresource_type: number;
  resource_type: string;
  location_detail: ResourceLocationDetail;
  res_type_detail: ResourceTypeDetail;

  asset_quantity: ResourceAsset[];
  field_agent: ResourceFieldAgent[];

  is_deleted: boolean;
  is_active: boolean;
  is_occupied: boolean;

  source: string;
}

export interface ResourceFilters {
  search?: string;
  resource_type?: number;
  location?: number;
  is_active?: boolean;
  is_occupied?: boolean;
}

export const RESOURCE_TYPES: ComboBoxOption[] = [
  { value: "Mobile", label: "Mobile" },
  { value: "Fixed", label: "Fixed" },
];

// This helps convert ID → Label (1 → Mobile)
export const RESOURCE_TYPE_MAP: Record<string, string> = {
  "1": "Mobile",
  "2": "Fixed",
};


export interface UserAccessPermissionsData {
    is_asset_allowed?: boolean;
    is_user_allowed?: boolean;
    is_requestor_allowed?: boolean;
    is_ticket_allowed?: boolean;
    is_roles_allowed?: boolean;
    is_groups_allowed?: boolean;
    is_dispatcher_allowed?: boolean;
    is_skill_show?: boolean;
    is_ticket_type_show?: boolean;
    is_customer_trail_expired?: boolean;
    parts_activity?: boolean;
    preferred_time_limit?: number;
    godeskless_tracking?: boolean;
    godeskless_calendar?: boolean;
    nearassetchecked?: boolean;
    recurringvisitenabled?: boolean;
    recurring_visit_days?: number;
    customer_sms_chat?: boolean;
    customer_whatsapp_chat?: boolean;
    whatsapp_from_number?: string;
    sms_from_number?: string;
    cust_using_snaphelp_app?: boolean;
    is_cutomer_chat_enabled?: boolean;
    show_location_fields?: boolean;
    max_visit_interval_limit?: number;
    show_schedule_visit?: boolean;
    snaphelp_onepage_webapp?: boolean;
    auto_schedule?: Record<string, any>;
    service_catalog_manual_flow?: boolean;
    fr_base_location?: boolean;
    is_dedicated_field_agent?: boolean;
    visit_time_interval?: number;
    inventory_third_party_sync: boolean;
    rating_limit?: number;
    requesters_sync?: boolean;
}

export interface UserAccessPermissionsResponse {
    status: boolean;
    data: UserAccessPermissionsData[];
    error: Record<string, any>;
}