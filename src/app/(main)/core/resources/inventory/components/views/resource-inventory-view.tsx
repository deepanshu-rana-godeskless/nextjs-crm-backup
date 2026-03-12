"use client";

import * as React from "react";
import { toast } from "sonner";
import type { ComboBoxOption } from "@/components/ui/combobox";
import { ResourceInventoryHeader } from "../helpers/resource-inventory-header";
import { ResourceInventoryDataTable } from "../helpers/resource-inventory-data-table";
import { AddResourceInventoryDialog } from "../helpers/add-resource-inventory-dialog";
import { TransferInventoryDialog } from "../helpers/transfer-inventory-dialog";
import {
    getUserAccessPermissions,
    getAllInvResourceTypes,
    searchResourceInventory,
} from "../../services/index";
import { getWarehouseManagerStatus } from "../../lib/resource-inventory-utils";
import type {
    ResourceInventoryItem,
    InvResourceTypeItem,
    SearchResourceInventoryPayload,
} from "../../types/resource-inventory";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ResourceInventoryView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [inventoryItems, setInventoryItems] = React.useState<ResourceInventoryItem[]>([]);
    const [resourceTypes, setResourceTypes] = React.useState<InvResourceTypeItem[]>([]);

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
    const [isWarehouseManager, setIsWarehouseManager] = React.useState(false);

    // ========================================================================
    // FILTER STATES
    // ========================================================================

    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedResourceType, setSelectedResourceType] = React.useState<string | null>(null);

    // ========================================================================
    // DIALOG STATES
    // ========================================================================

    const [addDialogOpen, setAddDialogOpen] = React.useState(false);
    const [transferDialogOpen, setTransferDialogOpen] = React.useState(false);
    const [selectedTransferItem, setSelectedTransferItem] =
        React.useState<ResourceInventoryItem | null>(null);

    // ========================================================================
    // COMBO BOX OPTIONS
    // ========================================================================

    const resourceTypeOptions: ComboBoxOption[] = React.useMemo(
        () => resourceTypes.map((t) => ({ value: String(t.id), label: t.name })),
        [resourceTypes]
    );

    // ========================================================================
    // BUILD SEARCH PAYLOAD
    // ========================================================================

    const buildPayload = React.useCallback((): SearchResourceInventoryPayload => {
        const payload: SearchResourceInventoryPayload = {};
        if (searchQuery.trim()) payload.search_text = searchQuery.trim();
        if (selectedResourceType) payload.resource_type = selectedResourceType;
        return payload;
    }, [searchQuery, selectedResourceType]);

    // ========================================================================
    // FETCH RESOURCE INVENTORY
    // ========================================================================

    const fetchInventory = React.useCallback(
        async (
            pageNum: number = 1,
            payload?: SearchResourceInventoryPayload,
            silent: boolean = false
        ) => {
            try {
                if (!silent) setLoading(true);
                const token = localStorage.getItem("token");
                if (!token) throw new Error("No access token found");

                const res = await searchResourceInventory(
                    token,
                    pageNum,
                    payload || {}
                );

                if (res.status && res.data?.[0]) {
                    const d = res.data[0];
                    setInventoryItems(d.results || []);
                    setTotalPages(d.total_pages || 1);
                    setTotalCount(d.count || 0);
                    setCurrentPage(pageNum);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch resource inventory:", err);
                if (!silent)
                    toast.error(
                        err.message || "Failed to fetch resource inventory"
                    );
            } finally {
                if (!silent) setLoading(false);
            }
        },
        []
    );

    // ========================================================================
    // LIFECYCLE: PERMISSIONS → RESOURCE TYPES → INITIAL LIST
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

                // Warehouse manager from cookies
                try {
                    const wm = getWarehouseManagerStatus();
                    setIsWarehouseManager(wm);
                } catch (err: any) {
                    console.error("Failed to determine warehouse manager status:", err);
                }

                setLoadingPermissions(false);

                // Fetch resource types
                try {
                    const typesRes = await getAllInvResourceTypes(token);
                    if (typesRes.status && typesRes.data?.[0]) {
                        setResourceTypes(typesRes.data[0]);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch resource types:", err);
                }

                // Initial list fetch
                try {
                    const listRes = await searchResourceInventory(token, 1, {});
                    if (listRes.status && listRes.data?.[0]) {
                        const d = listRes.data[0];
                        setInventoryItems(d.results || []);
                        setTotalPages(d.total_pages || 1);
                        setTotalCount(d.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch resource inventory:", err);
                    toast.error("Failed to fetch resource inventory");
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
        await fetchInventory(1, payload);
    };

    // ========================================================================
    // CLEAR / RESET HANDLER
    // ========================================================================

    const handleClear = async () => {
        setSearchQuery("");
        setSelectedResourceType(null);
        await fetchInventory(1, {});
    };

    // ========================================================================
    // PAGE CHANGE HANDLER
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        const payload = buildPayload();
        const hasFilters = Object.keys(payload).length > 0;
        await fetchInventory(pageNum, hasFilters ? payload : undefined);
    };

    // ========================================================================
    // TRANSFER HANDLER
    // ========================================================================

    const handleTransfer = (item: ResourceInventoryItem) => {
        setSelectedTransferItem(item);
        setTransferDialogOpen(true);
    };

    // ========================================================================
    // SUCCESS HANDLERS (silent re-fetch)
    // ========================================================================

    const handleAddSuccess = async () => {
        const payload = buildPayload();
        const hasFilters = Object.keys(payload).length > 0;
        await fetchInventory(currentPage, hasFilters ? payload : undefined, true);
    };

    const handleTransferSuccess = async () => {
        const payload = buildPayload();
        const hasFilters = Object.keys(payload).length > 0;
        await fetchInventory(currentPage, hasFilters ? payload : undefined, true);
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="w-full space-y-4">
            {/* HEADER */}
            <div className="w-full">
                <ResourceInventoryHeader
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedResourceType={selectedResourceType}
                    onResourceTypeChange={setSelectedResourceType}
                    resourceTypeOptions={resourceTypeOptions}
                    onSearch={handleSearch}
                    onClear={handleClear}
                    onAddClick={() => setAddDialogOpen(true)}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                    isLoading={loading}
                />
            </div>

            {/* DATA TABLE */}
            <div className="w-full">
                <ResourceInventoryDataTable
                    data={inventoryItems}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    loading={loading || loadingPermissions}
                    invThirdPartySync={invThirdPartySync}
                    onPageChange={handlePageChange}
                    onTransfer={handleTransfer}
                />
            </div>

            {/* ADD RESOURCE INVENTORY DIALOG */}
            <AddResourceInventoryDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                onSuccess={handleAddSuccess}
            />

            {/* TRANSFER INVENTORY DIALOG */}
            <TransferInventoryDialog
                open={transferDialogOpen}
                onOpenChange={(isOpen) => {
                    setTransferDialogOpen(isOpen);
                    if (!isOpen) setSelectedTransferItem(null);
                }}
                inventoryItem={selectedTransferItem}
                onSuccess={handleTransferSuccess}
            />
        </div>
    );
}