"use client";

import React, { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, Plus, Search, Users, X } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ComboBox } from "@/components/ui/combobox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import { DatePickerWithRange } from "../helpers/date-picker-with-range";
import type { FRAgent, GroupData } from "../../types/calendar";

// ============ Types ============

interface CalendarFiltersProps {
  groups: GroupData[];
  agents: FRAgent[];
  selectedGroup: string | null;
  selectedAgentIds: number[];
  dateRange: DateRange;
  hasPendingSchedule?: boolean;
  onGroupChange: (group: string | null) => void;
  onAgentIdsChange: (ids: number[]) => void;
  onDateChange: (from: string, to: string) => void;
  onScheduleClick?: () => void;
}

// ============ Agent Multi-Select ============

function AgentMultiSelect({
  agents,
  selectedIds,
  onChange,
}: {
  agents: FRAgent[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      agents.filter((a) =>
        a.field_rep_name.toLowerCase().includes(search.toLowerCase())
      ),
    [agents, search]
  );

  const toggle = (userId: number) => {
    if (selectedIds.includes(userId)) {
      onChange(selectedIds.filter((id) => id !== userId));
    } else {
      onChange([...selectedIds, userId]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[180px] justify-between text-sm font-normal cursor-pointer"
        >
          <Users className="h-4 w-4 mr-2 shrink-0 opacity-60" />
          <span className="truncate text-muted-foreground">
            {selectedIds.length > 0 ? `${selectedIds.length} selected` : "Select FA's"}
          </span>
          <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="start">
        {/* Search */}
        <div className="flex items-center gap-2 p-2 border-b">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 border-0 shadow-none focus-visible:ring-0 p-0 text-sm"
          />
        </div>

        {/* Agent List */}
        <div className="max-h-[250px] overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              No agents found
            </div>
          ) : (
            filtered.map((agent) => {
              const isSelected = selectedIds.includes(agent.user_id);
              return (
                <div
                  key={agent.user_id}
                  className={cn(
                    "flex items-center gap-2.5 px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors",
                    isSelected ? "bg-accent" : "hover:bg-accent/50"
                  )}
                  onClick={() => toggle(agent.user_id)}
                >
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/30"
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                  </div>
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <div
                      className={cn(
                        "w-1.5 h-1.5 rounded-full shrink-0",
                        agent.status === "available" ? "bg-green-500" : "bg-red-400"
                      )}
                    />
                    <span className="truncate">{agent.field_rep_name}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Clear All */}
        {selectedIds.length > 0 && (
          <div className="p-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange([]);
                setOpen(false);
              }}
              className="w-full text-xs h-7"
            >
              <X className="h-3 w-3 mr-1" />
              Clear All ({selectedIds.length})
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// ============ Main Component ============

export function CalendarFilters({
  groups,
  agents,
  selectedGroup,
  selectedAgentIds,
  dateRange,
  hasPendingSchedule,
  onGroupChange,
  onAgentIdsChange,
  onDateChange,
  onScheduleClick,
}: CalendarFiltersProps) {
  const groupOptions = useMemo(
    () => groups.map((g) => ({ value: g.name, label: g.name })),
    [groups]
  );

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 backdrop-blur-sm px-3 md:px-4 py-3">
      {/* Row 1: Group + Field Agent + Date Picker + Schedule Button */}
      <div className="flex items-center gap-2 lg:gap-3 flex-wrap lg:flex-nowrap lg:min-w-0">
        {/* Left: Group + Field Agent (shrink together) */}
        <div className="flex items-center gap-2 min-w-0 flex-shrink lg:flex-shrink-0 lg:min-w-min">
          <ComboBox
            options={groupOptions}
            value={selectedGroup || ""}
            onChange={(val) => onGroupChange(val === "" ? null : val)}
            placeholder="Select Group"
            className="w-[140px] md:w-[160px] lg:w-[180px]"
          />
          <AgentMultiSelect
            agents={agents}
            selectedIds={selectedAgentIds}
            onChange={onAgentIdsChange}
          />
        </div>

        {/* Middle: Date Picker (flex-grow on lg, min-width on smaller) */}
        <div className="flex-1 min-w-[180px] lg:flex-shrink-0 order-last lg:order-none">
          <DatePickerWithRange value={dateRange} onDateChange={onDateChange} />
        </div>

        {/* Right: Schedule Button (always visible, fixed width) */}
        <Button
          className="gap-1.5 cursor-pointer font-medium whitespace-nowrap flex-shrink-0"
          onClick={() => {
            if (hasPendingSchedule && onScheduleClick) {
              onScheduleClick();
            } else {
              toast.info("Drag an unassigned ticket onto the calendar to schedule a visit");
            }
          }}
        >
          <Plus className="h-4 w-4" />
          <span className="hidden md:inline">Schedule</span>
          <span className="md:hidden">+</span>
        </Button>
      </div>

      {/* Row 2: Selected Agent Badges (show on md+ screens with horizontal scroll) */}
      {selectedAgentIds.length > 0 && (
        <div className="hidden md:block">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 -mx-4 px-4">
            {selectedAgentIds.slice(0, 5).map((id) => {
              const agent = agents.find((a) => a.user_id === id);
              return agent ? (
                <Badge
                  key={id}
                  variant="secondary"
                  className="text-[10px] px-2 py-0.5 gap-1 cursor-pointer hover:bg-destructive/10 flex-shrink-0"
                  onClick={() => onAgentIdsChange(selectedAgentIds.filter((i) => i !== id))}
                >
                  {agent.field_rep_name}
                  <X className="h-2.5 w-2.5" />
                </Badge>
              ) : null;
            })}
            {selectedAgentIds.length > 5 && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5 flex-shrink-0">
                +{selectedAgentIds.length - 5} more
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
