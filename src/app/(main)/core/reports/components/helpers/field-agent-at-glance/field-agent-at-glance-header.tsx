"use client";

import * as React from "react";
import { UserSearch } from "lucide-react";
import { DatePickerWithRange } from "../field-agents-visit-summary/date-picker-with-range";
import { ComboBox } from "@/components/ui/combobox";
import type { FieldAgent } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// PROPS
// ============================================================================

interface FieldAgentAtGlanceHeaderProps {
    agents: FieldAgent[];
    selectedAgentId: number | null;
    onAgentChange: (agentId: number | null) => void;
    onDateChange: (from: string, to: string) => void;
    loading: boolean;
    showInfoBanner?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function FieldAgentAtGlanceHeader({
    agents,
    selectedAgentId,
    onAgentChange,
    onDateChange,
    loading,
    showInfoBanner = false,
}: FieldAgentAtGlanceHeaderProps) {
    // Convert agents to combobox options (only showing full_name)
    const agentOptions = agents.map((agent) => ({
        value: String(agent.id),
        label: agent.full_name,
    }));

    const handleAgentChange = (value: string | null) => {
        if (value) {
            onAgentChange(Number(value));
        } else {
            onAgentChange(null);
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {/* ── Row 1: Title + Description ──────────────────────────────────── */}
            <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserSearch className="size-5" />
                </div>
                <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-foreground leading-tight">
                        Field Agent at Glance
                    </h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Analyze the performance of a specific field agent during the selected date range.
                    </p>
                </div>
            </div>

            {/* ── Row 2: Agent Selection + Date Picker (same row) ───────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 w-full">
                {/* Agent Selection - Left side with restricted width */}
                <div className="w-full sm:w-80 shrink-0">
                    <label className="text-sm font-medium text-foreground mb-2 block">
                        Select Field Agent
                    </label>
                    <ComboBox
                        options={agentOptions}
                        value={selectedAgentId ? String(selectedAgentId) : null}
                        onChange={handleAgentChange}
                        placeholder="Search and select Field Agents"
                        disabled={loading}
                        className="w-full"
                    />
                </div>

                {/* Date Picker - Right side */}
                <div className="w-full sm:w-auto sm:ml-auto">
                    <label className="text-sm font-medium text-foreground mb-2 block">
                        Date Range
                    </label>
                    <DatePickerWithRange onDateChange={onDateChange} />
                </div>
            </div>
            {!selectedAgentId && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-4">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                        <span className="font-semibold">Select an agent above</span> to view performance metrics and analytics
                    </p>
                </div>
            )}
        </div>
    );
}
