"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Search, X, Loader2, Plus, Upload, RefreshCw } from "lucide-react";
import { toast } from "sonner";

// ============================================================================
// PROPS
// ============================================================================

interface InventoryHeaderProps {
    // Search
    searchValue: string;
    onSearchChange: (value: string) => void;

    // Combo box values
    selectedAssetType: string | null;
    onAssetTypeChange: (value: string | null) => void;
    selectedAssignedTo: string | null;
    onAssignedToChange: (value: string | null) => void;
    selectedLocation: string | null;
    onLocationChange: (value: string | null) => void;

    // Combo box options
    assetTypeOptions: ComboBoxOption[];
    assignedToOptions: ComboBoxOption[];
    locationOptions: ComboBoxOption[];

    // Actions
    onSearch: () => Promise<void>;
    onClear: () => Promise<void>;
    onAddClick: () => void;
    onBulkUploadClick: () => void;
    onSyncClick: () => void;

    // Permissions
    invThirdPartySync: boolean;
    isWarehouseManager: boolean;
    crmType: string | null;

    // Loading
    isLoading: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function InventoryHeader({
    searchValue,
    onSearchChange,
    selectedAssetType,
    onAssetTypeChange,
    selectedAssignedTo,
    onAssignedToChange,
    selectedLocation,
    onLocationChange,
    assetTypeOptions,
    assignedToOptions,
    locationOptions,
    onSearch,
    onClear,
    onAddClick,
    onBulkUploadClick,
    onSyncClick,
    invThirdPartySync,
    isWarehouseManager,
    crmType,
    isLoading,
}: InventoryHeaderProps) {
    const [isSearching, setIsSearching] = React.useState(false);
    const [isClearing, setIsClearing] = React.useState(false);

    // Button visibility logic:
    // 1. If Warehouse Manager: hide all three buttons
    // 2. Else if invThirdPartySync AND crmType === 'Freshservice': hide Add/Bulk, show Sync
    // 3. Else: show Add/Bulk, hide Sync
    const isWarehouseManagerUser = isWarehouseManager;
    const isFreshserviceSync = invThirdPartySync && crmType === "Freshservice";

    const showAddButtons = !isWarehouseManagerUser && !isFreshserviceSync;
    const showSyncButton = !isWarehouseManagerUser && isFreshserviceSync;

    // Handle Search
    const handleSearch = async () => {
        const hasFilters =
            searchValue.trim() ||
            selectedAssetType ||
            selectedAssignedTo ||
            selectedLocation;

        if (!hasFilters) {
            toast.info("Please enter a search query or select a filter");
            return;
        }

        setIsSearching(true);
        try {
            await onSearch();
        } catch (err: any) {
            toast.error(err.message || "Failed to search inventory");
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

    // Handle Enter key
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    const isProcessing = isLoading || isSearching || isClearing;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 w-full py-3 px-2">
            {/* ============================================================ */}
            {/* LEFT SIDE: Search Input + 3 Combo Boxes + Search + Clear     */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Search Input */}
                <div className="min-w-[200px] sm:min-w-[240px] max-w-[300px]">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <Input
                            id="search-inventory"
                            placeholder="Search Inventory by Name, Code, Serial No."
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isProcessing}
                            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full"
                        />
                    </div>
                </div>

                {/* Inventory Type ComboBox */}
                <div className="min-w-[170px] max-w-[200px]">
                    <ComboBox
                        options={assetTypeOptions}
                        value={selectedAssetType}
                        onChange={onAssetTypeChange}
                        placeholder="Search by Inventory types"
                        disabled={isProcessing}
                        className="h-8 sm:h-9 text-xs sm:text-sm"
                    />
                </div>

                {/* Assigned To ComboBox */}
                <div className="min-w-[170px] max-w-[220px]">
                    <ComboBox
                        options={assignedToOptions}
                        value={selectedAssignedTo}
                        onChange={onAssignedToChange}
                        placeholder="Search by Assigned to"
                        disabled={isProcessing}
                        className="h-8 sm:h-9 text-xs sm:text-sm"
                    />
                </div>

                {/* Location ComboBox */}
                <div className="min-w-[170px] max-w-[200px]">
                    <ComboBox
                        options={locationOptions}
                        value={selectedLocation}
                        onChange={onLocationChange}
                        placeholder="Search by Location"
                        disabled={isProcessing}
                        className="h-8 sm:h-9 text-xs sm:text-sm"
                    />
                </div>

                {/* Search Button */}
                <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={isProcessing}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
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

                {/* Clear Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClear}
                    disabled={isProcessing}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
                >
                    {isClearing ? (
                        <>
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            <span className="hidden sm:inline">Clearing</span>
                        </>
                    ) : (
                        <>
                            <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Clear</span>
                        </>
                    )}
                </Button>
            </div>

            {/* ============================================================ */}
            {/* RIGHT SIDE: Upload Bulk, Add New, Sync Assets                */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Upload Bulk Inventory — hidden if Warehouse Manager or Freshservice sync */}
                {showAddButtons && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onBulkUploadClick}
                        disabled={isProcessing}
                        className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
                    >
                        <Upload className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">Upload Bulk Inventory</span>
                        <span className="inline sm:hidden">Bulk</span>
                    </Button>
                )}

                {/* Add New Inventory — hidden if Warehouse Manager or Freshservice sync */}
                {showAddButtons && (
                    <Button
                        size="sm"
                        onClick={onAddClick}
                        disabled={isProcessing}
                        className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
                    >
                        <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">Add New Inventory</span>
                        <span className="inline sm:hidden">Add</span>
                    </Button>
                )}

                {/* Sync Assets — hidden only if Warehouse Manager */}
                {showSyncButton && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onSyncClick}
                        disabled={isProcessing}
                        className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
                    >
                        <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">Sync Assets</span>
                        <span className="inline sm:hidden">Sync</span>
                    </Button>
                )}
            </div>
        </div>
    );
}
