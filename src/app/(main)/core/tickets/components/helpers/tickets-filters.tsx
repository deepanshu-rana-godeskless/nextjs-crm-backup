"use client";
import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ChevronsUpDown, Check } from "lucide-react";
import { Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { getTicketListFilterData, getRequestorDropdown } from "../../services/index";
import { formatToIST } from "@/lib/utils";
import { ComboBox } from "@/components/ui/combobox";
function useComboBoxOptions(listKey: "fr_list" | "status_list" | "requester", labelKey: string) {
    const [options, setOptions] = React.useState<{ value: string; label: string }[]>([]);
    const [loading, setLoading] = React.useState(false);
    React.useEffect(() => {
        const token = localStorage.getItem("token");
        setLoading(true);
        const fetchOptions = async () => {
            try {
                if (listKey === "requester") {
                    const resp = await getRequestorDropdown(token!);
                    setOptions(
                        (resp?.data ?? []).map((item: any) => ({
                            value: String(item.id),
                            label: item.full_name,
                        }))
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
    }, [listKey, labelKey]);
    return { options, loading };
}
// =============================================================
// Date Picker
// =============================================================
function DateFilterPicker({
    label,
    date,
    onDateChange,
    minDate,
    maxDate,
    disableFuture = false,
}: {
    label: string;
    date?: Date;
    onDateChange: (date: Date | undefined) => void;
    minDate?: Date;
    maxDate?: Date;
    disableFuture?: boolean;
}) {
    const [open, setOpen] = React.useState(false);

    const formatDate = (d?: Date) =>
        d
            ? d.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            })
            : "";

    // Calculate the effective maxDate if disableFuture is true
    let effectiveMaxDate = maxDate;
    if (disableFuture) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!maxDate || maxDate > today) {
            effectiveMaxDate = today;
        }
    }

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
                    captionLayout="dropdown"
                    disabled={d => (!!minDate && d < minDate) || (!!effectiveMaxDate && d > effectiveMaxDate)}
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
                    // Only update local state, do not trigger table/global filter
                    onChange(e.target.value);
                }}
            />
        </div>
    );
}

export function FromDateFilter({ date, toDate, onDateChange }: { date?: Date; toDate?: Date; onDateChange: (date: Date | undefined) => void }) {
    return (
        <div className="grid gap-4">
            <Label>From Date</Label>
            <DateFilterPicker label="From Date" date={date} onDateChange={onDateChange} maxDate={toDate} disableFuture />
        </div>
    );
}

export function ToDateFilter({ date, fromDate, onDateChange }: { date?: Date; fromDate?: Date; onDateChange: (date: Date | undefined) => void }) {
    return (
        <div className="grid gap-4">
            <Label>To Date</Label>
            <DateFilterPicker label="To Date" date={date} onDateChange={onDateChange} minDate={fromDate} disableFuture />
        </div>
    );
}

export function AgentFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    const { options, loading } = useComboBoxOptions("fr_list", "full_name");
    return (
        <div className="grid gap-4">
            <Label>Agent</Label>
            <ComboBox
                options={options}
                value={value}
                onChange={onChange}
                placeholder={loading ? (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Spinner className="w-3 h-3 mr-1" />
                        Loading...
                    </span>
                ) : (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Search className="w-3 h-3 mr-1" aria-hidden="true" />
                        Search Agent
                    </span>
                )}
            />
        </div>
    );
}

export function StatusFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    const { options, loading } = useComboBoxOptions("status_list", "name");
    return (
        <div className="grid gap-4">
            <Label>Status</Label>
            <ComboBox
                options={options}
                value={value}
                onChange={onChange}
                placeholder={loading ? (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Spinner className="w-3 h-3 mr-1" />
                        Loading...
                    </span>
                ) : (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Search className="w-3 h-3 mr-1" aria-hidden="true" />
                        Search Status
                    </span>
                )}
            />
        </div>
    );
}

export function RequestorFilter({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
    const { options, loading } = useComboBoxOptions("requester", "full_name");
    return (
        <div className="grid gap-4">
            <Label>Requestor</Label>
            <ComboBox
                options={options}
                value={value}
                onChange={onChange}
                placeholder={loading ? (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Spinner className="w-3 h-3 mr-1" />
                        Loading...
                    </span>
                ) : (
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Search className="w-3 h-3 mr-1" aria-hidden="true" />
                        Search Requestor
                    </span>
                )}
            />
        </div>
    );
}
