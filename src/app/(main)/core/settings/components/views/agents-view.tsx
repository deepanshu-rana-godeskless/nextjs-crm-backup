"use client";

import * as React from "react";
import { UserCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { AgentsHeader } from "../helpers/agents/agents-header";
import { AgentsDataTable } from "../helpers/agents/agents-data-table";
import { AddAgentDialog } from "../helpers/agents/add-agent-dialog";
import { ConfirmAgentDeleteDialog } from "../helpers/agents/confirm-agent-delete-dialog";
import { BulkUploadAgentDialog } from "../helpers/agents/bulk-upload-agent-dialog";
import { BulkDeactivateDialog } from "../helpers/agents/bulk-deactivate-dialog";
import { BulkDeleteAgentDialog } from "../helpers/agents/bulk-delete-agent-dialog";
import { AgentsDetailsSheet } from "../helpers/agents/agents-details-sheet";
import { DeactivateAgentDialog } from "../helpers/agents/deactivate-agent-dialog";
import { agentColumns } from "../helpers/agents/columns";
import { getListData, getAgentsList } from "../../services/index";
import { formatDateForApi, calculateSerialNumber } from "../../lib/agents-utils";
import type {
  AgentFilterState,
  RoleData,
  GroupData,
  AgentItem,
  AgentRow,
} from "../../types/agents";

export default function AgentsView() {
  // ============================================================================
  // State Management
  // ============================================================================
  const [agents, setAgents] = React.useState<AgentRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(20); // Will be updated from API response
  const [maxAdminAllowed, setMaxAdminAllowed] = React.useState(10); // From API

  // Dialog state
  const [addAgentDialogOpen, setAddAgentDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [bulkUploadDialogOpen, setBulkUploadDialogOpen] = React.useState(false);
  const [bulkDeactivateDialogOpen, setBulkDeactivateDialogOpen] = React.useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = React.useState(false);

  // Edit mode state
  const [selectedAgentForEdit, setSelectedAgentForEdit] = React.useState<AgentRow | null>(null);
  const isEditMode = selectedAgentForEdit !== null;

  // Delete state
  const [selectedAgentForDelete, setSelectedAgentForDelete] = React.useState<AgentRow | null>(null);

  // Agent Details Sheet state
  const [agentDetailsSheetOpen, setAgentDetailsSheetOpen] = React.useState(false);
  const [selectedAgentForDetails, setSelectedAgentForDetails] = React.useState<AgentRow | null>(null);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = React.useState<number[]>([]);

  // Filter state
  const [filterState, setFilterState] = React.useState<AgentFilterState>({
    search: "",
    fromDate: undefined,
    toDate: undefined,
    role: "",
    groupName: "",
    status: "active", // Default: Active
  });

  // Reference data
  const [roles, setRoles] = React.useState<RoleData[]>([]);
  const [groups, setGroups] = React.useState<GroupData[]>([]);

  // ============================================================================
  // Initial Data Load
  // ============================================================================
  React.useEffect(() => {
    const initialize = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          toast.error("Authentication required");
          setLoading(false);
          return;
        }

        // Fetch reference data (roles, groups)
        const listData = await getListData(token);
        const listDataObj = listData.data[0];
        setRoles(listDataObj.role_data || []);
        setGroups(listDataObj.group_data || []);

        // Fetch initial agents list (no filters)
        await fetchAgents(token, {}, 1, "active");
      } catch (error) {
        console.error("Initialization error:", error);
        toast.error("Failed to load initial data");
        setLoading(false);
      }
    };

    initialize();
  }, []);

  // ============================================================================
  // Fetch Agents Function
  // ============================================================================
  const fetchAgents = React.useCallback(
    async (
      token: string,
      filters: Partial<AgentFilterState>,
      page: number,
      status: "active" | "suspended",
      showLoading: boolean = true
    ) => {
      try {
        if (showLoading) {
          setLoading(true);
        }

        // Build payload
        const payload = {
          search_text: filters.search || "",
          from_date: filters.fromDate
            ? formatDateForApi(filters.fromDate)
            : "",
          to_date: filters.toDate ? formatDateForApi(filters.toDate) : "",
          role: filters.role || "",
          group_name: filters.groupName || "",
          source: "",
        };

        // Call API
        const response = await getAgentsList(token, payload, page, status);
        const responseData = response.data[0] || {};
        
        // Calculate actual page size from results (API determines page size)
        const results = responseData.results || [];
        const actualPageSize = results.length > 0 ? results.length : 20;
        
        // Update pageSize state if we're on page 1 (first load gives us accurate page size)
        // For subsequent pages, we keep the pageSize from page 1
        if (page === 1 && results.length > 0) {
          setPageSize(actualPageSize);
        }

        // Capture max_admin_user_allowed from API response
        if (typeof responseData.max_admin_user_allowed === 'number') {
          setMaxAdminAllowed(responseData.max_admin_user_allowed);
        }

        // Transform data to include serial numbers
        // Use the current pageSize for calculation, not actualPageSize
        const currentPageSize = page === 1 ? actualPageSize : pageSize;
        const transformedData: AgentRow[] = results.map(
          (agent: AgentItem, index: number) => ({
            ...agent,
            srNo: calculateSerialNumber(index, page, currentPageSize),
          })
        );

        setAgents(transformedData);
        setCurrentPage(page);
        
        // CRITICAL: Preserve pagination state when API returns empty/malformed response
        // This fixes the issue where navigating to the last page shows "Page 1 of 1"
        // Only update totalPages/totalCount if the API actually returned valid values
        const apiTotalPages = responseData.total_pages;
        const apiTotalCount = responseData.count;
        
        if (typeof apiTotalPages === 'number' && apiTotalPages > 0) {
          setTotalPages(apiTotalPages);
        }
        if (typeof apiTotalCount === 'number' && apiTotalCount >= 0) {
          setTotalCount(apiTotalCount);
        }
      } catch (error) {
        console.error("Failed to fetch agents:", error);
        toast.error("Failed to load agents");
        setAgents([]);
        setCurrentPage(1);
        setTotalPages(1);
        setTotalCount(0);
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [pageSize]
  );

  // ============================================================================
  // Filter Handlers
  // ============================================================================
  const handleFilterChange = async (filters: Partial<AgentFilterState>) => {
    const updatedFilters = { ...filterState, ...filters };
    setFilterState(updatedFilters);

    // If status changed, trigger immediate API call
    if (filters.status !== undefined && filters.status !== filterState.status) {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          toast.error("Authentication required");
          return;
        }
        // Immediately fetch agents with new status
        await fetchAgents(token, updatedFilters, 1, filters.status, true);
      } catch (error) {
        console.error("Status change error:", error);
        toast.error("Failed to load agents");
      }
    }
  };

  const handleApplyFilters = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      // Reset to page 1 when applying filters
      await fetchAgents(token, filterState, 1, filterState.status);
    } catch (error) {
      console.error("Apply filters error:", error);
      toast.error("Failed to apply filters");
    }
  };

  const handleClearFilters = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      // Reset filters to default
      const defaultFilters: AgentFilterState = {
        search: "",
        fromDate: undefined,
        toDate: undefined,
        role: "",
        groupName: "",
        status: "active",
      };
      setFilterState(defaultFilters);

      // Fetch with empty filters
      await fetchAgents(token, {}, 1, "active");
    } catch (error) {
      console.error("Clear filters error:", error);
      toast.error("Failed to clear filters");
    }
  };

  // ============================================================================
  // Pagination Handler
  // ============================================================================
  const handlePageChange = async (page: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authentication required");
        return;
      }

      await fetchAgents(token, filterState, page, filterState.status);
    } catch (error) {
      console.error("Page change error:", error);
      toast.error("Failed to change page");
    }
  };

  // ============================================================================
  // Agent Actions (Edit/Delete)
  // ============================================================================
  const handleEditAgent = (agent: AgentRow) => {
    setSelectedAgentForEdit(agent);
    setAddAgentDialogOpen(true);
  };

  const handleDeleteAgent = (agentId: number) => {
    // Find the agent from the current list
    const agentToDelete = agents.find(a => a.id === agentId);
    if (agentToDelete) {
      setSelectedAgentForDelete(agentToDelete);
      setDeleteDialogOpen(true);
    }
  };

  // ============================================================================
  // Upload Bulk Handler
  // ============================================================================
  const handleUploadBulk = () => {
    setBulkUploadDialogOpen(true);
  };

  // ============================================================================
  // Bulk Operations Handlers
  // ============================================================================
  const handleBulkDeactivate = () => {
    setBulkDeactivateDialogOpen(true);
  };

  const handleBulkDelete = () => {
    setBulkDeleteDialogOpen(true);
  };

  const handleBulkOperationSuccess = async () => {
    // Reset selection
    setSelectedIds([]);
    
    // Silent refresh
    const token = localStorage.getItem("token");
    if (token) {
      await fetchAgents(token, filterState, currentPage, filterState.status, false);
    }
  };

  // ============================================================================
  // Add New Agent Handler
  // ============================================================================
  const handleAddNewAgent = () => {
    setSelectedAgentForEdit(null); // Reset edit mode
    setAddAgentDialogOpen(true);
  };

  // Handle dialog close - reset edit mode
  const handleAddAgentDialogClose = (open: boolean) => {
    setAddAgentDialogOpen(open);
    if (!open) {
      setSelectedAgentForEdit(null);
    }
  };

  // Handle delete dialog close
  const handleDeleteDialogClose = (open: boolean) => {
    setDeleteDialogOpen(open);
    if (!open) {
      setSelectedAgentForDelete(null);
    }
  };

  // ============================================================================
  // Refresh After Agent Creation/Update/Delete/Bulk Upload (Silent Refresh)
  // ============================================================================
  const handleAgentCreated = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      // Silent refresh - don't show loading state
      await fetchAgents(token, filterState, 1, filterState.status, false);
    }
  };

  // ============================================================================
  // Agent Details Sheet Handlers
  // ============================================================================
  const handleSelectAgent = (agent: AgentRow) => {
    setSelectedAgentForDetails(agent);
    setAgentDetailsSheetOpen(true);
  };

  const handleDeactivateClick = () => {
    setDeactivateDialogOpen(true);
  };

  const handleDeactivateSuccess = async () => {
    // Close all dialogs
    setDeactivateDialogOpen(false);
    setAgentDetailsSheetOpen(false);

    // Refresh agents list (silent refresh)
    const token = localStorage.getItem("token");
    if (token) {
      await fetchAgents(token, filterState, currentPage, filterState.status, false);
    }
  };

  const handleActivateSuccess = async () => {
    // Close all dialogs
    setAgentDetailsSheetOpen(false);

    // Refresh agents list (silent refresh)
    const token = localStorage.getItem("token");
    if (token) {
      await fetchAgents(token, filterState, currentPage, filterState.status, false);
    }
  };

  // ============================================================================
  // Render
  // ============================================================================
  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <UserCheck className="w-5 h-5 text-primary" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Agents</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">Manage agent accounts and assignments</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-1 sm:px-3 py-1 sm:py-2 space-y-4">
        <div className="overflow-hidden">
          <AgentsHeader
            filterState={filterState}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
            roles={roles}
            groups={groups}
            loading={loading}
            onUploadBulk={handleUploadBulk}
            onAddNewAgent={handleAddNewAgent}
            selectedCount={selectedIds.length}
            onBulkDeactivate={handleBulkDeactivate}
            onBulkDelete={handleBulkDelete}
          />
        </div>

        <div className="overflow-hidden">
          <AgentsDataTable
            columns={agentColumns}
            data={agents}
            loading={loading}
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onSelectedIdsChange={setSelectedIds}
            onRowClick={handleSelectAgent}
            meta={{
              onEditAgent: handleEditAgent,
              onDeleteAgent: handleDeleteAgent,
            }}
          />
        </div>
      </div>

      {/* Add/Edit Agent Dialog */}
      <AddAgentDialog
        open={addAgentDialogOpen}
        onOpenChange={handleAddAgentDialogClose}
        maxAdminAllowed={maxAdminAllowed}
        onCreateSuccess={handleAgentCreated}
        editAgent={selectedAgentForEdit}
        isEditMode={isEditMode}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmAgentDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={handleDeleteDialogClose}
        agent={selectedAgentForDelete}
        onDeleteSuccess={handleAgentCreated}
      />

      {/* Bulk Upload Dialog */}
      <BulkUploadAgentDialog
        open={bulkUploadDialogOpen}
        onOpenChange={setBulkUploadDialogOpen}
        onUploadSuccess={handleAgentCreated}
      />

      {/* Bulk Deactivate Dialog */}
      <BulkDeactivateDialog
        open={bulkDeactivateDialogOpen}
        onOpenChange={setBulkDeactivateDialogOpen}
        selectedIds={selectedIds}
        onDeactivateSuccess={handleBulkOperationSuccess}
      />

      {/* Bulk Delete Dialog */}
      <BulkDeleteAgentDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        selectedIds={selectedIds}
        onDeleteSuccess={handleBulkOperationSuccess}
      />

      {/* Agent Details Sheet */}
      <AgentsDetailsSheet
        open={agentDetailsSheetOpen}
        onOpenChange={setAgentDetailsSheetOpen}
        agentId={selectedAgentForDetails?.id ?? null}
        onDeactivateClick={handleDeactivateClick}
        onActivateSuccess={handleActivateSuccess}
      />

      {/* Deactivate Agent Dialog */}
      <DeactivateAgentDialog
        open={deactivateDialogOpen}
        onOpenChange={setDeactivateDialogOpen}
        agentId={selectedAgentForDetails?.id ?? null}
        agentName={selectedAgentForDetails?.full_name ?? ""}
        userSource={selectedAgentForDetails?.source ?? ""}
        onDeactivateSuccess={handleDeactivateSuccess}
      />
    </div>
  );
}