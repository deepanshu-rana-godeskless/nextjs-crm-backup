"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Search,
    Filter,
    Trash2,
    Users,
    UserPlus,
    Plus,
    RefreshCw,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { validateDateRange } from "../../../lib/requestor-utils";
import { AddRequestorDialog } from "./add-requestor-dialog";
import type { RequestorFilterState, UserAccessPermissionsResponse } from "../../../types/requestor";
import { PastOnlyCalendar } from "@/components/ui/calendar";


interface RequestorHeaderProps {
    userAccessPermissions?: UserAccessPermissionsResponse;
    filterState: RequestorFilterState;
    onFilterStateChange: (state: RequestorFilterState) => void;
    onApplyFilters: () => Promise<void>;
    onClearFilters: () => Promise<void>;
    onDeleteSelected?: () => Promise<void>;
    onUploadBulk?: () => void;
    onAddNew?: () => void;
    onSync?: () => Promise<void>;
    isLoading: boolean;
    selectedCount?: number;
    onCreateSuccess?: () => void;
}

export function RequestorHeader({
    userAccessPermissions,
    filterState,
    onFilterStateChange,
    onApplyFilters,
    onClearFilters,
    onDeleteSelected,
    onUploadBulk,
    onAddNew,
    onSync,
    isLoading,
    selectedCount = 0,
    onCreateSuccess,
}: RequestorHeaderProps) {
    const [isApplying, setIsApplying] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);
    const [isSyncing, setIsSyncing] = React.useState(false);
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [addDialogOpen, setAddDialogOpen] = React.useState(false);

    // Get permissions from API response
    const isRequestorAllowed = userAccessPermissions?.data?.[0]?.is_requestor_allowed ?? false;
    const requestersSyncAllowed = userAccessPermissions?.data?.[0]?.requesters_sync ?? false;

    // Get today's date for disabling future dates
    const today = new Date();
    const disableFutureDates = (date: Date) => date > today;

    // Handle Apply Filters
    const handleApplyFilters = async () => {
        const error = validateDateRange(filterState.fromDate, filterState.toDate);
        if (error) {
            toast.error(error);
            return;
        }

        setIsApplying(true);
        try {
            await onApplyFilters();
            toast.success("Filters applied successfully");
        } catch (err: any) {
            toast.error(err.message || "Failed to apply filters");
        } finally {
            setIsApplying(false);
        }
    };

    // Handle Clear Filters
    const handleClearFilters = async () => {
        setIsClearing(true);
        try {
            await onClearFilters();
            toast.success("Filters cleared");
        } catch (err: any) {
            toast.error(err.message || "Failed to clear filters");
        } finally {
            setIsClearing(false);
        }
    };

    // Handle Sync
    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await onSync?.();
            toast.success("Requestors synced successfully");
        } catch (err: any) {
            toast.error(err.message || "Failed to sync requestors");
        } finally {
            setIsSyncing(false);
        }
    };

    // Handle Delete Selected
    const handleDeleteSelected = async () => {
        if (selectedCount === 0) {
            toast.info("Please select requestors to delete");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedCount} requestor(s)?`)) {
            return;
        }

        setIsDeleting(true);
        try {
            await onDeleteSelected?.();
            toast.success(`${selectedCount} requestor(s) deleted successfully`);
        } catch (err: any) {
            toast.error(err.message || "Failed to delete requestors");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            {/* LEFT SIDE: Filters and Actions */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Search Input */}
                <div className="min-w-[140px] sm:min-w-[160px] max-w-[240px]">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <Input
                            id="search-requestor"
                            placeholder="Name, Email or Phone"
                            value={filterState.search}
                            onChange={(e) =>
                                onFilterStateChange({
                                    ...filterState,
                                    search: e.target.value,
                                })
                            }
                            disabled={isLoading}
                            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full"
                        />
                    </div>
                </div>

                {/* From Date */}
                <div className="min-w-[100px] sm:min-w-[120px] max-w-[150px]">
                    <PastOnlyCalendar
                        value={filterState.fromDate}
                        onChange={(date) =>
                            onFilterStateChange({
                                ...filterState,
                                fromDate: date,
                            })
                        }
                        disabled={isLoading}
                        placeholder="From"
                        className="text-xs sm:text-sm h-8 sm:h-9 w-full"
                    />
                </div>

                {/* To Date */}
                <div className="min-w-[100px] sm:min-w-[120px] max-w-[150px]">
                    <PastOnlyCalendar
                        value={filterState.toDate}
                        onChange={(date) =>
                            onFilterStateChange({
                                ...filterState,
                                toDate: date,
                            })
                        }
                        disabled={isLoading}
                        placeholder="To"
                        className="text-xs sm:text-sm h-8 sm:h-9 w-full"
                    />
                </div>

                {/* Search Button */}
                <Button
                    onClick={handleApplyFilters}
                    disabled={
                        isApplying ||
                        isLoading ||
                        (!!filterState.fromDate && !filterState.toDate) ||
                        (!filterState.fromDate && !!filterState.toDate)
                    }
                    title={
                        filterState.fromDate && !filterState.toDate
                            ? "Please select a To Date"
                            : !filterState.fromDate && filterState.toDate
                              ? "Please select a From Date"
                              : undefined
                    }
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[70px] sm:min-w-[80px]"
                >
                    <Filter className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Search</span>
                    <span className="sm:hidden">Go</span>
                </Button>

                {/* Clear Button */}
                <Button
                    onClick={handleClearFilters}
                    variant="outline"
                    disabled={isClearing || isLoading}
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[70px]"
                >
                    <X className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Clear</span>
                    <span className="sm:hidden">Clr</span>
                </Button>

                {/* Delete Button */}
                <Button
                    onClick={handleDeleteSelected}
                    disabled={isDeleting || selectedCount === 0}
                    variant="destructive"
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[80px]"
                >
                    <Trash2 className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Delete</span>
                    <span className="sm:hidden">Del</span>
                </Button>
            </div>

            {/* RIGHT SIDE: Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Upload Bulk Button */}
                {isRequestorAllowed && (
                    <Button
                        onClick={onUploadBulk}
                        variant="outline"
                        size="sm"
                        disabled={isLoading}
                        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[90px] sm:min-w-[110px]"
                        title="Upload bulk requestors from CSV"
                    >
                        <Users className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                        <span className="hidden lg:inline">Upload Bulk Requestors</span>
                        <span className="lg:hidden">Upload</span>
                    </Button>
                )}

                {/* Add New Button */}
                {isRequestorAllowed && (
                    <Button
                        onClick={() => setAddDialogOpen(true)}
                        size="sm"
                        disabled={isLoading}
                        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[70px] sm:min-w-[90px]"
                        title="Create a new requestor"
                    >
                        <UserPlus className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                        <span className="hidden lg:inline">Add New Requestor</span>
                        <span className="lg:hidden">Add</span>
                    </Button>
                )}

                {/* Sync Button */}
                {requestersSyncAllowed && (
                    <Button
                        onClick={handleSync}
                        variant="outline"
                        size="sm"
                        disabled={isSyncing || isLoading}
                        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[70px]"
                        title="Sync requestors from external source"
                    >
                        <RefreshCw className={`mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 ${isSyncing ? "animate-spin" : ""}`} />
                        <span className="hidden lg:inline">Sync</span>
                        <span className="lg:hidden">Sy</span>
                    </Button>
                )}
            </div>

            {/* Add Requestor Dialog */}
            <AddRequestorDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                onCreateSuccess={onCreateSuccess}
            />
        </div>
    );
}