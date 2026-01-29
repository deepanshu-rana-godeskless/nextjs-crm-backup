"use client";

import * as React from "react";
import { Search, X, CalendarIcon, Upload, UserPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { validateDateRange, hasActiveFilters } from "../../../lib/agents-utils";
import type { AgentFilterState, RoleData, GroupData } from "../../../types/agents";

interface AgentsHeaderProps {
    filterState: AgentFilterState;
    onFilterChange: (filters: Partial<AgentFilterState>) => void;
    onApplyFilters: () => void;
    onClearFilters: () => void;
    roles: RoleData[];
    groups: GroupData[];
    loading?: boolean;
    onUploadBulk?: () => void;
    onAddNewAgent?: () => void;
}

export function AgentsHeader({
    filterState,
    onFilterChange,
    onApplyFilters,
    onClearFilters,
    roles,
    groups,
    loading = false,
    onUploadBulk,
    onAddNewAgent,
}: AgentsHeaderProps) {
    const [fromDateOpen, setFromDateOpen] = React.useState(false);
    const [toDateOpen, setToDateOpen] = React.useState(false);

    // Check if search button should be enabled
    const isSearchEnabled = hasActiveFilters(
        filterState.search,
        filterState.fromDate,
        filterState.toDate,
        filterState.role,
        filterState.groupName
    );

    // Convert roles and groups to ComboBox options
    const roleOptions: ComboBoxOption[] = roles.map((role) => ({
        value: role.name,
        label: role.name,
    }));

    const groupOptions: ComboBoxOption[] = groups.map((group) => ({
        value: group.name,
        label: group.name,
    }));

    // Handle from date change
    const handleFromDateChange = (date: Date | undefined) => {
        if (!date) {
            onFilterChange({ fromDate: undefined });
            setFromDateOpen(false);
            return;
        }

        const validation = validateDateRange(date, filterState.toDate);
        if (validation) {
            toast.error(validation);
            return;
        }

        onFilterChange({ fromDate: date });
        setFromDateOpen(false);
    };

    // Handle to date change
    const handleToDateChange = (date: Date | undefined) => {
        if (!date) {
            onFilterChange({ toDate: undefined });
            setToDateOpen(false);
            return;
        }

        const validation = validateDateRange(filterState.fromDate, date);
        if (validation) {
            toast.error(validation);
            return;
        }

        onFilterChange({ toDate: date });
        setToDateOpen(false);
    };

    // Handle search with validation
    const handleSearch = () => {
        if (!isSearchEnabled) return;

        // Validate date range if both dates are selected
        if (filterState.fromDate && filterState.toDate) {
            const validation = validateDateRange(filterState.fromDate, filterState.toDate);
            if (validation) {
                toast.error(validation);
                return;
            }
        }

        onApplyFilters();
    };

    // Handle Enter key press on search input
    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && isSearchEnabled) {
            handleSearch();
        }
    };

    return (
        <div className="space-y-0">
            {/* Single Row - Filters, Search/Clear Buttons (Left), Upload/Add Buttons (Right) */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
                {/* Left Section - Filters and Search/Clear Buttons */}
                <div className="flex flex-wrap gap-3 items-center flex-1">
                    {/* Search Input - Reduced width */}
                    <div className="w-full sm:w-auto sm:min-w-[200px] sm:max-w-[280px]">
                        <Input
                            placeholder="Search by Name, Email, Phone..."
                            value={filterState.search}
                            onChange={(e) => onFilterChange({ search: e.target.value })}
                            onKeyDown={handleSearchKeyDown}
                            className="w-full h-9"
                            disabled={loading}
                        />
                    </div>

                    {/* From Date - Reduced width */}
                    <div className="w-[calc(50%-6px)] sm:w-auto">
                        <Popover open={fromDateOpen} onOpenChange={setFromDateOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full sm:w-[140px] justify-start text-left font-normal h-9",
                                        !filterState.fromDate && "text-muted-foreground"
                                    )}
                                    disabled={loading}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {filterState.fromDate ? (
                                            format(filterState.fromDate, "MMM dd, yyyy")
                                        ) : (
                                            "From Date"
                                        )}
                                    </span>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={filterState.fromDate}
                                    onSelect={handleFromDateChange}
                                    disabled={(date) => date > new Date()}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    {/* To Date - Reduced width */}
                    <div className="w-[calc(50%-6px)] sm:w-auto">
                        <Popover open={toDateOpen} onOpenChange={setToDateOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full sm:w-[140px] justify-start text-left font-normal h-9",
                                        !filterState.toDate && "text-muted-foreground"
                                    )}
                                    disabled={loading}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {filterState.toDate ? (
                                            format(filterState.toDate, "MMM dd, yyyy")
                                        ) : (
                                            "To Date"
                                        )}
                                    </span>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={filterState.toDate}
                                    onSelect={handleToDateChange}
                                    disabled={(date) => date > new Date()}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    {/* Roles ComboBox */}
                    <div className="w-[calc(50%-6px)] sm:w-[150px]">
                        <ComboBox
                            options={roleOptions}
                            value={filterState.role || null}
                            onChange={(value) => onFilterChange({ role: value || "" })}
                            placeholder="Select Role"
                            disabled={loading}
                            className="h-9"
                        />
                    </div>

                    {/* Groups ComboBox */}
                    <div className="w-[calc(50%-6px)] sm:w-[150px]">
                        <ComboBox
                            options={groupOptions}
                            value={filterState.groupName || null}
                            onChange={(value) => onFilterChange({ groupName: value || "" })}
                            placeholder="Select Group"
                            disabled={loading}
                            className="h-9"
                        />
                    </div>

                    {/* Status Switch with Label */}
                    <div className="flex items-center gap-2 border rounded-md px-3 h-9">
                        <Label
                            htmlFor="status-switch"
                            className="text-sm font-medium cursor-pointer text-muted-foreground"
                        >
                            Status
                        </Label>
                        <Switch
                            id="status-switch"
                            checked={filterState.status === "active"}
                            onCheckedChange={(checked) => onFilterChange({ status: checked ? "active" : "suspended" })}
                            disabled={loading}
                        />
                        <Label
                            htmlFor="status-switch"
                            className="text-sm font-medium cursor-pointer"
                        >
                            {filterState.status === "active" ? "Active" : "Suspended"}
                        </Label>
                    </div>

                    {/* Search Button */}
                    <Button
                        onClick={handleSearch}
                        disabled={!isSearchEnabled || loading}
                        size="sm"
                        className="gap-2 h-9"
                    >
                        <Search className="h-4 w-4" />
                        Search
                    </Button>

                    {/* Clear Button */}
                    <Button
                        variant="outline"
                        onClick={onClearFilters}
                        disabled={loading}
                        size="sm"
                        className="gap-2 h-9"
                    >
                        <X className="h-4 w-4" />
                        Clear
                    </Button>
                </div>

                {/* Right Section - Upload Bulk and Add New Agent Buttons */}
                <div className="flex items-center gap-2 ml-auto">
                    <Button
                        variant="outline"
                        onClick={onUploadBulk}
                        disabled={loading}
                        size="sm"
                        className="gap-2 h-9"
                    >
                        <Upload className="h-4 w-4" />
                        <span className="hidden md:inline">Upload Bulk Field Agents</span>
                        <span className="md:hidden">Upload</span>
                    </Button>
                    <Button
                        onClick={onAddNewAgent}
                        disabled={loading}
                        size="sm"
                        className="gap-2 h-9"
                    >
                        <UserPlus className="h-4 w-4" />
                        <span className="hidden md:inline">Add New Agent</span>
                        <span className="md:hidden">Add</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
