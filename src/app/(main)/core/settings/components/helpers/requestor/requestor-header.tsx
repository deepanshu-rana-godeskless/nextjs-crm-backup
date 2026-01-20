"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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
        <div className="space-y-4">
            {/* First Row: Search, Dates, Apply/Clear Buttons */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
                {/* Search Input */}
                <div className="flex-1 min-w-[250px]">
                    <Label htmlFor="search-requestor" className="text-xs font-semibold mb-2 block">
                        Search
                    </Label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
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
                            className="pl-10"
                        />
                    </div>
                </div>

                <Button
                    onClick={handleApplyFilters}
                    disabled={isApplying || isLoading}
                    className="w-full lg:w-auto"
                >
                    <Filter className="mr-2 h-4 w-4" />
                    Search
                </Button>

                {/* Clear Button */}
                <Button
                    onClick={handleClearFilters}
                    variant="outline"
                    disabled={isClearing || isLoading}
                    className="w-full lg:w-auto"
                >
                    <X className="mr-2 h-4 w-4" />
                    Clear
                </Button>
            </div>

            {/* Second Row: Action Buttons on Right */}
            <div className="flex flex-col lg:flex-row gap-2 items-end justify-between">
                {/* Left: Delete Button */}
                <div>
                    <Button
                        onClick={handleDeleteSelected}
                        disabled={isDeleting || selectedCount === 0}
                        variant="destructive"
                        size="sm"
                        className="w-full lg:w-auto"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete ({selectedCount})
                    </Button>
                </div>

                {/* Right: Upload, Add, Sync Buttons */}
                <div className="flex flex-col lg:flex-row gap-2 w-full lg:w-auto">
                    {/* Upload Bulk Requester Button (Conditional) */}
                    {isRequestorAllowed && (
                        <Button
                            onClick={onUploadBulk}
                            variant="outline"
                            size="sm"
                            disabled={isLoading}
                            className="w-full lg:w-auto"
                            title="Upload bulk requestors from CSV"
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Bulk
                        </Button>
                    )}

                    {/* Add New Requester Button (Conditional) */}
                    {isRequestorAllowed && (
                        <Button
                            onClick={onAddNew}
                            size="sm"
                            disabled={isLoading}
                            className="w-full lg:w-auto"
                            title="Create a new requestor"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add New
                        </Button>
                    )}

                    {/* Sync Requester Button (Conditional) */}
                    {requestersSyncAllowed && (
                        <Button
                            onClick={handleSync}
                            variant="outline"
                            size="sm"
                            disabled={isSyncing || isLoading}
                            className="w-full lg:w-auto"
                            title="Sync requestors from external source"
                        >
                            <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                            Sync Requestor
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
