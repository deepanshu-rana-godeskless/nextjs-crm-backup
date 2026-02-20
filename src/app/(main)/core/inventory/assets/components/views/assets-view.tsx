"use client";

import * as React from "react";
import { toast } from "sonner";
import type { ComboBoxOption } from "@/components/ui/combobox";
import { AssetsHeader } from "../helpers/assets-header";
import { AssetsDataTable } from "../helpers/assets-data-table";
import { UpdateStatusDialog } from "../helpers/update-status-dialog";
import { AssetActivityDrawer } from "../helpers/asset-activity-drawer";
import { ConsumableDrawer } from "../helpers/consumable-drawer";
import {
    getUserAccessPermissions,
    getAssetLocations,
    searchAssetsByStatus,
    updateStockStatus,
} from "../../services/index";
import { ASSET_STATUS_OPTIONS } from "../../lib/assets-utils";
import type {
    AssetStock,
    AssetLocationItem,
    SearchAssetPayload,
} from "../../types/assets";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function AssetsView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [assets, setAssets] = React.useState<AssetStock[]>([]);
    const [locations, setLocations] = React.useState<AssetLocationItem[]>([]);

    // ========================================================================
    // LOADING STATES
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

    // ========================================================================
    // FILTER STATES
    // ========================================================================

    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
        null
    );
    const [selectedLocation, setSelectedLocation] = React.useState<
        string | null
    >(null);

    // ========================================================================
    // DIALOG / DRAWER STATES
    // ========================================================================

    const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
    const [selectedStatusStock, setSelectedStatusStock] =
        React.useState<AssetStock | null>(null);

    const [drawerOpen, setDrawerOpen] = React.useState(false);
    const [selectedDrawerStock, setSelectedDrawerStock] =
        React.useState<AssetStock | null>(null);
    const [drawerType, setDrawerType] = React.useState<
        "activity" | "consumable"
    >("activity");

    // ========================================================================
    // COMBO BOX OPTIONS (memoized)
    // ========================================================================

    const statusOptions: ComboBoxOption[] = React.useMemo(
        () =>
            ASSET_STATUS_OPTIONS.map((s) => ({
                value: s.value,
                label: s.label,
            })),
        []
    );

    const locationOptions: ComboBoxOption[] = React.useMemo(
        () =>
            locations.map((l) => ({
                value: String(l.id),
                label: l.name,
            })),
        [locations]
    );

    // ========================================================================
    // BUILD SEARCH PAYLOAD
    // ========================================================================

    const buildPayload = React.useCallback((): SearchAssetPayload => {
        const payload: SearchAssetPayload = {};
        if (searchQuery.trim()) payload.search_text = searchQuery.trim();
        if (selectedStatus) payload.current_status = selectedStatus;
        if (selectedLocation) payload.location = Number(selectedLocation);
        return payload;
    }, [searchQuery, selectedStatus, selectedLocation]);

    // ========================================================================
    // LIFECYCLE: FETCH PERMISSIONS + LOCATIONS + INITIAL DATA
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
                    const permissionsRes =
                        await getUserAccessPermissions(token);
                    if (permissionsRes.status && permissionsRes.data?.[0]) {
                        setInvThirdPartySync(
                            permissionsRes.data[0]
                                .inventory_third_party_sync ?? false
                        );
                    }
                } catch (err: any) {
                    console.error("Failed to fetch permissions:", err);
                    toast.error("Failed to fetch user permissions");
                }

                setLoadingPermissions(false);

                // === FETCH LOCATIONS ===
                try {
                    const locRes = await getAssetLocations(token);
                    if (locRes.status && locRes.data?.[0]) {
                        setLocations(locRes.data[0]);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch locations:", err);
                }

                // === INITIAL SEARCH (empty payload → all assets) ===
                try {
                    const searchRes = await searchAssetsByStatus(
                        token,
                        1,
                        {}
                    );
                    if (searchRes.status && searchRes.data?.[0]) {
                        const d = searchRes.data[0];
                        setAssets(d.results || []);
                        setTotalPages(d.total_pages || 1);
                        setTotalCount(d.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch assets:", err);
                    toast.error("Failed to fetch assets");
                }
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, []);

    // ========================================================================
    // FETCH ASSETS (with pagination + payload)
    // ========================================================================

    const fetchAssets = React.useCallback(
        async (
            pageNum: number = 1,
            payload?: SearchAssetPayload,
            silent: boolean = false
        ) => {
            try {
                if (!silent) setLoading(true);

                const token = localStorage.getItem("token");
                if (!token) throw new Error("No access token found");

                const searchRes = await searchAssetsByStatus(
                    token,
                    pageNum,
                    payload || {}
                );

                if (searchRes.status && searchRes.data?.[0]) {
                    const d = searchRes.data[0];
                    setAssets(d.results || []);
                    setTotalPages(d.total_pages || 1);
                    setTotalCount(d.count || 0);
                    setCurrentPage(pageNum);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch assets:", err);
                if (!silent)
                    toast.error(err.message || "Failed to fetch assets");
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
        const payload = buildPayload();
        const hasFilters = Object.keys(payload).length > 0;

        if (!hasFilters) {
            toast.info("Please enter a search query or select a filter");
            return;
        }

        try {
            setLoading(true);
            await fetchAssets(1, payload);
        } catch (err: any) {
            console.error("Search error:", err);
            toast.error(err.message || "Failed to search assets");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // CLEAR HANDLER
    // ========================================================================

    const handleClear = async () => {
        setSearchQuery("");
        setSelectedStatus(null);
        setSelectedLocation(null);
        await fetchAssets(1);
    };

    // ========================================================================
    // PAGE CHANGE HANDLER
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        try {
            setLoading(true);

            const payload = buildPayload();
            const hasFilters = Object.keys(payload).length > 0;

            await fetchAssets(pageNum, hasFilters ? payload : undefined);
        } catch (err: any) {
            console.error("Page change error:", err);
            toast.error(err.message || "Failed to change page");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // EDIT STATUS HANDLER (open status dialog)
    // ========================================================================

    const handleEditStatus = (stock: AssetStock) => {
        setSelectedStatusStock(stock);
        setStatusDialogOpen(true);
    };

    // ========================================================================
    // STATUS UPDATE HANDLER (called from dialog)
    // ========================================================================

    const handleStatusUpdate = async (id: number, status: string) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            const res = await updateStockStatus(token, id, {
                current_status: status,
            });

            if (res.status) {
                toast.success("Status updated successfully");
                setStatusDialogOpen(false);
                setSelectedStatusStock(null);

                // Silent re-fetch current page with current filters
                const payload = buildPayload();
                const hasFilters = Object.keys(payload).length > 0;
                await fetchAssets(
                    currentPage,
                    hasFilters ? payload : undefined,
                    true
                );
            } else {
                toast.error("Failed to update status");
            }
        } catch (err: any) {
            console.error("Status update error:", err);
            toast.error(err.message || "Failed to update status");
        }
    };

    // ========================================================================
    // ROW CLICK HANDLER
    // ========================================================================

    const handleRowClick = (stock: AssetStock) => {
        setSelectedDrawerStock(stock);

        if (stock.inv_asset?.root_asset_type_name === "Consumable") {
            setDrawerType("consumable");
        } else {
            setDrawerType("activity");
        }

        setDrawerOpen(true);
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="w-full space-y-4">
            {/* FILTER / HEADER SECTION */}
            <div className="w-full">
                <AssetsHeader
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedStatus={selectedStatus}
                    onStatusChange={setSelectedStatus}
                    selectedLocation={selectedLocation}
                    onLocationChange={setSelectedLocation}
                    statusOptions={statusOptions}
                    locationOptions={locationOptions}
                    onSearch={handleSearch}
                    onClear={handleClear}
                    isLoading={loading}
                />
            </div>

            {/* DATA TABLE SECTION */}
            <div className="w-full">
                <AssetsDataTable
                    data={assets}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    loading={loading || loadingPermissions}
                    invThirdPartySync={invThirdPartySync}
                    onPageChange={handlePageChange}
                    onEditStatus={handleEditStatus}
                    onRowClick={handleRowClick}
                />
            </div>

            {/* UPDATE STATUS DIALOG */}
            <UpdateStatusDialog
                open={statusDialogOpen}
                onOpenChange={(isOpen) => {
                    setStatusDialogOpen(isOpen);
                    if (!isOpen) setSelectedStatusStock(null);
                }}
                stock={selectedStatusStock}
                onStatusUpdate={handleStatusUpdate}
            />

            {/* ASSET ACTIVITY DRAWER (non-Consumable) */}
            {drawerType === "activity" && (
                <AssetActivityDrawer
                    open={drawerOpen}
                    onOpenChange={setDrawerOpen}
                    stock={selectedDrawerStock}
                />
            )}

            {/* CONSUMABLE DRAWER (Consumable) */}
            {drawerType === "consumable" && (
                <ConsumableDrawer
                    open={drawerOpen}
                    onOpenChange={setDrawerOpen}
                    stock={selectedDrawerStock}
                />
            )}
        </div>
    );
}