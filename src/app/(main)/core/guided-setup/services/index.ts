import { fetchApi } from "@/lib/api-utils";

/**
 * Re-export all services needed by the guided setup wizard steps.
 * Each step component imports from here for a clean single-source.
 */

// ── Inventory Type services ──
export { createInventoryType } from "../../inventory/type/services/index";

// ── Product Catalog services ──
export { getAllInvAssetTypes, mutateProductCatalog } from "../../inventory/catalog/services/index";

// ── Inventory Item services ──
export {
  getAllInvAssetTypes as getInvAssetTypesForInventory,
  getAllLocationsOptimised,
  getRequestorLocationList,
  getProductCatalogByInvType,
  createInventory,
} from "../../inventory/inventory/services/index";

// ── Resource Type services ──
export { getAllResourceType, createNewResourceType } from "../../resources/type/services/index";

// ── Resources services ──
export {
  getAllResources,
  getAllInvResourceType,
  getAllInvLocation,
  createNewResource,
} from "../../resources/resources/services/index";

// ── Field Resource services ──
export {
  getAllFieldAgent,
  getMobileResources,
  createNewFieldResource,
} from "../../resources/field/services/index";

// ── Warehouse services ──
export {
  getWarehouseLocation,
  getManager,
  createWarehouseMapping,
  getAssignedWarehousesByManager,
} from "../../resources/warehouse/services/index";

// ── Resource Inventory services (for step 8) ──
// These are imported directly by AddResourceInventoryDialog which is self-contained

/**
 * Guided Setup-specific API services (progress persistence, etc.)
 */
export const guidedSetupServices = {
  // Future: persist setup progress to backend
  // saveProgress: async (token: string, data: any) => { ... },
  // getProgress: async (token: string) => { ... },
};