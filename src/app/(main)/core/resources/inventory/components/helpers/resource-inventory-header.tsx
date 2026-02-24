"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Search, X, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

// ============================================================================
// PROPS
// ============================================================================

interface ResourceInventoryHeaderProps {
    searchValue: string;
    onSearchChange: (value: string) => void;

    selectedResourceType: string | null;
    onResourceTypeChange: (value: string | null) => void;

    resourceTypeOptions: ComboBoxOption[];

    onSearch: () => Promise<void>;
    onClear: () => Promise<void>;

    onAddClick: () => void;

    invThirdPartySync: boolean;
    isWarehouseManager: boolean;

    isLoading: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ResourceInventoryHeader({
    searchValue,
    onSearchChange,
    selectedResourceType,
    onResourceTypeChange,
    resourceTypeOptions,
    onSearch,
    onClear,
    onAddClick,
    invThirdPartySync,
    isWarehouseManager,
    isLoading,
}: ResourceInventoryHeaderProps) {
    const [isSearching, setIsSearching] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);

    // Add button hidden when invThirdPartySync or isWarehouseManager
    const showAddButton = !invThirdPartySync && !isWarehouseManager;

    // Handle Search
    const handleSearch = async () => {
        const hasFilters = searchValue.trim() || selectedResourceType;

        if (!hasFilters) {
            toast.info("Please enter a search query or select a filter");
            return;
        }

        setIsSearching(true);
        try {
            await onSearch();
        } catch (err: any) {
            toast.error(err.message || "Failed to search resource inventory");
        } finally {
            setIsSearching(false);
        }
    };

    // Handle Clear / Reset
    const handleClear = async () => {
        setIsClearing(true);
        try {
            await onClear();
        } catch (err: any) {
            toast.error(err.message || "Failed to reset filters");
        } finally {
            setIsClearing(false);
        }
    };

    // Handle Enter key in search input
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    const isActionDisabled = isLoading || isSearching || isClearing;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            {/* LEFT SIDE: Search + ComboBox + Search/Reset Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
                {/* Search Input */}
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by Code, Resource ID or Name"
                        value={searchValue}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="pl-9"
                        disabled={isActionDisabled}
                    />
                </div>

                {/* Resource Type ComboBox */}
                <div className="w-[200px]">
                    <ComboBox
                        options={resourceTypeOptions}
                        value={selectedResourceType}
                        onChange={onResourceTypeChange}
                        placeholder="Select Resource Type"
                        disabled={isActionDisabled}
                    />
                </div>

                {/* Search Button */}
                <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={isActionDisabled}
                    className="cursor-pointer"
                >
                    {isSearching ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                        <Search className="h-4 w-4 mr-1" />
                    )}
                    Search
                </Button>

                {/* Reset Button */}
                <Button
                    size="sm"
                    variant="outline"
                    onClick={handleClear}
                    disabled={isActionDisabled}
                    className="cursor-pointer"
                >
                    {isClearing ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                        <X className="h-4 w-4 mr-1" />
                    )}
                    Reset
                </Button>
            </div>

            {/* RIGHT SIDE: Add New Resource Inventory Button */}
            {showAddButton && (
                <Button onClick={onAddClick} disabled={isActionDisabled} className="cursor-pointer">
                    <Plus className="h-4 w-4 mr-1" />
                    Add New Resource Inventory
                </Button>
            )}
        </div>
    );
}
