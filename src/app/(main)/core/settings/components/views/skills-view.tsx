"use client";

import * as React from "react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { SkillsHeader } from "../helpers/skills/skills-header";
import { SkillsSearchHeader } from "../helpers/skills/skills-search-header";
import { SkillsDataTable } from "../helpers/skills/skills-data-table";
import { AddSkillDialog } from "../helpers/skills/add-skill-dialog";
import { DeleteSkillDialog } from "../helpers/skills/delete-skill-dialog";
import { ToggleSkillStatusDialog } from "../helpers/skills/toggle-skill-status-dialog";
import {
  getSkillsUserAccessPermissions,
  getSkillsList,
  searchSkills,
  toggleSkillStatus,
  syncSkills as syncSkillsAPI
} from "../../services";
import type { Skill, UserAccessPermissions } from "../../types/skills";

interface SkillsViewState {
  skills: Skill[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  userPermissions?: UserAccessPermissions;
}

interface SearchState {
  searchQuery: string; // Current search input value
  isSearchActive: boolean; // Whether search results are shown
}

interface DialogState {
  addSkill: {
    open: boolean;
    skill?: Skill;
  };
  deleteSkill: {
    open: boolean;
    skill?: Skill;
  };
  toggleStatus: {
    open: boolean;
    skill?: Skill;
    newStatus: boolean;
  };
}

export default function SkillsView() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const searchParams = useSearchParams();
  const pageFromURL = parseInt(searchParams.get("page") || "1", 10);

  // Main state
  const [state, setState] = React.useState<SkillsViewState>({
    skills: [],
    loading: true,
    currentPage: pageFromURL,
    totalPages: 1,
    totalCount: 0,
    userPermissions: undefined,
  });

  // Search state
  const [searchState, setSearchState] = React.useState<SearchState>({
    searchQuery: "",
    isSearchActive: false,
  });

  // Dialog state
  const [dialogs, setDialogs] = React.useState<DialogState>({
    addSkill: { open: false },
    deleteSkill: { open: false },
    toggleStatus: { open: false, newStatus: false },
  });

  // Sync state
  const [isSyncing, setIsSyncing] = React.useState(false);

  // Fetch user access permissions
  const fetchUserPermissions = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await getSkillsUserAccessPermissions(token);

      if (response.status && response.data && response.data[0]) {
        setState((prev) => ({
          ...prev,
          userPermissions: response.data[0],
        }));
      }
    } catch (error) {
      console.error("Error fetching user permissions:", error);
    }
  }, [token]);

  // Fetch skills list
  const fetchSkillsList = React.useCallback(
    async (page: number = 1, showLoadingState: boolean = true) => {
      if (!token) return;

      try {
        setState((prev) => ({
          ...prev,
          loading: showLoadingState && page === 1 ? true : prev.loading,
          currentPage: page,
        }));

        const response = await getSkillsList(token, page);

        if (!response.status || !response.data || !response.data[0]) {
          toast.error("Failed to fetch skills");
          setState((prev) => ({
            ...prev,
            loading: false,
            skills: [],
            totalPages: 1,
            totalCount: 0,
          }));
          return;
        }

        const paginationData = response.data[0];
        setState((prev) => ({
          ...prev,
          skills: paginationData.results || [],
          totalPages: paginationData.total_pages || 1,
          totalCount: paginationData.count || 0,
          currentPage: page,
          loading: false,
        }));
      } catch (error) {
        console.error("Error fetching skills:", error);
        toast.error("Failed to fetch skills");
        setState((prev) => ({
          ...prev,
          loading: false,
        }));
      }
    },
    [token]
  );

  // Search skills
  const handleSearchChange = React.useCallback(
    async (searchQuery: string) => {
      // Update search state immediately
      setSearchState({ searchQuery, isSearchActive: searchQuery.trim() !== "" });

      if (searchQuery.trim() === "") {
        // If search is empty, fetch all skills
        await fetchSkillsList(1, true);
        return;
      }

      // Search with query
      if (!token) return;

      try {
        setState((prev) => ({
          ...prev,
          loading: true,
          currentPage: 1,
        }));

        const response = await searchSkills(token, searchQuery, 1);

        if (!response.status || !response.data || !response.data[0]) {
          setState((prev) => ({
            ...prev,
            loading: false,
            skills: [],
            totalPages: 1,
            totalCount: 0,
          }));
          return;
        }

        const paginationData = response.data[0];
        setState((prev) => ({
          ...prev,
          skills: paginationData.results || [],
          totalPages: paginationData.total_pages || 1,
          totalCount: paginationData.count || 0,
          currentPage: 1,
          loading: false,
        }));
      } catch (error) {
        console.error("Error searching skills:", error);
        toast.error("Failed to search skills");
        setState((prev) => ({
          ...prev,
          loading: false,
        }));
      }
    },
    [token, fetchSkillsList]
  );

  // Clear search
  const handleClearSearch = React.useCallback(async () => {
    setSearchState({ searchQuery: "", isSearchActive: false });
    await fetchSkillsList(1, true);
  }, [fetchSkillsList]);

  // Handle page change
  const handlePageChange = (page: number) => {
    setState((prev) => ({
      ...prev,
      currentPage: page,
    }));
  };

  // Handle add skill button click
  const handleAddSkill = () => {
    setDialogs((prev) => ({
      ...prev,
      addSkill: {
        open: true,
        skill: undefined,
      },
    }));
  };

  // Handle edit skill (from table)
  const handleEditSkill = (skill: Skill) => {
    setDialogs((prev) => ({
      ...prev,
      addSkill: {
        open: true,
        skill,
      },
    }));
  };

  // Handle delete skill (from table)
  const handleDeleteSkill = (skill: Skill) => {
    setDialogs((prev) => ({
      ...prev,
      deleteSkill: {
        open: true,
        skill,
      },
    }));
  };

  // Handle toggle skill status (from switch in table)
  const handleToggleStatus = async (skill: Skill, newStatus: boolean) => {
    setDialogs((prev) => ({
      ...prev,
      toggleStatus: {
        open: true,
        skill,
        newStatus,
      },
    }));
  };

  // Handle sync skills
  const handleSyncSkills = async () => {
    if (!token) {
      toast.error("No access token found");
      return;
    }

    try {
      setIsSyncing(true);

      const toastId = toast.loading("Syncing skills...");
      const syncResponse = await syncSkillsAPI(token);

      if (!syncResponse.status) {
        toast.dismiss(toastId);
        const errorMsg = syncResponse.error?.msg || "Failed to sync skills";
        toast.error(errorMsg);
        return;
      }

      // If sync successful, refresh skills list
      await fetchSkillsList(1, false);
      toast.dismiss(toastId);
      toast.success("Skills synced successfully");
    } catch (error) {
      console.error("Error syncing skills:", error);
      toast.error("Failed to sync skills");
    } finally {
      setIsSyncing(false);
    }
  };

  // Handle add/edit skill success
  const handleAddSkillSuccess = () => {
    // Silently refresh current page without showing loading state
    if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
      // Refresh search results
      handleSearchChange(searchState.searchQuery);
    } else {
      // Refresh all skills
      fetchSkillsList(state.currentPage, false);
    }
  };

  // Handle delete skill success
  const handleDeleteSkillSuccess = () => {
    // If we're on last page and it's the only item, go back to page 1
    if (state.skills.length === 1 && state.currentPage > 1) {
      setState((prev) => ({
        ...prev,
        currentPage: 1,
      }));
    } else {
      // Silently refresh current page without showing loading state
      if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
        // Refresh search results
        handleSearchChange(searchState.searchQuery);
      } else {
        // Refresh all skills
        fetchSkillsList(state.currentPage, false);
      }
    }
  };

  // Handle toggle status success
  const handleToggleStatusSuccess = () => {
    // Silently refresh current page without showing loading state
    if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
      // Refresh search results
      handleSearchChange(searchState.searchQuery);
    } else {
      // Refresh all skills
      fetchSkillsList(state.currentPage, false);
    }
  };

  // Fetch on mount and when page changes
  React.useEffect(() => {
    if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
      // If search is active, search with current query
      handleSearchChange(searchState.searchQuery);
    } else {
      // Otherwise fetch all skills
      fetchSkillsList(state.currentPage);
    }
  }, [state.currentPage, token]);

  // Fetch user permissions on mount
  React.useEffect(() => {
    fetchUserPermissions();
  }, [fetchUserPermissions]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <SkillsHeader
        onAddSkill={handleAddSkill}
        onSyncSkills={handleSyncSkills}
        isLoading={state.loading}
        isSyncing={isSyncing}
        userAccessPermissions={state.userPermissions}
      />

      {/* Search Header */}
      <SkillsSearchHeader
        searchValue={searchState.searchQuery}
        onSearchChange={handleSearchChange}
        onClear={handleClearSearch}
        isLoading={false}
      />

      {/* Data Table */}
      <SkillsDataTable
        data={state.skills}
        currentPage={state.currentPage}
        totalPages={state.totalPages}
        totalCount={state.totalCount}
        loading={state.loading}
        onPageChange={handlePageChange}
        meta={{
          onEditSkill: handleEditSkill,
          onDeleteSkill: handleDeleteSkill,
          onToggleStatus: handleToggleStatus,
        }}
      />

      {/* Add/Edit Skill Dialog */}
      <AddSkillDialog
        open={dialogs.addSkill.open}
        onOpenChange={(open) =>
          setDialogs((prev) => ({
            ...prev,
            addSkill: { ...prev.addSkill, open },
          }))
        }
        skill={dialogs.addSkill.skill}
        onSuccess={handleAddSkillSuccess}
        isLoading={state.loading}
      />

      {/* Delete Skill Dialog */}
      <DeleteSkillDialog
        open={dialogs.deleteSkill.open}
        onOpenChange={(open) =>
          setDialogs((prev) => ({
            ...prev,
            deleteSkill: { ...prev.deleteSkill, open },
          }))
        }
        skill={dialogs.deleteSkill.skill}
        onSuccess={handleDeleteSkillSuccess}
      />

      {/* Toggle Status Dialog */}
      <ToggleSkillStatusDialog
        open={dialogs.toggleStatus.open}
        onOpenChange={(open) =>
          setDialogs((prev) => ({
            ...prev,
            toggleStatus: { ...prev.toggleStatus, open },
          }))
        }
        skill={dialogs.toggleStatus.skill}
        newStatus={dialogs.toggleStatus.newStatus}
        onSuccess={handleToggleStatusSuccess}
      />
    </div>
  );
}