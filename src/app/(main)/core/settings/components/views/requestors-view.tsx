"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { RequestorHeader } from "../helpers/requestor/requestor-header";
import { RequestorDataTable } from "../helpers/requestor/requestor-data-table";
import { DeleteRequestorDialog } from "../helpers/requestor/delete-requestor-dialog";
import { BulkDeleteDialog } from "../helpers/requestor/bulk-delete-dialog";
import { AddRequestorDialog } from "../helpers/requestor/add-requestor-dialog";
import { BulkUploadDialog } from "../helpers/requestor/bulk-upload-dialog";
import { RequestorDetailsSheet } from "../helpers/requestor/requestor-details-sheet";
import { getUserAccessPermissions, getRequestorsList, deleteRequestor, syncRequestors, } from "../../services/index";
import { formatDateForApi, getTimezone, } from "../../lib/requestor-utils";
import type { RequestorItem, RequestorFilterState, UserAccessPermissionsResponse, OpenVisitItem, } from "../../types/requestor";
import { hasOpenVisits, isSuccessfulDeletion } from "../../types/requestor";
import { INSTANCE_NAME } from "@/lib/api-utils";

export default function RequestorsView() {
  // Data states
  const [requestors, setRequestors] = React.useState<RequestorItem[]>([]);
  const [userAccessPermissions, setUserAccessPermissions] =
    React.useState<UserAccessPermissionsResponse | null>(null);

  // Loading & Error states
  const [loading, setLoading] = React.useState(true);
  const [loadingRequestors, setLoadingRequestors] = React.useState(false);
  const [isSyncing, setIsSyncing] = React.useState(false);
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
  const [selectedCount, setSelectedCount] = React.useState(0);

  // Delete dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [requestorToDelete, setRequestorToDelete] = React.useState<RequestorItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [openVisits, setOpenVisits] = React.useState<OpenVisitItem[]>([]);

  // Edit dialog states
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [editingRequestor, setEditingRequestor] = React.useState<RequestorItem | null>(null);

  // Details sheet states
  const [detailsSheetOpen, setDetailsSheetOpen] = React.useState(false);
  const [selectedRequestor, setSelectedRequestor] = React.useState<RequestorItem | null>(null);

  // Bulk upload dialog states
  const [bulkUploadDialogOpen, setBulkUploadDialogOpen] = React.useState(false);

  // Bulk delete dialog states
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = React.useState(false);
  const [bulkDeleteSelectedIds, setBulkDeleteSelectedIds] = React.useState<number[]>([]);

  // ========================================================================
  // HELPER: Get timezone from cookies
  // ========================================================================

  const getTimezoneFromCookies = React.useCallback(() => {
    if (typeof window === "undefined") return getTimezone();

    const cookies = document.cookie.split(";");
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === "timezone_code") {
        return decodeURIComponent(value);
      }
    }

    return getTimezone();
  }, []);

  // ========================================================================
  // HELPER: Fetch and set requestors list
  // ========================================================================

  const fetchRequestorsList = React.useCallback(async (
    payload: Parameters<typeof getRequestorsList>[1],
    page: number = 1
  ) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const resp = await getRequestorsList(token, payload, page);

      if (!resp.status || !resp.data?.[0]) {
        throw new Error("Failed to fetch requestors");
      }

      const paginationData = resp.data[0];
      // Normalize requestor IDs: API returns user.id as the primary ID
      // Ensure top-level id matches user.id for consistency
      const normalizedResults = (paginationData.results || []).map((r: RequestorItem) => ({
        ...r,
        id: r.id || r.user?.id, // Use existing id, fallback to user.id
      }));
      setRequestors(normalizedResults);
      setTotalPages(paginationData.total_pages || 1);
      setTotalCount(paginationData.count || 0);
      setCurrentPage(page);
      setError(null);

      return { ...paginationData, results: normalizedResults };
    } catch (err: any) {
      const errorMsg = err.message || "Failed to fetch requestors";
      setError(errorMsg);
      setRequestors([]);
      throw err;
    }
  }, []);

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
        const timezone = getTimezoneFromCookies();
        await fetchRequestorsList(
          {
            search_text: "",
            from_date: "",
            to_date: "",
            source: "",
            timezone,
          },
          1
        );
      } catch (err: any) {
        setError(err.message || "Failed to load initial data");
        console.error("Error loading initial data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [fetchRequestorsList]);

  // ========================================================================
  // EVENT HANDLERS
  // ========================================================================

  /**
   * Handle Apply Filters
   * Build payload from filterState and fetch requestors
   */
  const handleApplyFilters = React.useCallback(async () => {
    setLoadingRequestors(true);
    try {
      const timezone = getTimezoneFromCookies();
      const payload = {
        search_text: filterState.search || "",
        from_date: formatDateForApi(filterState.fromDate) || "",
        to_date: formatDateForApi(filterState.toDate) || "",
        source: "",
        timezone,
      };

      await fetchRequestorsList(payload, 1);
    } finally {
      setLoadingRequestors(false);
    }
  }, [filterState, fetchRequestorsList, getTimezoneFromCookies]);

  /**
   * Handle Clear Filters
   * Reset filter state and fetch all requestors
   */
  const handleClearFilters = React.useCallback(async () => {
    setFilterState({
      search: "",
      fromDate: undefined,
      toDate: undefined,
    });

    setLoadingRequestors(true);
    try {
      const timezone = getTimezoneFromCookies();
      await fetchRequestorsList(
        {
          search_text: "",
          from_date: "",
          to_date: "",
          source: "",
          timezone,
        },
        1
      );
    } finally {
      setLoadingRequestors(false);
    }
  }, [fetchRequestorsList, getTimezoneFromCookies]);

  /**
   * Handle Page Change
   * Fetch requestors for a specific page with current filters
   */
  const handlePageChange = React.useCallback(async (pageNumber: number) => {
    setLoadingRequestors(true);
    try {
      const timezone = getTimezoneFromCookies();
      const payload = {
        search_text: filterState.search || "",
        from_date: formatDateForApi(filterState.fromDate) || "",
        to_date: formatDateForApi(filterState.toDate) || "",
        source: "",
        timezone,
      };

      await fetchRequestorsList(payload, pageNumber);
    } finally {
      setLoadingRequestors(false);
    }
  }, [filterState, fetchRequestorsList, getTimezoneFromCookies]);

  /**
   * Handle Delete Selected Requestors
   * Get selected rows and open bulk delete dialog
   */
  const handleDeleteSelected = React.useCallback(async () => {
    if (!table) {
      toast.error("Table not ready");
      return;
    }

    const selectedRows = table.getSelectedRowModel().rows;
    if (selectedRows.length === 0) {
      toast.error("No requestors selected");
      return;
    }

    // Extract user IDs from selected rows
    const ids = selectedRows.map((row: any) => row.original.user?.id || row.original.id);
    setBulkDeleteSelectedIds(ids);
    setBulkDeleteDialogOpen(true);
  }, [table]);

  /**
   * Handle Upload Bulk Requestors
   * Open bulk upload dialog
   */
  const handleUploadBulk = React.useCallback(() => {
    setBulkUploadDialogOpen(true);
  }, []);

  /**
   * Handle Add New Requestor
   * Open modal or navigate to create form
   */
  const handleAddNew = React.useCallback(() => {
    // TODO: Implement create form modal
    toast.info("Create new requestor functionality coming soon");
  }, []);

  /**
   * Handle Sync Requestors
   * Call sync API and refresh list silently
   */
  const handleSync = React.useCallback(async () => {
    const toastId = toast.loading("Syncing requestors...");
    setIsSyncing(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const tenantName = INSTANCE_NAME || "default_tenant";
      // Call sync API
      const response = await syncRequestors(token, tenantName);

      if (!response.status) {
        throw new Error("Failed to sync requestors");
      }
      toast.dismiss(toastId);
      toast.success(response.data[0]?.msg || "Requestors synced successfully");

      // Silently refresh the list with current filters
      const timezone = getTimezoneFromCookies();
      const payload = {
        search_text: filterState.search || "",
        from_date: formatDateForApi(filterState.fromDate) || "",
        to_date: formatDateForApi(filterState.toDate) || "",
        source: "",
        timezone,
      };

      // Silently fetch without showing loading state
      try {
        await fetchRequestorsList(payload, currentPage);
      } catch {
        // Silently fail - don't show error for background refresh
      }
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "Failed to sync requestors");
    } finally {
      setIsSyncing(false);
    }
  }, [filterState, currentPage, fetchRequestorsList, getTimezoneFromCookies]);

  /**
   * Handle Row Click
   * Open details sheet with requestor information
   */
  const handleRowClick = React.useCallback((requestor: RequestorItem) => {
    setSelectedRequestor(requestor);
    setDetailsSheetOpen(true);
  }, []);

  /**
   * Handle Edit Requestor
   * Open edit dialog with requestor data
   */
  const handleEditRequestor = React.useCallback((requestor: RequestorItem) => {
    setEditingRequestor(requestor);
    setEditDialogOpen(true);
  }, []);

  /**
   * Handle Delete Single Requestor
   * Opens the delete confirmation dialog
   */
  const handleDeleteRequestor = React.useCallback((requestorId: number) => {
    // Find the requestor from the list (check both user.id and top-level id)
    const requestor = requestors.find((r) => r.user?.id === requestorId || r.id === requestorId);
    if (!requestor) {
      toast.error("Requestor not found");
      return;
    }

    // Reset state and open dialog
    setRequestorToDelete(requestor);
    setOpenVisits([]);
    setDeleteDialogOpen(true);
  }, [requestors]);

  /**
   * Handle Confirm Delete
   * Called when user confirms deletion in the dialog
   */
  const handleConfirmDelete = React.useCallback(async () => {
    if (!requestorToDelete) return;

    const toastId = toast.loading("Deleting requestor...");
    setIsDeleting(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      // Use user.id for the API call
      const deleteId = requestorToDelete.user?.id || requestorToDelete.id;
      const response = await deleteRequestor(token, deleteId);

      if (!response.status) {
        throw new Error("Failed to delete requestor");
      }

      // Check if response contains open visits
      if (hasOpenVisits(response.data)) {
        toast.dismiss(toastId);
        setOpenVisits(response.data);
        toast.warning(`Cannot delete: ${response.data.length} open visit(s) found`);
        return;
      }

      // Check if deletion was successful
      if (isSuccessfulDeletion(response.data)) {
        toast.dismiss(toastId);
        toast.success(response.data[0].msg || "Requestor deleted successfully");

        // Close dialog
        setDeleteDialogOpen(false);
        setRequestorToDelete(null);
        setOpenVisits([]);

        // Silently refresh the list with current filters and page
        const timezone = getTimezoneFromCookies();
        const payload = {
          search_text: filterState.search || "",
          from_date: formatDateForApi(filterState.fromDate) || "",
          to_date: formatDateForApi(filterState.toDate) || "",
          source: "",
          timezone,
        };
        await fetchRequestorsList(payload, currentPage);
      }
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "Failed to delete requestor");
    } finally {
      setIsDeleting(false);
    }
  }, [requestorToDelete, filterState, currentPage, fetchRequestorsList, getTimezoneFromCookies]);

  // ========================================================================
  // DERIVED VALUES
  // ========================================================================

  const isLoading = loading || loadingRequestors;

  // ========================================================================
  // RENDER
  // ========================================================================

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Requestors</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Manage requestor accounts and permissions
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-4 sm:px-6 py-4 space-y-4">
        {/* Error Alert */}
        {error && (
          <div className="bg-destructive/10 text-destructive px-3 sm:px-4 py-2.5 sm:py-3 rounded-md text-xs sm:text-sm break-words">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4">
            <div className="h-10 sm:h-12 bg-muted rounded-md animate-pulse" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 sm:h-12 bg-muted rounded-md animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Filter Header */}
            <div className="overflow-hidden">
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
                isSyncing={isSyncing}
                selectedCount={selectedCount}
                onCreateSuccess={async () => {
                  const timezone = getTimezoneFromCookies();
                  const payload = {
                    search_text: filterState.search || "",
                    from_date: formatDateForApi(filterState.fromDate) || "",
                    to_date: formatDateForApi(filterState.toDate) || "",
                    source: "",
                    timezone,
                  };
                  await fetchRequestorsList(payload, 1);
                }}
              />
            </div>

            {/* Data Table */}
            <div className="overflow-hidden">
              <RequestorDataTable
                data={requestors}
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                loading={loadingRequestors}
                onPageChange={handlePageChange}
                onTableInstance={setTable}
                onRowClick={handleRowClick}
                onSelectionChange={setSelectedCount}
                meta={{
                  onEditRequestor: handleEditRequestor,
                  onDeleteRequestor: handleDeleteRequestor,
                }}
              />
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteRequestorDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        requestor={requestorToDelete}
        onConfirmDelete={handleConfirmDelete}
        isDeleting={isDeleting}
        openVisits={openVisits}
      />

      {/* Bulk Delete Dialog */}
      <BulkDeleteDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        selectedIds={bulkDeleteSelectedIds}
        onDeleteSuccess={async () => {
          // Clear selections
          table?.toggleAllPageRowsSelected(false);
          // Silently refresh the list with current filters
          const timezone = getTimezoneFromCookies();
          const payload = {
            search_text: filterState.search || "",
            from_date: formatDateForApi(filterState.fromDate) || "",
            to_date: formatDateForApi(filterState.toDate) || "",
            source: "",
            timezone,
          };
          await fetchRequestorsList(payload, currentPage);
        }}
      />

      {/* Add/Edit Requestor Dialog */}
      <AddRequestorDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        mode={editingRequestor ? "edit" : "add"}
        editData={editingRequestor || undefined}
        onCreateSuccess={async () => {
          const timezone = getTimezoneFromCookies();
          const payload = {
            search_text: filterState.search || "",
            from_date: formatDateForApi(filterState.fromDate) || "",
            to_date: formatDateForApi(filterState.toDate) || "",
            source: "",
            timezone,
          };
          await fetchRequestorsList(payload, currentPage);
        }}
      />

      {/* Bulk Upload Dialog */}
      <BulkUploadDialog
        open={bulkUploadDialogOpen}
        onOpenChange={setBulkUploadDialogOpen}
        onUploadSuccess={async () => {
          const timezone = getTimezoneFromCookies();
          const payload = {
            search_text: filterState.search || "",
            from_date: formatDateForApi(filterState.fromDate) || "",
            to_date: formatDateForApi(filterState.toDate) || "",
            source: "",
            timezone,
          };
          await fetchRequestorsList(payload, currentPage);
        }}
      />

      {/* Requestor Details Sheet */}
      <RequestorDetailsSheet
        open={detailsSheetOpen}
        onOpenChange={setDetailsSheetOpen}
        requestor={selectedRequestor}
      />
    </div>
  );
}