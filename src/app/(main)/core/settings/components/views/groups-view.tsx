"use client";

import * as React from "react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { GroupsHeader } from "../helpers/groups/groups-header";
import { GroupsDataTable } from "../helpers/groups/groups-data-table";
import { AddGroupDialog } from "../helpers/groups/add-group-dialog";
import { DeleteGroupDialog } from "../helpers/groups/delete-group-dialog";
import { getGroupsList } from "../../services";
import type { Group } from "../../types/groups";

interface GroupsViewState {
    groups: Group[];
    loading: boolean;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    refreshing: boolean;
}

interface DialogState {
    addGroup: {
        open: boolean;
        group?: Group;
    };
    deleteGroup: {
        open: boolean;
        group?: Group;
    };
}

export default function GroupsView() {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const searchParams = useSearchParams();
    const pageFromURL = parseInt(searchParams.get("page") || "1", 10);

    // Main state
    const [state, setState] = React.useState<GroupsViewState>({
        groups: [],
        loading: true,
        currentPage: pageFromURL,
        totalPages: 1,
        totalCount: 0,
        refreshing: false,
    });

    // Dialog state
    const [dialogs, setDialogs] = React.useState<DialogState>({
        addGroup: { open: false },
        deleteGroup: { open: false },
    });

    // Fetch groups list
    const fetchGroupsList = React.useCallback(
        async (page: number = 1) => {
            if (!token) return;

            try {
                setState((prev) => ({
                    ...prev,
                    loading: page === 1 ? true : prev.loading,
                    currentPage: page,
                }));

                const response = await getGroupsList(token, page);

                if (!response.status || !response.data || !response.data[0]) {
                    toast.error("Failed to fetch groups");
                    setState((prev) => ({
                        ...prev,
                        loading: false,
                        groups: [],
                        totalPages: 1,
                        totalCount: 0,
                    }));
                    return;
                }

                const paginationData = response.data[0];
                setState((prev) => ({
                    ...prev,
                    groups: paginationData.results || [],
                    totalPages: paginationData.total_pages || 1,
                    totalCount: paginationData.count || 0,
                    currentPage: page,
                    loading: false,
                    refreshing: false,
                }));
            } catch (error) {
                console.error("Error fetching groups:", error);
                toast.error("Failed to fetch groups");
                setState((prev) => ({
                    ...prev,
                    loading: false,
                    refreshing: false,
                }));
            }
        },
        [token]
    );

    // Fetch on mount and when page changes
    React.useEffect(() => {
        fetchGroupsList(state.currentPage);
    }, [state.currentPage, token]);

    // Handle page change
    const handlePageChange = (page: number) => {
        setState((prev) => ({
            ...prev,
            currentPage: page,
        }));
        // URL will update via component, but state change triggers fetch
    };

    // Handle add group button click
    const handleAddGroup = () => {
        setDialogs((prev) => ({
            ...prev,
            addGroup: {
                open: true,
                group: undefined,
            },
        }));
    };

    // Handle edit group (from table)
    const handleEditGroup = (group: Group) => {
        setDialogs((prev) => ({
            ...prev,
            addGroup: {
                open: true,
                group,
            },
        }));
    };

    // Handle delete group (from table)
    const handleDeleteGroup = (group: Group) => {
        setDialogs((prev) => ({
            ...prev,
            deleteGroup: {
                open: true,
                group,
            },
        }));
    };

    // Handle add/edit group success
    const handleAddGroupSuccess = () => {
        // Refresh current page
        setState((prev) => ({
            ...prev,
            refreshing: true,
        }));
        fetchGroupsList(state.currentPage);
    };

    // Handle delete group success
    const handleDeleteGroupSuccess = () => {
        // If we're on last page and it's the only item, go back to page 1
        if (state.groups.length === 1 && state.currentPage > 1) {
            setState((prev) => ({
                ...prev,
                currentPage: 1,
            }));
        } else {
            // Refresh current page
            setState((prev) => ({
                ...prev,
                refreshing: true,
            }));
            fetchGroupsList(state.currentPage);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <GroupsHeader
                onAddGroup={handleAddGroup}
                isLoading={state.loading}
            />

            {/* Data Table */}
            <GroupsDataTable
                data={state.groups}
                currentPage={state.currentPage}
                totalPages={state.totalPages}
                totalCount={state.totalCount}
                loading={state.loading}
                onPageChange={handlePageChange}
                meta={{
                    onEditGroup: handleEditGroup,
                    onDeleteGroup: handleDeleteGroup,
                }}
            />

            {/* Add/Edit Group Dialog */}
            <AddGroupDialog
                open={dialogs.addGroup.open}
                onOpenChange={(open) =>
                    setDialogs((prev) => ({
                        ...prev,
                        addGroup: { ...prev.addGroup, open },
                    }))
                }
                group={dialogs.addGroup.group}
                onSuccess={handleAddGroupSuccess}
                isLoading={state.loading}
            />

            {/* Delete Group Dialog */}
            <DeleteGroupDialog
                open={dialogs.deleteGroup.open}
                onOpenChange={(open) =>
                    setDialogs((prev) => ({
                        ...prev,
                        deleteGroup: { ...prev.deleteGroup, open },
                    }))
                }
                group={dialogs.deleteGroup.group}
                onSuccess={handleDeleteGroupSuccess}
            />
        </div>
    );
}