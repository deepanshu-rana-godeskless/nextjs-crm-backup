"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { RequestorHeader } from "../helpers/requestor/requestor-header";
import { RequestorDataTable } from "../helpers/requestor/requestor-data-table";
import {
    getUserAccessPermissions,
    getRequestorsList,
} from "../../services/index";
import {
    formatDateForApi,
    getTimezone,
} from "../../lib/requestor-utils";
import type {
    RequestorItem,
    RequestorFilterState,
    UserAccessPermissionsResponse,
} from "../../types/requestor";

export default function RequestorsView() {
    // ========================================================================
    // STATE
    // ========================================================================

    // Data states
    const [requestors, setRequestors] = React.useState<RequestorItem[]>([]);
    const [userAccessPermissions, setUserAccessPermissions] =
        React.useState<UserAccessPermissionsResponse | null>(null);

    // Loading & Error states
    const [loading, setLoading] = React.useState(true);
    const [loadingRequestors, setLoadingRequestors] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    // Pagination states
    const [currentPage, setCurrentPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);
    const [totalCount, setTotalCount] = React.useState(0);

    // Filter states
    const [filterState, setFilterState] = React.useState<RequestorFilterState>({
        search: "",
        fromDate: undefined,
        toDate: undefined,
    });

    // Table instance
    const [table, setTable] = React.useState<any>(null);

    // ========================================================================
    // INITIAL LOAD: Get Permissions & Data
    // ========================================================================

    React.useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            setError(null);

            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    throw new Error("No access token found");
                }

                // Step 1: Get user access permissions
                const permissionsResp = await getUserAccessPermissions(token);
                if (permissionsResp.status) {
                    setUserAccessPermissions(permissionsResp);
                } else {
                    throw new Error("Failed to fetch permissions");
                }

                // Step 2: Get requestors list (page 1, no filters)
                const timezone = getTimezone();
                const listResp = await getRequestorsList(
                    token,
                    {
                        from_date: "",
                        to_date: "",
                        source: "",
                        timezone,
                    },
                    1
                );

                if (listResp.status && listResp.data?.[0]) {
                    const paginationData = listResp.data[0];
                    setRequestors(paginationData.results || []);
                    setTotalPages(paginationData.total_pages || 1);
                    setTotalCount(paginationData.count || 0);
                    setCurrentPage(1);
                } else {
                    throw new Error("Failed to fetch requestors");
                }
            } catch (err: any) {
                setError(err.message || "Failed to load initial data");
                console.error("Error loading initial data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // ========================================================================
    // EVENT HANDLERS
    // ========================================================================

    /**
     * Handle Apply Filters
     * Build payload from filterState and fetch requestors
     */
    const handleApplyFilters = async () => {
        setLoadingRequestors(true);
        setError(null);

        try {
            const token = localStorage.getItem("access_token");
            if (!token) throw new Error("No access token found");

            const timezone = getTimezone();
            const payload = {
                from_date: formatDateForApi(filterState.fromDate),
                to_date: formatDateForApi(filterState.toDate),
                source: "",
                timezone,
            };

            const resp = await getRequestorsList(token, payload, 1);

            if (resp.status && resp.data?.[0]) {
                const paginationData = resp.data[0];
                setRequestors(paginationData.results || []);
                setTotalPages(paginationData.total_pages || 1);
                setTotalCount(paginationData.count || 0);
                setCurrentPage(1);
            } else {
                throw new Error("No requestors found");
            }
        } catch (err: any) {
            setError(err.message || "Failed to apply filters");
            setRequestors([]);
            throw err;
        } finally {
            setLoadingRequestors(false);
        }
    };

    /**
     * Handle Clear Filters
     * Reset filter state and fetch all requestors
     */
    const handleClearFilters = async () => {
        setFilterState({
            search: "",
            fromDate: undefined,
            toDate: undefined,
        });

        setLoadingRequestors(true);
        setError(null);

        try {
            const token = localStorage.getItem("access_token");
            if (!token) throw new Error("No access token found");

            const timezone = getTimezone();
            const resp = await getRequestorsList(
                token,
                {
                    from_date: "",
                    to_date: "",
                    source: "",
                    timezone,
                },
                1
            );

            if (resp.status && resp.data?.[0]) {
                const paginationData = resp.data[0];
                setRequestors(paginationData.results || []);
                setTotalPages(paginationData.total_pages || 1);
                setTotalCount(paginationData.count || 0);
                setCurrentPage(1);
            } else {
                throw new Error("Failed to fetch requestors");
            }
        } catch (err: any) {
            setError(err.message || "Failed to clear filters");
            throw err;
        } finally {
            setLoadingRequestors(false);
        }
    };

    /**
     * Handle Page Change
     * Fetch requestors for a specific page with current filters
     */
    const handlePageChange = async (pageNumber: number) => {
        setLoadingRequestors(true);
        setError(null);

        try {
            const token = localStorage.getItem("access_token");
            if (!token) throw new Error("No access token found");

            const timezone = getTimezone();
            const payload = {
                from_date: formatDateForApi(filterState.fromDate),
                to_date: formatDateForApi(filterState.toDate),
                source: "",
                timezone,
            };

            const resp = await getRequestorsList(token, payload, pageNumber);

            if (resp.status && resp.data?.[0]) {
                const paginationData = resp.data[0];
                setRequestors(paginationData.results || []);
                setCurrentPage(pageNumber);
            } else {
                throw new Error("Failed to fetch page data");
            }
        } catch (err: any) {
            setError(err.message || "Failed to change page");
            throw err;
        } finally {
            setLoadingRequestors(false);
        }
    };

    /**
     * Handle Delete Selected Requestors
     * Get selected rows and delete them
     */
    const handleDeleteSelected = async () => {
        if (!table) {
            toast.error("Table not ready");
            return;
        }

        const selectedRows = table.getSelectedRowModel().rows;
        if (selectedRows.length === 0) {
            toast.error("No requestors selected");
            return;
        }

        // TODO: Implement delete API call
        toast.info("Delete functionality coming soon");
        throw new Error("Delete functionality not yet implemented");
    };

    /**
     * Handle Upload Bulk Requestors
     * Open modal or navigate to upload page
     */
    const handleUploadBulk = () => {
        // TODO: Implement upload modal
        toast.info("Upload functionality coming soon");
    };

    /**
     * Handle Add New Requestor
     * Open modal or navigate to create form
     */
    const handleAddNew = () => {
        // TODO: Implement create form modal
        toast.info("Create new requestor functionality coming soon");
    };

    /**
     * Handle Sync Requestors
     * Call sync API
     */
    const handleSync = async () => {
        // TODO: Implement sync API call
        toast.info("Sync functionality coming soon");
        throw new Error("Sync functionality not yet implemented");
    };

    /**
     * Handle Edit Requestor
     * Navigate to edit page or open modal
     */
    const handleEditRequestor = (requestor: RequestorItem) => {
        // TODO: Implement edit modal
        toast.info("Edit functionality coming soon");
    };

    /**
     * Handle Delete Single Requestor
     * Call delete API
     */
    const handleDeleteRequestor = async (requestorId: number) => {
        // TODO: Implement delete API call
        toast.info("Delete functionality coming soon");
    };

    // ========================================================================
    // DERIVED VALUES
    // ========================================================================

    const selectedCount = table?.getSelectedRowModel().rows.length || 0;
    const isLoading = loading || loadingRequestors;

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <Card className="h-full flex flex-col">
            {/* Header */}
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    <CardTitle>Requestors</CardTitle>
                </div>
                <CardDescription>
                    Manage requestor accounts and permissions
                </CardDescription>
            </CardHeader>

            {/* Content */}
            <CardContent className="flex-1 overflow-auto space-y-4">
                {/* Error Alert */}
                {error && (
                    <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md text-sm">
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="space-y-4">
                        <div className="h-12 bg-muted rounded-md animate-pulse" />
                        <div className="space-y-2">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-12 bg-muted rounded-md animate-pulse" />
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Filter Header */}
                        <RequestorHeader
                            userAccessPermissions={userAccessPermissions || undefined}
                            filterState={filterState}
                            onFilterStateChange={setFilterState}
                            onApplyFilters={handleApplyFilters}
                            onClearFilters={handleClearFilters}
                            onDeleteSelected={handleDeleteSelected}
                            onUploadBulk={handleUploadBulk}
                            onAddNew={handleAddNew}
                            onSync={handleSync}
                            isLoading={isLoading}
                            selectedCount={selectedCount}
                        />

                        {/* Data Table */}
                        <RequestorDataTable
                            data={requestors}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalCount={totalCount}
                            loading={loadingRequestors}
                            onPageChange={handlePageChange}
                            onTableInstance={setTable}
                            meta={{
                                onEditRequestor: handleEditRequestor,
                                onDeleteRequestor: handleDeleteRequestor,
                            }}
                        />
                    </>
                )}
            </CardContent>
        </Card>
    );
}