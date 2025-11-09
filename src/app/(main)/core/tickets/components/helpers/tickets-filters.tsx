"use client";
import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ChevronsUpDown, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { getTicketListFilterData, getRequestorDropdown } from "../../services/index";
import { formatToIST } from "@/lib/utils";

// =============================================================
// ComboBox Filter
// =============================================================
function TicketFilterCombobox({
    label,
    listKey,
    labelKey,
    onChange,
    value,
}: {
    label: string;
    listKey: "fr_list" | "status_list" | "requester";
    labelKey: string;
    onChange: (value: string | null) => void;
    value: string | null;
}) {
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [options, setOptions] = React.useState<{ value: string; label: string }[]>([]);

    React.useEffect(() => {
        if (!open || options.length > 0) return;
        setLoading(true);
        const token = localStorage.getItem("token");

        const fetchOptions = async () => {
            try {
                if (listKey === "requester") {
                    const resp = await getRequestorDropdown(token!);
                    setOptions(
                        resp?.data?.map((item: any) => ({
                            value: String(item.id),
                            label: item.full_name,
                        })) ?? []
                    );
                } else {
                    const resp = await getTicketListFilterData(token!);
                    const list = resp?.data?.[0]?.[listKey] ?? [];
                    setOptions(
                        list.map((item: any) => ({
                            value: String(item.id || item[labelKey]),
                            label: item[labelKey] ?? "Unknown",
                        }))
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchOptions();
    }, [open, options.length, listKey, labelKey]);

    const selectedLabel = value ? options.find((o) => o.value === value)?.label : null;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-44 justify-between text-sm font-normal"
                >
                    <span className="truncate">
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <Spinner className="h-3 w-3" /> Loading...
                            </span>
                        ) : selectedLabel ? (
                            selectedLabel
                        ) : (
                            label
                        )}
                    </span>
                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-48 p-0 max-h-80 overflow-y-auto" align="start" sideOffset={8}>
                <Command>
                    <CommandInput placeholder={`Search ${label.toLowerCase()}...`} className="h-9" />
                    <CommandList className="max-h-80 overflow-y-auto focus:outline-none" tabIndex={0}>
                        <CommandEmpty>No results found.</CommandEmpty>
                        <CommandGroup>
                            {options
                                .filter((option) => option && option.value && option.label)
                                .map((option) => (
                                    <CommandItem
                                        key={option.value}
                                        value={option.label}
                                        onSelect={() => {
                                            const newValue = option.value === value ? null : option.value;
                                            onChange(newValue);
                                            setOpen(false);
                                        }}
                                    >
                                        {option.label}
                                        <Check
                                            className={cn(
                                                "ml-auto h-4 w-4",
                                                value === option.value ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

// =============================================================
// Date Picker
// =============================================================
function DateFilterPicker({
    label,
    date,
    onDateChange,
}: {
    label: string;
    date?: Date;
    onDateChange: (date: Date | undefined) => void;
}) {
    const [open, setOpen] = React.useState(false);

    const formatDate = (d?: Date) =>
        d
            ? formatToIST(d.toISOString(), {
                day: "2-digit",
                month: "short",
                year: "2-digit",
                hour: undefined,
                minute: undefined,
                second: undefined,
            }).replace(" ", " ") // keeps spacing consistent
            : "";

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "w-50 justify-start text-sm font-normal",
                        !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    <span className="truncate">{date ? formatDate(date) : "Select date"}</span>
                    <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => {
                        onDateChange(d);
                        setOpen(false);
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}

// =============================================================
// Main TicketsFilters Component
// =============================================================
export function SearchFilter({ table, value, onChange }: { table?: Table<any>; value: string; onChange: (v: string) => void }) {
    return (
        <div className="grid gap-4">
            <Label>Search</Label>
            <Input
                placeholder="Search by ID or subject..."
                className="w-full text-sm"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    table?.setGlobalFilter(e.target.value || undefined);
                }}
            />
        </div>
    );
}

export function FromDateFilter({ date, onDateChange }: { date?: Date; onDateChange: (date: Date | undefined) => void }) {
    return (
        <div className="grid gap-4">
            <Label>From Date</Label>
            <DateFilterPicker label="From Date" date={date} onDateChange={onDateChange} />
        </div>
    );
}

export function ToDateFilter({ date, onDateChange }: { date?: Date; onDateChange: (date: Date | undefined) => void }) {
    return (
        <div className="grid gap-4">
            <Label>To Date</Label>
            <DateFilterPicker label="To Date" date={date} onDateChange={onDateChange} />
        </div>
    );
}

export function AgentFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    return (
        <div className="grid gap-4">
            <Label>Agent</Label>
            <TicketFilterCombobox label="Select Agent" listKey="fr_list" labelKey="full_name" onChange={onChange} value={value} />
        </div>
    );
}

export function StatusFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    return (
        <div className="grid gap-4">
            <Label>Status</Label>
            <TicketFilterCombobox label="Select Status" listKey="status_list" labelKey="name" onChange={onChange} value={value} />
        </div>
    );
}

export function RequestorFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    return (
        <div className="grid gap-4">
            <Label>Requestor</Label>
            <TicketFilterCombobox label="Select Requestor" listKey="requester" labelKey="full_name" onChange={onChange} value={value} />
        </div>
    );
}
