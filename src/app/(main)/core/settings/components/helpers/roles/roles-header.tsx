"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCrmType } from "../../../lib/settings-config";

interface RolesHeaderProps {
    onAddRole?: () => void;
    isLoading?: boolean;
}

export function RolesHeader({
    onAddRole,
    isLoading = false,
}: RolesHeaderProps) {
    // Only show Add Role button for GoDeskless CRM type
    const crmType = getCrmType();
    const isGoDeskless = crmType === "GoDeskless";

    return (
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Roles</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Manage role configurations and settings.
                </p>
            </div>

            {isGoDeskless && (
                <Button
                    onClick={onAddRole}
                    disabled={isLoading}
                    className="gap-2 cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    Add New Role
                </Button>
            )}
        </div>
    );
}
