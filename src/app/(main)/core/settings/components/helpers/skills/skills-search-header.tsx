"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SkillsSearchHeaderProps {
    searchValue: string;
    onSearchChange: (value: string) => void;
    onClear: () => void;
    isLoading?: boolean;
}

export const SkillsSearchHeader = React.memo(function SkillsSearchHeader({
    searchValue,
    onSearchChange,
    onClear,
    isLoading = false,
}: SkillsSearchHeaderProps) {
    const isEmpty = searchValue.trim() === "";

    return (
        <div className="flex items-center gap-2">
            {/* Search Input with Icon */}
            <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search skills..."
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-8"
                    disabled={isLoading}
                />
            </div>

            {/* Clear Button - Always visible, disabled when search is empty */}
            <Button
                variant="outline"
                size="sm"
                onClick={onClear}
                disabled={isLoading || isEmpty}
                className="gap-1.5 cursor-pointer"
            >
                <X className="h-3.5 w-3.5" />
                Clear
            </Button>
        </div>
    );
});