"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Search,
    Filter,
    Trash2,
    Upload,
    Plus,
    RefreshCw,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { validateDateRange } from "../../../lib/requestor-utils";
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
}: RequestorHeaderProps) {
    const [isApplying, setIsApplying] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);
    const [isSyncing, setIsSyncing] = React.useState(false);
    const [isDeleting, setIsDeleting] = React.useState(false);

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
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
    {/* LEFT HALF: Search, Dates, Filter Buttons */}
    <div className="space-y-2">
        {/* Search Input */}
        <div>
            <Label htmlFor="search-requestor" className="text-xs font-medium mb-1 block">
                Search
            </Label>
            <div className="relative">
                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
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
                    className="pl-9 text-xs h-8"
                />
            </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-2">
                {/* From Date */}
                <div>
                    <Label className="text-xs font-medium mb-1 block">From</Label>
                    <PastOnlyCalendar
                        value={filterState.fromDate ? new Date(filterState.fromDate) : undefined}
                        onChange={(date) =>
                            onFilterStateChange({
                                ...filterState,
                                fromDate: date ? formatDateForApi(date) : undefined,
                            })
                        }
                        disabled={isLoading}
                    />
                </div>

                {/* To Date */}
                <div>
                    <Label className="text-xs font-medium mb-1 block">To</Label>
                    <PastOnlyCalendar
                        value={filterState.toDate ? new Date(filterState.toDate) : undefined}
                        onChange={(date) =>
                            onFilterStateChange({
                                ...filterState,
                                toDate: date ? formatDateForApi(date) : undefined,
                            })
                        }
                        disabled={isLoading}
                    />
                </div>
        </div>

        {/* Filter Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
            <Button
                onClick={handleApplyFilters}
                disabled={isApplying || isLoading}
                size="sm"
                className="text-xs h-8 px-2"
            >
                <Filter className="mr-1 h-3 w-3" />
                <span className="hidden sm:inline">Search</span>
                <span className="sm:hidden">Go</span>
            </Button>

            <Button
                onClick={handleClearFilters}
                variant="outline"
                disabled={isClearing || isLoading}
                size="sm"
                className="text-xs h-8 px-2"
            >
                <X className="mr-1 h-3 w-3" />
                Clear
            </Button>

            <Button
                onClick={handleDeleteSelected}
                disabled={isDeleting || selectedCount === 0}
                variant="destructive"
                size="sm"
                className="text-xs h-8 px-2"
            >
                <Trash2 className="mr-1 h-3 w-3" />
                <span className="hidden sm:inline">Delete</span>
                <span className="sm:hidden">Del</span>
            </Button>
        </div>
    </div>

    {/* RIGHT HALF: Action Buttons */}
    <div className="space-y-2 lg:pt-[22px]">
        {/* Upload Bulk Button */}
        {isRequestorAllowed && (
            <Button
                onClick={onUploadBulk}
                variant="outline"
                size="sm"
                disabled={isLoading}
                className="w-full text-xs h-8 px-2"
                title="Upload bulk requestors from CSV"
            >
                <Upload className="mr-1.5 h-3 w-3 flex-shrink-0" />
                <span className="truncate">Upload Bulk</span>
            </Button>
        )}

        {/* Add New Button */}
        {isRequestorAllowed && (
            <Button
                onClick={onAddNew}
                size="sm"
                disabled={isLoading}
                className="w-full text-xs h-8 px-2"
                title="Create a new requestor"
            >
                <Plus className="mr-1.5 h-3 w-3 flex-shrink-0" />
                <span className="truncate">Add New</span>
            </Button>
        )}

        {/* Sync Button */}
        {requestersSyncAllowed && (
            <Button
                onClick={handleSync}
                variant="outline"
                size="sm"
                disabled={isSyncing || isLoading}
                className="w-full text-xs h-8 px-2"
                title="Sync requestors from external source"
            >
                <RefreshCw className={`mr-1.5 h-3 w-3 flex-shrink-0 ${isSyncing ? "animate-spin" : ""}`} />
                <span className="truncate">Sync Requestor</span>
            </Button>
        )}
    </div>
</div>
    );
}
