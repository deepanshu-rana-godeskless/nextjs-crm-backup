"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Search, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

// ============================================================================
// PROPS
// ============================================================================

interface AssetsHeaderProps {
    searchValue: string;
    onSearchChange: (value: string) => void;

    selectedStatus: string | null;
    onStatusChange: (value: string | null) => void;

    selectedLocation: string | null;
    onLocationChange: (value: string | null) => void;

    statusOptions: ComboBoxOption[];
    locationOptions: ComboBoxOption[];

    onSearch: () => Promise<void>;
    onClear: () => Promise<void>;

    isLoading: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function AssetsHeader({
    searchValue,
    onSearchChange,
    selectedStatus,
    onStatusChange,
    selectedLocation,
    onLocationChange,
    statusOptions,
    locationOptions,
    onSearch,
    onClear,
    isLoading,
}: AssetsHeaderProps) {
    const [isSearching, setIsSearching] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);

    // Handle Search
    const handleSearch = async () => {
        const hasFilters =
            searchValue.trim() || selectedStatus || selectedLocation;

        if (!hasFilters) {
            toast.info("Please enter a search query or select a filter");
            return;
        }

        setIsSearching(true);
        try {
            await onSearch();
        } catch (err: any) {
            toast.error(err.message || "Failed to search assets");
        } finally {
            setIsSearching(false);
        }
    };

    // Handle Clear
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search by Name, Serial No., Code"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="pl-9"
                    disabled={isActionDisabled}
                />
            </div>

            {/* Status Combo */}
            <div className="w-[180px]">
                <ComboBox
                    options={statusOptions}
                    value={selectedStatus}
                    onChange={onStatusChange}
                    placeholder="Select Status"
                    disabled={isActionDisabled}
                />
            </div>

            {/* Location Combo */}
            <div className="w-[220px]">
                <ComboBox
                    options={locationOptions}
                    value={selectedLocation}
                    onChange={onLocationChange}
                    placeholder="Select Location"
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

            {/* Clear Button */}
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
                Clear
            </Button>
        </div>
    );
}
