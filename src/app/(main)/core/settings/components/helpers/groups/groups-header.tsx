"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCrmType } from "../../../lib/settings-config";

interface GroupsHeaderProps {
    onAddGroup?: () => void;
    isLoading?: boolean;
}

export function GroupsHeader({
    onAddGroup,
    isLoading = false,
}: GroupsHeaderProps) {
    // Only show Add Group button for GoDeskless CRM type
    const crmType = getCrmType();
    const isGoDeskless = crmType === "GoDeskless";

    return (
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Groups</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Manage group configurations and settings.
                </p>
            </div>

            {isGoDeskless && (
                <Button
                    onClick={onAddGroup}
                    disabled={isLoading}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Add New Group
                </Button>
            )}
        </div>
    );
}
