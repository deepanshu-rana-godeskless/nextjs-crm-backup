"use client";

import * as React from "react";
import { toast } from "sonner";
import type { ComboBoxOption } from "@/components/ui/combobox";
import { StockHeader } from "../helpers/stock-header";
import { StockDataTable } from "../helpers/stock-data-table";
import { UpdateStockStatusDialog } from "../helpers/update-stock-status-dialog";
import { StockActivityDrawer } from "../helpers/stock-activity-drawer";
import { StockConsumableDrawer } from "../helpers/stock-consumable-drawer";
import {
    getUserAccessPermissions,
    getStockLocations,
    searchStockByStatus,
    updateStockStatus,
} from "../../services/index";
import { STOCK_SEARCH_STATUS_OPTIONS } from "../../lib/stock-utils";
import type {
    StockItem,
    StockLocationItem,
    SearchStockPayload,
} from "../../types/stock";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function StockView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [stocks, setStocks] = React.useState<StockItem[]>([]);
    const [locations, setLocations] = React.useState<StockLocationItem[]>([]);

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
    const [selectedStatus, setSelectedStatus] = React.useState<string | null>(null);
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);

    // ========================================================================
    // DIALOG / DRAWER STATES
    // ========================================================================

    const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
    const [selectedStatusStock, setSelectedStatusStock] = React.useState<StockItem | null>(null);

    const [drawerOpen, setDrawerOpen] = React.useState(false);
    const [selectedDrawerStock, setSelectedDrawerStock] = React.useState<StockItem | null>(null);
    const [drawerType, setDrawerType] = React.useState<"activity" | "consumable">("activity");

    // ========================================================================
    // COMBO BOX OPTIONS (memoized)
    // ========================================================================

    const statusOptions: ComboBoxOption[] = React.useMemo(
        () => STOCK_SEARCH_STATUS_OPTIONS.map((s) => ({ value: s.value, label: s.label })),
        []
    );

    const locationOptions: ComboBoxOption[] = React.useMemo(
        () => locations.map((l) => ({ value: String(l.id), label: l.name })),
        [locations]
    );

    // ========================================================================
    // BUILD SEARCH PAYLOAD
    // ========================================================================

    const buildPayload = React.useCallback((): SearchStockPayload => {
        const payload: SearchStockPayload = {};
        if (searchQuery.trim()) payload.search_text = searchQuery.trim();
        if (selectedStatus) payload.current_status = selectedStatus;
        if (selectedLocation) payload.location = Number(selectedLocation);
        return payload;
    }, [searchQuery, selectedStatus, selectedLocation]);

    // ========================================================================
    // FETCH STOCK (with pagination + payload)
    // ========================================================================

    const fetchStock = React.useCallback(
        async (
            pageNum: number = 1,
            payload?: SearchStockPayload,
            silent: boolean = false
        ) => {
            try {
                if (!silent) setLoading(true);
                const token = localStorage.getItem("token");
                if (!token) throw new Error("No access token found");

                const res = await searchStockByStatus(token, pageNum, payload || {});

                if (res.status && res.data?.[0]) {
                    const d = res.data[0];
                    setStocks(d.results || []);
                    setTotalPages(d.total_pages || 1);
                    setTotalCount(d.count || 0);
                    setCurrentPage(pageNum);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch stock:", err);
                if (!silent) toast.error(err.message || "Failed to fetch stock");
            } finally {
                if (!silent) setLoading(false);
            }
        },
        []
    );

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

                // Fetch permissions
                try {
                    const permRes = await getUserAccessPermissions(token);
                    if (permRes.status && permRes.data?.[0]) {
                        setInvThirdPartySync(
                            permRes.data[0].inventory_third_party_sync ?? false
                        );
                    }
                } catch (err: any) {
                    console.error("Failed to fetch permissions:", err);
                    toast.error("Failed to fetch user permissions");
                }

                setLoadingPermissions(false);

                // Fetch locations
                try {
                    const locRes = await getStockLocations(token);
                    if (locRes.status && locRes.data?.[0]) {
                        setLocations(locRes.data[0]);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch locations:", err);
                }

                // Initial stock search
                try {
                    const searchRes = await searchStockByStatus(token, 1, {});
                    if (searchRes.status && searchRes.data?.[0]) {
                        const d = searchRes.data[0];
                        setStocks(d.results || []);
                        setTotalPages(d.total_pages || 1);
                        setTotalCount(d.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch stock:", err);
                    toast.error("Failed to fetch stock");
                }
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, []);

    // ========================================================================
    // SEARCH HANDLER
    // ========================================================================

    const handleSearch = async () => {
        const payload = buildPayload();
        await fetchStock(1, payload);
    };

    // ========================================================================
    // CLEAR HANDLER
    // ========================================================================

    const handleClear = async () => {
        setSearchQuery("");
        setSelectedStatus(null);
        setSelectedLocation(null);
        await fetchStock(1, {});
    };

    // ========================================================================
    // PAGE CHANGE HANDLER
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        const payload = buildPayload();
        const hasFilters = Object.keys(payload).length > 0;
        await fetchStock(pageNum, hasFilters ? payload : undefined);
    };

    // ========================================================================
    // EDIT STATUS HANDLER
    // ========================================================================

    const handleEditStatus = (stock: StockItem) => {
        setSelectedStatusStock(stock);
        setStatusDialogOpen(true);
    };

    // ========================================================================
    // STATUS UPDATE HANDLER
    // ========================================================================

    const handleStatusUpdate = async (id: number, status: string) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            toast.loading("Updating status...", { id: "stock-status-update" });

            const res = await updateStockStatus(token, id, {
                current_status: status,
                id,
            });

            if (res.status) {
                toast.success("Status updated successfully", { id: "stock-status-update" });
                setStatusDialogOpen(false);
                setSelectedStatusStock(null);

                // Silent re-fetch current page
                const payload = buildPayload();
                const hasFilters = Object.keys(payload).length > 0;
                await fetchStock(currentPage, hasFilters ? payload : undefined, true);
            } else {
                toast.error("Failed to update status", { id: "stock-status-update" });
            }
        } catch (err: any) {
            console.error("Status update error:", err);
            toast.error(err.message || "Failed to update status", { id: "stock-status-update" });
        }
    };

    // ========================================================================
    // ROW CLICK HANDLER
    // ========================================================================

    const handleRowClick = (stock: StockItem) => {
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
            {/* FILTER / HEADER */}
            <div className="w-full">
                <StockHeader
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

            {/* DATA TABLE */}
            <div className="w-full">
                <StockDataTable
                    data={stocks}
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
            <UpdateStockStatusDialog
                open={statusDialogOpen}
                onOpenChange={(isOpen) => {
                    setStatusDialogOpen(isOpen);
                    if (!isOpen) setSelectedStatusStock(null);
                }}
                stock={selectedStatusStock}
                onStatusUpdate={handleStatusUpdate}
            />

            {/* ACTIVITY DRAWER (non-Consumable) */}
            {drawerType === "activity" && (
                <StockActivityDrawer
                    open={drawerOpen}
                    onOpenChange={setDrawerOpen}
                    stock={selectedDrawerStock}
                />
            )}

            {/* CONSUMABLE DRAWER */}
            {drawerType === "consumable" && (
                <StockConsumableDrawer
                    open={drawerOpen}
                    onOpenChange={setDrawerOpen}
                    stock={selectedDrawerStock}
                />
            )}
        </div>
    );
}