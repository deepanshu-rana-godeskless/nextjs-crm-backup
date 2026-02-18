"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface ProductCatalogHeaderProps {
    onAddClick: () => void;
    invThirdPartySync: boolean;
    isWarehouseManager: boolean;
    isLoading: boolean;
}

export function ProductCatalogHeader({
    onAddClick,
    invThirdPartySync,
    isWarehouseManager,
    isLoading,
}: ProductCatalogHeaderProps) {
    // Add Product button is hidden if invThirdPartySync OR isWarehouseManager is true
    const isAddButtonHidden = invThirdPartySync || isWarehouseManager;

    return (
        <div className="flex flex-wrap items-center justify-end gap-3 w-full py-3 px-2">
            {/* RIGHT SIDE: Add Product Button */}
            {!isAddButtonHidden && (
                <Button
                    size="sm"
                    onClick={onAddClick}
                    disabled={isLoading}
                    className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer"
                >
                    <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Add Product</span>
                    <span className="inline sm:hidden">Add</span>
                </Button>
            )}
        </div>
    );
}
