"use client";

import * as React from "react";
import { toast } from "sonner";
import type { ComboBoxOption } from "@/components/ui/combobox";
import { INSTANCE_NAME } from "@/lib/api-utils";
import { InventoryHeader } from "../helpers/inventory-header";
import { InventoryDataTable } from "../helpers/inventory-data-table";
import { ChildAssetsDrawer } from "../helpers/child-assets-drawer";
import { BulkUploadInventoryDialog } from "../helpers/bulk-upload-inventory-dialog";
import { AddInventoryDialog } from "../helpers/add-inventory-dialog";
import {
    getUserAccessPermissions,
    getAllInvAssetTypes,
    getRequestorLocationList,
    getAssetLocations,
    getInventoryList,
    syncAssets,
} from "../../services/index";
import { getWarehouseManagerStatus, getClientCrmType } from "../../lib/inventory-utils";
import type {
    InventoryItem,
    InventoryFilterParams,
    InvAssetType,
    RequestorLocation,
    AssetLocation,
} from "../../types/inventory";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function InventoryView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [inventoryItems, setInventoryItems] = React.useState<InventoryItem[]>([]);
    const [invTypes, setInvTypes] = React.useState<InvAssetType[]>([]);
    const [assignedToList, setAssignedToList] = React.useState<RequestorLocation[]>([]);
    const [locationList, setLocationList] = React.useState<AssetLocation[]>([]);

    // ========================================================================
    // LOADING & ERROR STATES
    // ========================================================================

    const [loading, setLoading] = React.useState(true);
    const [loadingPermissions, setLoadingPermissions] = React.useState(true);

    // ========================================================================
    // PAGINATION STATES
    // ========================================================================

    const [currentPage, setCurrentPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);
    const [totalCount, setTotalCount] = React.useState(0);

    // ========================================================================
    // PERMISSION STATES
    // ========================================================================

    const [invThirdPartySync, setInvThirdPartySync] = React.useState(false);
    const [isWarehouseManager, setIsWarehouseManager] = React.useState(false);
    const [crmType, setCrmType] = React.useState<string | null>(null);

    // ========================================================================
    // FILTER STATES
    // ========================================================================

    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedAssetType, setSelectedAssetType] = React.useState<string | null>(null);
    const [selectedAssignedTo, setSelectedAssignedTo] = React.useState<string | null>(null);
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);

    // ========================================================================
    // DIALOG / DRAWER STATES
    // ========================================================================

    const [addDialogOpen, setAddDialogOpen] = React.useState(false);
    const [selectedEditItem, setSelectedEditItem] = React.useState<InventoryItem | null>(null);
    const [bulkUploadDialogOpen, setBulkUploadDialogOpen] = React.useState(false);
    const [drawerOpen, setDrawerOpen] = React.useState(false);
    const [selectedDrawerItem, setSelectedDrawerItem] = React.useState<InventoryItem | null>(null);

    // ========================================================================
    // COMBO BOX OPTIONS (memoized)
    // ========================================================================

    const assetTypeOptions: ComboBoxOption[] = React.useMemo(
        () => invTypes.map((t) => ({ value: String(t.id), label: t.name })),
        [invTypes]
    );

    const assignedToOptions: ComboBoxOption[] = React.useMemo(
        () =>
            assignedToList.map((r) => ({
                value: String(r.user_id),
                label: `${r.user__full_name} - ${r.location__name}`,
            })),
        [assignedToList]
    );

    const locationOptions: ComboBoxOption[] = React.useMemo(
        () => locationList.map((l) => ({ value: String(l.id), label: l.name })),
        [locationList]
    );

    // ========================================================================
    // CURRENT FILTERS (computed from state)
    // ========================================================================

    const currentFilters = React.useMemo((): InventoryFilterParams => {
        const filters: InventoryFilterParams = {};
        if (searchQuery.trim()) filters.search_text = searchQuery.trim();
        if (selectedAssetType) filters.asset_type = Number(selectedAssetType);
        if (selectedAssignedTo) filters.checked_out_to = Number(selectedAssignedTo);
        if (selectedLocation) filters.location = Number(selectedLocation);
        return filters;
    }, [searchQuery, selectedAssetType, selectedAssignedTo, selectedLocation]);

    // ========================================================================
    // LIFECYCLE: FETCH PERMISSIONS + INITIAL DATA
    // ========================================================================

    React.useEffect(() => {
        const initialize = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    toast.error("No access token found");
                    setLoading(false);
                    setLoadingPermissions(false);
                    return;
                }

                // === FETCH PERMISSIONS ===
                try {
                    const permissionsRes = await getUserAccessPermissions(token);
                    if (permissionsRes.status && permissionsRes.data?.[0]) {
                        setInvThirdPartySync(
                            permissionsRes.data[0].inventory_third_party_sync ?? false
                        );
                    }
                } catch (err: any) {
                    console.error("Failed to fetch permissions:", err);
                    toast.error("Failed to fetch user permissions");
                }

                // === GET WAREHOUSE MANAGER STATUS FROM COOKIES ===
                try {
                    const isWarehouse = getWarehouseManagerStatus();
                    setIsWarehouseManager(isWarehouse);
                } catch (err: any) {
                    console.error("Failed to determine warehouse manager status:", err);
                }

                // === GET CRM TYPE FROM COOKIES ===
                try {
                    const crm = getClientCrmType();
                    setCrmType(crm);
                } catch (err: any) {
                    console.error("Failed to determine CRM type:", err);
                }

                setLoadingPermissions(false);

                // === FETCH COMBO BOX DATA IN PARALLEL ===
                const [invTypesRes, assignedToRes, locationsRes] = await Promise.allSettled([
                    getAllInvAssetTypes(token),
                    getRequestorLocationList(token),
                    getAssetLocations(token),
                ]);

                if (invTypesRes.status === "fulfilled" && invTypesRes.value.status && invTypesRes.value.data?.[0]) {
                    setInvTypes(invTypesRes.value.data[0]);
                }

                if (assignedToRes.status === "fulfilled" && assignedToRes.value.status && assignedToRes.value.data?.[0]?.result) {
                    setAssignedToList(assignedToRes.value.data[0].result);
                }

                if (locationsRes.status === "fulfilled" && locationsRes.value.status && locationsRes.value.data?.[0]) {
                    setLocationList(locationsRes.value.data[0]);
                }

                // === FETCH INITIAL INVENTORY LIST ===
                try {
                    const listRes = await getInventoryList(token, 1);
                    if (listRes.status && listRes.data?.[0]) {
                        const listData = listRes.data[0];
                        setInventoryItems(listData.results || []);
                        setTotalPages(listData.total_pages || 1);
                        setTotalCount(listData.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch inventory list:", err);
                    toast.error("Failed to fetch inventory list");
                }
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, []);

    // ========================================================================
    // FETCH INVENTORY (with pagination + filters)
    // ========================================================================

    const fetchInventory = React.useCallback(
        async (
            pageNum: number = 1,
            filters?: InventoryFilterParams,
            silent: boolean = false
        ) => {
            try {
                if (!silent) setLoading(true);

                const token = localStorage.getItem("token");
                if (!token) throw new Error("No access token found");

                const listRes = await getInventoryList(token, pageNum, filters);

                if (listRes.status && listRes.data?.[0]) {
                    const listData = listRes.data[0];
                    setInventoryItems(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                    setCurrentPage(pageNum);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch inventory:", err);
                if (!silent) toast.error(err.message || "Failed to fetch inventory");
            } finally {
                if (!silent) setLoading(false);
            }
        },
        []
    );

    // ========================================================================
    // SEARCH HANDLER
    // ========================================================================

    const handleSearch = async () => {
        const filters = currentFilters;
        const hasFilters = Object.keys(filters).length > 0;

        if (!hasFilters) {
            toast.info("Please enter a search query or select a filter");
            return;
        }

        try {
            setLoading(true);
            await fetchInventory(1, filters);
        } catch (err: any) {
            console.error("Search error:", err);
            toast.error(err.message || "Failed to search inventory");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // CLEAR HANDLER
    // ========================================================================

    const handleClear = async () => {
        setSearchQuery("");
        setSelectedAssetType(null);
        setSelectedAssignedTo(null);
        setSelectedLocation(null);
        await fetchInventory(1);
    };

    // ========================================================================
    // PAGE CHANGE HANDLER
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        try {
            setLoading(true);

            const filters = currentFilters;
            const hasFilters = Object.keys(filters).length > 0;

            await fetchInventory(pageNum, hasFilters ? filters : undefined);
        } catch (err: any) {
            console.error("Page change error:", err);
            toast.error(err.message || "Failed to change page");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // ROW CLICK HANDLER (Consumable → open drawer)
    // ========================================================================

    const handleRowClick = (item: InventoryItem) => {
        if (item.root_asset_type_name === "Consumable") {
            setSelectedDrawerItem(item);
            setDrawerOpen(true);
        }
    };

    // ========================================================================
    // EDIT HANDLER (placeholder for future)
    // ========================================================================

    const handleEdit = (item: InventoryItem) => {
        setSelectedEditItem(item);
        setAddDialogOpen(true);
    };

    // ========================================================================
    // SYNC HANDLER
    // ========================================================================

    const handleSync = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
        toast.error("No access token found");
        return;
    }

    const toastId = toast.loading("Syncing assets...");

    try {
        setLoading(true);

        const response = await syncAssets(token, INSTANCE_NAME);

        if (response.status && response.data?.[0]?.success_code === 1125) {
            toast.success("Assets synced successfully", { id: toastId });

            const filters = currentFilters;
            const hasFilters = Object.keys(filters).length > 0;
            await fetchInventory(currentPage, hasFilters ? filters : undefined);
        } else {
            toast.error("Assets sync failed", { id: toastId });
        }
    } catch (err: any) {
        console.error("Sync failed:", err);
        toast.error(err.message || "Failed to sync assets", { id: toastId });
    } finally {
        setLoading(false);
    }
};

    // ========================================================================
    // DIALOG SUCCESS HANDLERS (silent refresh)
    // ========================================================================

    const handleAddSuccess = async () => {
        const filters = currentFilters;
        const hasFilters = Object.keys(filters).length > 0;
        await fetchInventory(currentPage, hasFilters ? filters : undefined, true);
    };

    const handleBulkUploadSuccess = async () => {
        const filters = currentFilters;
        const hasFilters = Object.keys(filters).length > 0;
        await fetchInventory(currentPage, hasFilters ? filters : undefined, true);
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="w-full space-y-4">
            {/* FILTER/HEADER SECTION */}
            <div className="w-full">
                <InventoryHeader
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedAssetType={selectedAssetType}
                    onAssetTypeChange={setSelectedAssetType}
                    selectedAssignedTo={selectedAssignedTo}
                    onAssignedToChange={setSelectedAssignedTo}
                    selectedLocation={selectedLocation}
                    onLocationChange={setSelectedLocation}
                    assetTypeOptions={assetTypeOptions}
                    assignedToOptions={assignedToOptions}
                    locationOptions={locationOptions}
                    onSearch={handleSearch}
                    onClear={handleClear}
                    onAddClick={() => setAddDialogOpen(true)}
                    onBulkUploadClick={() => setBulkUploadDialogOpen(true)}
                    onSyncClick={handleSync}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                    crmType={crmType}
                    isLoading={loading}
                />
            </div>

            {/* DATA TABLE SECTION */}
            <div className="w-full">
                <InventoryDataTable
                    data={inventoryItems}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    loading={loading || loadingPermissions}
                    onPageChange={handlePageChange}
                    onEdit={handleEdit}
                    onRowClick={handleRowClick}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                />
            </div>

            {/* CHILD ASSETS DRAWER */}
            <ChildAssetsDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                inventoryItem={selectedDrawerItem}
            />

            {/* ADD / EDIT INVENTORY DIALOG */}
            <AddInventoryDialog
                open={addDialogOpen}
                onOpenChange={(isOpen) => {
                    setAddDialogOpen(isOpen);
                    if (!isOpen) setSelectedEditItem(null);
                }}
                onSuccess={handleAddSuccess}
                preloadedInvTypes={invTypes}
                preloadedRequestorLocations={assignedToList}
                editItem={selectedEditItem}
            />

            {/* BULK UPLOAD DIALOG */}
            <BulkUploadInventoryDialog
                open={bulkUploadDialogOpen}
                onOpenChange={setBulkUploadDialogOpen}
                onUploadSuccess={handleBulkUploadSuccess}
            />
        </div>
    );
}