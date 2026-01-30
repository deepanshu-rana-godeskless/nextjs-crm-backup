"use client";

import * as React from "react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { RolesHeader } from "../helpers/roles/roles-header";
import { RolesSearchHeader } from "../helpers/roles/roles-search-header";
import { RolesDataTable } from "../helpers/roles/roles-data-table";
import { AddRoleDialog } from "../helpers/roles/add-role-dialog";
import { DeleteRoleDialog } from "../helpers/roles/delete-role-dialog";
import { getRolesList, searchRoles } from "../../services";
import type { Role } from "../../types/roles";

interface RolesViewState {
    roles: Role[];
    loading: boolean;
    currentPage: number;
    totalPages: number;
    totalCount: number;
}

interface SearchState {
    searchQuery: string; // Current search input value
    isSearchActive: boolean; // Whether search results are shown
}

interface DialogState {
    addRole: {
        open: boolean;
        role?: Role;
    };
    deleteRole: {
        open: boolean;
        role?: Role;
    };
}

export default function RolesView() {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const searchParams = useSearchParams();
    const pageFromURL = parseInt(searchParams.get("page") || "1", 10);

    // Main state
    const [state, setState] = React.useState<RolesViewState>({
        roles: [],
        loading: true,
        currentPage: pageFromURL,
        totalPages: 1,
        totalCount: 0,
    });

    // Search state
    const [searchState, setSearchState] = React.useState<SearchState>({
        searchQuery: "",
        isSearchActive: false,
    });

    // Dialog state
    const [dialogs, setDialogs] = React.useState<DialogState>({
        addRole: { open: false },
        deleteRole: { open: false },
    });

    // Fetch roles list
    const fetchRolesList = React.useCallback(
        async (page: number = 1, showLoadingState: boolean = true) => {
            if (!token) return;

            try {
                setState((prev) => ({
                    ...prev,
                    loading: showLoadingState && page === 1 ? true : prev.loading,
                    currentPage: page,
                }));

                const response = await getRolesList(token, page);

                if (!response.status || !response.data || !response.data[0]) {
                    toast.error("Failed to fetch roles");
                    setState((prev) => ({
                        ...prev,
                        loading: false,
                        roles: [],
                        totalPages: 1,
                        totalCount: 0,
                    }));
                    return;
                }

                const paginationData = response.data[0];
                setState((prev) => ({
                    ...prev,
                    roles: paginationData.results || [],
                    totalPages: paginationData.total_pages || 1,
                    totalCount: paginationData.count || 0,
                    currentPage: page,
                    loading: false,
                }));
            } catch (error) {
                console.error("Error fetching roles:", error);
                toast.error("Failed to fetch roles");
                setState((prev) => ({
                    ...prev,
                    loading: false,
                }));
            }
        },
        [token]
    );

    // Search roles
    const handleSearchChange = React.useCallback(
        async (searchQuery: string) => {
            // Update search state immediately
            setSearchState({ searchQuery, isSearchActive: searchQuery.trim() !== "" });

            if (searchQuery.trim() === "") {
                // If search is empty, fetch all roles
                await fetchRolesList(1, true);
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

                const response = await searchRoles(token, searchQuery, 1);

                if (!response.status || !response.data || !response.data[0]) {
                    setState((prev) => ({
                        ...prev,
                        loading: false,
                        roles: [],
                        totalPages: 1,
                        totalCount: 0,
                    }));
                    return;
                }

                const paginationData = response.data[0];
                setState((prev) => ({
                    ...prev,
                    roles: paginationData.results || [],
                    totalPages: paginationData.total_pages || 1,
                    totalCount: paginationData.count || 0,
                    currentPage: 1,
                    loading: false,
                }));
            } catch (error) {
                console.error("Error searching roles:", error);
                toast.error("Failed to search roles");
                setState((prev) => ({
                    ...prev,
                    loading: false,
                }));
            }
        },
        [token, fetchRolesList]
    );

    // Clear search
    const handleClearSearch = React.useCallback(async () => {
        setSearchState({ searchQuery: "", isSearchActive: false });
        await fetchRolesList(1, true);
    }, [fetchRolesList]);

    // Fetch on mount and when page changes
    React.useEffect(() => {
        if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
            // If search is active, search with current query
            handleSearchChange(searchState.searchQuery);
        } else {
            // Otherwise fetch all roles
            fetchRolesList(state.currentPage);
        }
    }, [state.currentPage, token]);

    // Handle page change
    const handlePageChange = (page: number) => {
        setState((prev) => ({
            ...prev,
            currentPage: page,
        }));
    };

    // Handle add role button click
    const handleAddRole = () => {
        setDialogs((prev) => ({
            ...prev,
            addRole: {
                open: true,
                role: undefined,
            },
        }));
    };

    // Handle edit role (from table)
    const handleEditRole = (role: Role) => {
        setDialogs((prev) => ({
            ...prev,
            addRole: {
                open: true,
                role,
            },
        }));
    };

    // Handle delete role (from table)
    const handleDeleteRole = (role: Role) => {
        setDialogs((prev) => ({
            ...prev,
            deleteRole: {
                open: true,
                role,
            },
        }));
    };

    // Handle add/edit role success
    const handleAddRoleSuccess = () => {
        // Silently refresh current page without showing loading state
        if (searchState.isSearchActive && searchState.searchQuery.trim() !== "") {
            // Refresh search results
            handleSearchChange(searchState.searchQuery);
        } else {
            // Refresh all roles
            fetchRolesList(state.currentPage, false);
        }
    };

    // Handle delete role success
    const handleDeleteRoleSuccess = () => {
        // If we're on last page and it's the only item, go back to page 1
        if (state.roles.length === 1 && state.currentPage > 1) {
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
                // Refresh all roles
                fetchRolesList(state.currentPage, false);
            }
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <RolesHeader
                onAddRole={handleAddRole}
                isLoading={state.loading}
            />

            {/* Search Header */}
            <RolesSearchHeader
                searchValue={searchState.searchQuery}
                onSearchChange={handleSearchChange}
                onClear={handleClearSearch}
                isLoading={false}
            />

            {/* Data Table */}
            <RolesDataTable
                data={state.roles}
                currentPage={state.currentPage}
                totalPages={state.totalPages}
                totalCount={state.totalCount}
                loading={state.loading}
                onPageChange={handlePageChange}
                meta={{
                    onEditRole: handleEditRole,
                    onDeleteRole: handleDeleteRole,
                }}
            />

            {/* Add/Edit Role Dialog */}
            <AddRoleDialog
                open={dialogs.addRole.open}
                onOpenChange={(open) =>
                    setDialogs((prev) => ({
                        ...prev,
                        addRole: { ...prev.addRole, open },
                    }))
                }
                role={dialogs.addRole.role}
                onSuccess={handleAddRoleSuccess}
                isLoading={state.loading}
            />

            {/* Delete Role Dialog */}
            <DeleteRoleDialog
                open={dialogs.deleteRole.open}
                onOpenChange={(open) =>
                    setDialogs((prev) => ({
                        ...prev,
                        deleteRole: { ...prev.deleteRole, open },
                    }))
                }
                role={dialogs.deleteRole.role}
                onSuccess={handleDeleteRoleSuccess}
            />
        </div>
    );
}