"use client";

import * as React from "react";
import { UserCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { AgentsHeader } from "../helpers/agents/agents-header";
import { AgentsDataTable } from "../helpers/agents/agents-data-table";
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
      status: "active" | "suspended"
    ) => {
      try {
        setLoading(true);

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
        const responseData = response.data[0];
        
        // Calculate actual page size from results (API determines page size)
        const results = responseData.results || [];
        const actualPageSize = results.length > 0 ? results.length : 20;
        
        // Update pageSize state if we're on page 1 (first load gives us accurate page size)
        // For subsequent pages, we keep the pageSize from page 1
        if (page === 1 && results.length > 0) {
          setPageSize(actualPageSize);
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
        setTotalPages(responseData.total_pages || 1);
        setTotalCount(responseData.count || 0);
      } catch (error) {
        console.error("Failed to fetch agents:", error);
        toast.error("Failed to load agents");
        setAgents([]);
        setCurrentPage(1);
        setTotalPages(1);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [pageSize]
  );

  // ============================================================================
  // Filter Handlers
  // ============================================================================
  const handleFilterChange = (filters: Partial<AgentFilterState>) => {
    setFilterState((prev: AgentFilterState) => ({ ...prev, ...filters }));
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
  // Agent Actions (Edit/Delete) - Placeholders
  // ============================================================================
  const handleEditAgent = (agent: AgentRow) => {
    console.log("Edit agent:", agent);
    toast.info("Edit functionality coming soon");
    // TODO: Implement edit dialog
  };

  const handleDeleteAgent = (agentId: number) => {
    console.log("Delete agent:", agentId);
    toast.error("Delete functionality coming soon");
    // TODO: Implement delete confirmation dialog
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
            meta={{
              onEditAgent: handleEditAgent,
              onDeleteAgent: handleDeleteAgent,
            }}
          />
        </div>
      </div>
    </div>
  );   // ← now correctly closed
}