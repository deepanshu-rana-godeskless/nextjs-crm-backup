"use client";

import * as React from "react";

import { toast } from "sonner";
import { InventoryTypeHeader } from "../helpers/inventory-type-header";
import { InventoryTypeDataTable } from "../helpers/inventory-type-data-table";
import { AddInventoryTypeDialog } from "../helpers/add-inventory-type-dialog";
import {
    getUserAccessPermissions,
    getInventoryTypesList,
    searchInventoryTypes,
} from "../../services/index";
import { getWarehouseManagerStatus } from "../../lib/inventory-type-utils";
import type {
    InventoryType,
    UserAccessPermissionsResponse,
    SearchInventoryTypePayload,
} from "../../types/inventory-type";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function InventoryTypeView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [inventoryTypes, setInventoryTypes] = React.useState<InventoryType[]>([]);
    const [userAccessPermissions, setUserAccessPermissions] =
        React.useState<UserAccessPermissionsResponse | null>(null);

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

    // ========================================================================
    // FILTER STATES
    // ========================================================================

    const [searchQuery, setSearchQuery] = React.useState("");
    const [isSearchMode, setIsSearchMode] = React.useState(false);

    // ========================================================================
    // DIALOG STATES
    // ========================================================================

    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [dialogMode, setDialogMode] = React.useState<"add" | "edit">("add");
    const [editingItem, setEditingItem] = React.useState<InventoryType | null>(null);

    // ========================================================================
    // LIFECYCLE: FETCH PERMISSIONS & INITIAL DATA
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
                        setUserAccessPermissions(permissionsRes);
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

                setLoadingPermissions(false);

                // === FETCH INITIAL INVENTORY TYPES LIST ===
                try {
                    const listRes = await getInventoryTypesList(token, 1);
                    if (listRes.status && listRes.data?.[0]) {
                        const listData = listRes.data[0];
                        setInventoryTypes(listData.results || []);
                        setTotalPages(listData.total_pages || 1);
                        setTotalCount(listData.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch inventory types:", err);
                    toast.error("Failed to fetch inventory types");
                }
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, []);

    // ========================================================================
    // FETCH INVENTORY TYPES (with pagination)
    // ========================================================================

    const fetchInventoryTypes = React.useCallback(
        async (pageNum: number = 1, silent: boolean = false) => {
            try {
                if (!silent) {
                    setLoading(true);
                }

                const token = localStorage.getItem("token");
                if (!token) {
                    throw new Error("No access token found");
                }

                const listRes = await getInventoryTypesList(token, pageNum);

                if (listRes.status && listRes.data?.[0]) {
                    const listData = listRes.data[0];
                    setInventoryTypes(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                    setCurrentPage(pageNum);
                    setIsSearchMode(false);
                    setSearchQuery("");
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch inventory types:", err);
                if (!silent) {
                    toast.error(err.message || "Failed to fetch inventory types");
                }
            } finally {
                if (!silent) {
                    setLoading(false);
                }
            }
        },
        []
    );

    // ========================================================================
    // SEARCH INVENTORY TYPES
    // ========================================================================

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            toast.info("Please enter a search query");
            return;
        }

        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("No access token found");
            }

            const payload: SearchInventoryTypePayload = {
                name: searchQuery.trim(),
                description: searchQuery.trim(),
            };

            const searchRes = await searchInventoryTypes(token, payload, 1);

            if (searchRes.status && searchRes.data?.[0]) {
                const listData = searchRes.data[0];
                setInventoryTypes(listData.results || []);
                setTotalPages(listData.total_pages || 1);
                setTotalCount(listData.count || 0);
                setCurrentPage(1);
                setIsSearchMode(true);

                if ((listData.results || []).length === 0) {
                    toast.info("No inventory types found matching your search");
                } else {
                    toast.success("Search completed successfully");
                }
            } else {
                throw new Error("Invalid response format");
            }
        } catch (err: any) {
            console.error("Search error:", err);
            toast.error(err.message || "Failed to search inventory types");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // RESET FILTERS & SEARCH
    // ========================================================================

    const handleReset = async () => {
        try {
            setSearchQuery("");
            setIsSearchMode(false);
            await fetchInventoryTypes(1);
            toast.success("Filters reset");
        } catch (err: any) {
            console.error("Reset error:", err);
            toast.error(err.message || "Failed to reset filters");
        }
    };

    // ========================================================================
    // PAGINATION: CHANGE PAGE
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        try {
            if (isSearchMode && searchQuery.trim()) {
                // If in search mode, search with new page
                const token = localStorage.getItem("token");
                if (!token) {
                    throw new Error("No access token found");
                }

                const payload: SearchInventoryTypePayload = {
                    name: searchQuery.trim(),
                    description: searchQuery.trim(),
                };

                setLoading(true);

                const searchRes = await searchInventoryTypes(token, payload, pageNum);

                if (searchRes.status && searchRes.data?.[0]) {
                    const listData = searchRes.data[0];
                    setInventoryTypes(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                    setCurrentPage(pageNum);
                }
            } else {
                // Fetch normal list with new page
                setLoading(true);
                await fetchInventoryTypes(pageNum);
            }
        } catch (err: any) {
            console.error("Page change error:", err);
            toast.error(err.message || "Failed to change page");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // DIALOG HANDLERS
    // ========================================================================

    const handleAddClick = () => {
        setDialogMode("add");
        setEditingItem(null);
        setDialogOpen(true);
    };

    const handleEditClick = (item: InventoryType) => {
        setDialogMode("edit");
        setEditingItem(item);
        setDialogOpen(true);
    };

    const handleDialogSuccess = async () => {
        // Silently refetch the list (no loading state, no toast)
        // If in search mode, refetch search results; otherwise refetch list
        if (isSearchMode && searchQuery.trim()) {
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const payload: SearchInventoryTypePayload = {
                    name: searchQuery.trim(),
                    description: searchQuery.trim(),
                };

                const searchRes = await searchInventoryTypes(token, payload, currentPage);

                if (searchRes.status && searchRes.data?.[0]) {
                    const listData = searchRes.data[0];
                    setInventoryTypes(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                }
            } catch (err: any) {
                console.error("Silent refetch error:", err);
            }
        } else {
            // Silent refetch of current page
            await fetchInventoryTypes(currentPage, true);
        }
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="w-full space-y-4">
            {/* FILTER/HEADER SECTION */}
            <div className="w-full">
                <InventoryTypeHeader
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    onSearch={handleSearch}
                    onReset={handleReset}
                    onAddClick={handleAddClick}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                    isLoading={loading}
                />
            </div>

            {/* DATA TABLE SECTION */}
            <div className="w-full">
                <InventoryTypeDataTable
                    data={inventoryTypes}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    loading={loading || loadingPermissions}
                    onPageChange={handlePageChange}
                    onEdit={handleEditClick}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                />
            </div>

            {/* ADD/EDIT DIALOG */}
            <AddInventoryTypeDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                mode={dialogMode}
                editData={editingItem}
                onSuccess={handleDialogSuccess}
            />
        </div>
    );
}