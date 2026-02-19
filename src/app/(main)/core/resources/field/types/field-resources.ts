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