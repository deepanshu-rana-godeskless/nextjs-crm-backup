"use client";

import * as React from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCrmType } from "../../../lib/settings-config";

interface SkillsHeaderProps {
    onAddSkill?: () => void;
    onSyncSkills?: () => void;
    isLoading?: boolean;
    isSyncing?: boolean;
    userAccessPermissions?: {
        is_user_allowed: boolean;
    };
}

export function SkillsHeader({
    onAddSkill,
    onSyncSkills,
    isLoading = false,
    isSyncing = false,
    userAccessPermissions,
}: SkillsHeaderProps) {
    const crmType = getCrmType();
    const isGoDeskless = crmType === "GoDeskless";
    const isSalesforce = crmType === "Salesforce";
    const isUserAllowed = userAccessPermissions?.is_user_allowed || false;

    // Show Add New Skill button for GoDeskless or Salesforce with user permissions
    const showAddButton = isUserAllowed && (isGoDeskless || isSalesforce);

    // Show Sync Skills button for non-GoDeskless CRM types
    const showSyncButton = crmType !== "GoDeskless";

    return (
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Skills</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Manage skill configurations and settings.
                </p>
            </div>

            <div className="flex items-center gap-2">
                {/* Sync Skills Button - for non-GoDeskless CRM types */}
                {showSyncButton && (
                    <Button
                        onClick={onSyncSkills}
                        disabled={isLoading || isSyncing}
                        variant="outline"
                        className="gap-2 cursor-pointer"
                    >
                        <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                        {isSyncing ? 'Syncing...' : 'Sync Skills'}
                    </Button>
                )}

                {/* Add New Skill Button - for GoDeskless/Salesforce with permissions */}
                {showAddButton && (
                    <Button
                        onClick={onAddSkill}
                        disabled={isLoading}
                        className="gap-2 cursor-pointer"
                    >
                        <Plus className="h-4 w-4" />
                        Add New Skill
                    </Button>
                )}
            </div>
        </div>
    );
}