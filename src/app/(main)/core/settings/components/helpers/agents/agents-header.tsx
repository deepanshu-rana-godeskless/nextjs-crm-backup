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
        <div className="flex flex-wrap items-center justify-between gap-2 w-full py-2 px-1">
            {/* LEFT SIDE: Filters and Actions */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Search Input */}
                <div className="min-w-[140px] sm:min-w-[160px] max-w-[240px]">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <Input
                            placeholder="Name, Email or Phone"
                            value={filterState.search}
                            onChange={(e) => onFilterChange({ search: e.target.value })}
                            onKeyDown={handleSearchKeyDown}
                            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full"
                            disabled={loading}
                        />
                    </div>
                </div>

                {/* From Date */}
                <div className="min-w-[100px] sm:min-w-[120px] max-w-[150px]">
                    <Popover open={fromDateOpen} onOpenChange={setFromDateOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal text-xs sm:text-sm h-8 sm:h-9",
                                    !filterState.fromDate && "text-muted-foreground"
                                )}
                                disabled={loading}
                            >
                                <CalendarIcon className="mr-1 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                                <span className="truncate">
                                    {filterState.fromDate ? (
                                        format(filterState.fromDate, "MMM dd, yyyy")
                                    ) : (
                                        "From"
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

                {/* To Date */}
                <div className="min-w-[100px] sm:min-w-[120px] max-w-[150px]">
                    <Popover open={toDateOpen} onOpenChange={setToDateOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal text-xs sm:text-sm h-8 sm:h-9",
                                    !filterState.toDate && "text-muted-foreground"
                                )}
                                disabled={loading}
                            >
                                <CalendarIcon className="mr-1 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                                <span className="truncate">
                                    {filterState.toDate ? (
                                        format(filterState.toDate, "MMM dd, yyyy")
                                    ) : (
                                        "To"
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
                <div className="min-w-[100px] sm:min-w-[130px] max-w-[160px]">
                    <ComboBox
                        options={roleOptions}
                        value={filterState.role || null}
                        onChange={(value) => onFilterChange({ role: value || "" })}
                        placeholder="Role"
                        disabled={loading}
                        className="text-xs sm:text-sm h-8 sm:h-9"
                    />
                </div>

                {/* Groups ComboBox */}
                <div className="min-w-[100px] sm:min-w-[130px] max-w-[160px]">
                    <ComboBox
                        options={groupOptions}
                        value={filterState.groupName || null}
                        onChange={(value) => onFilterChange({ groupName: value || "" })}
                        placeholder="Group"
                        disabled={loading}
                        className="text-xs sm:text-sm h-8 sm:h-9"
                    />
                </div>

                {/* Status Switch with Label */}
                <div className="flex items-center gap-1.5 sm:gap-2 border rounded-md px-2 sm:px-3 h-8 sm:h-9">
                    <Label
                        htmlFor="status-switch"
                        className="text-xs sm:text-sm font-medium cursor-pointer text-muted-foreground hidden sm:inline"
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
                        className="text-xs sm:text-sm font-medium cursor-pointer"
                    >
                        {filterState.status === "active" ? "Active" : "Suspended"}
                    </Label>
                </div>

                {/* Search Button */}
                <Button
                    onClick={handleSearch}
                    disabled={!isSearchEnabled || loading}
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[70px] sm:min-w-[80px] cursor-pointer"
                >
                    <Search className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Search</span>
                    <span className="sm:hidden">Go</span>
                </Button>

                {/* Clear Button */}
                <Button
                    variant="outline"
                    onClick={onClearFilters}
                    disabled={loading}
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[70px] cursor-pointer"
                >
                    <X className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Reset</span>
                    <span className="sm:hidden">Clear</span>
                </Button>
            </div>

            {/* RIGHT SIDE: Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 ml-auto">
                {/* Upload Bulk Button */}
                <Button
                    variant="outline"
                    onClick={onUploadBulk}
                    disabled={loading}
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[70px] sm:min-w-[90px] cursor-pointer"
                    title="Upload bulk field agents from CSV"
                >
                    <Upload className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden lg:inline">Upload Bulk Agents</span>
                    <span className="lg:hidden">Upload</span>
                </Button>

                {/* Add New Agent Button */}
                <Button
                    onClick={onAddNewAgent}
                    disabled={loading}
                    size="sm"
                    className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[80px] cursor-pointer"
                    title="Add a new agent"
                >
                    <UserPlus className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden lg:inline">Add New Agent</span>
                    <span className="lg:hidden">Add</span>
                </Button>
            </div>
        </div>
    );
}
