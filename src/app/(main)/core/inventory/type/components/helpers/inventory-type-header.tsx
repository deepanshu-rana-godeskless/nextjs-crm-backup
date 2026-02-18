"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface InventoryTypeHeaderProps {
    searchValue: string;
    onSearchChange: (value: string) => void;
    onSearch: () => Promise<void>;
    onReset: () => Promise<void>;
    onAddClick: () => void;
    invThirdPartySync: boolean;
    isWarehouseManager: boolean;
    isLoading: boolean;
}

export function InventoryTypeHeader({
    searchValue,
    onSearchChange,
    onSearch,
    onReset,
    onAddClick,
    invThirdPartySync,
    isWarehouseManager,
    isLoading,
}: InventoryTypeHeaderProps) {
    const [isSearching, setIsSearching] = React.useState(false);
    const [isResetting, setIsResetting] = React.useState(false);

    // Determine if Add button should be hidden (when EITHER condition is true)
    const isAddButtonHidden = invThirdPartySync || isWarehouseManager;

    // Handle Search
    const handleSearch = async () => {
        if (!searchValue.trim()) {
            toast.info("Please enter a search query");
            return;
        }

        setIsSearching(true);
        try {
            await onSearch();
            toast.success("Search completed");
        } catch (err: any) {
            toast.error(err.message || "Failed to search inventory types");
        } finally {
            setIsSearching(false);
        }
    };

    // Handle Reset
    const handleReset = async () => {
        setIsResetting(true);
        try {
            await onReset();
            toast.success("Filters reset");
        } catch (err: any) {
            toast.error(err.message || "Failed to reset filters");
        } finally {
            setIsResetting(false);
        }
    };

    // Handle Enter key on search input
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 w-full py-3 px-2">
            {/* LEFT SIDE: Search, Search Button, Reset Filters */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Search Input */}
                <div className="min-w-[220px] sm:min-w-[260px] max-w-[340px]">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <Input
                            id="search-inventory-type"
                            placeholder="Search by Name or Description"
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isLoading || isSearching || isResetting}
                            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full"
                        />
                    </div>
                </div>

                {/* Search Button */}
                <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={isLoading || isSearching || isResetting || !searchValue.trim()}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm"
                >
                    {isSearching ? (
                        <>
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            <span className="hidden sm:inline">Searching</span>
                        </>
                    ) : (
                        <>
                            <Search className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Search</span>
                        </>
                    )}
                </Button>

                {/* Reset Filters Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                    disabled={isLoading || isSearching || isResetting || !searchValue}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm"
                >
                    {isResetting ? (
                        <>
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            <span className="hidden sm:inline">Resetting</span>
                        </>
                    ) : (
                        <>
                            <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Reset</span>
                        </>
                    )}
                </Button>
            </div>

            {/* RIGHT SIDE: Add Inventory Type Button */}
            {!isAddButtonHidden && (
                <Button
                    size="sm"
                    onClick={onAddClick}
                    disabled={isLoading || isSearching || isResetting}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm"
                >
                    <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Add Inventory Type</span>
                    <span className="inline sm:hidden">Add</span>
                </Button>
            )}
        </div>
    );
}
