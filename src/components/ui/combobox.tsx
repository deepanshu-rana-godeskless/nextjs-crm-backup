import { X, ChevronDown } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export interface ComboBoxOption {
    value: string;
    label: string;
    email?: string;
}

interface ComboBoxProps {
    options: ComboBoxOption[];
    value: string | null;
    onChange: (value: string | null) => void;
    placeholder?: React.ReactNode;
    disabled?: boolean;
    className?: string;
    search?: string;
    onSearchChange?: (search: string) => void;
    error?: string | null;

    /** Popover positioning – passed straight to Radix PopoverContent */
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    avoidCollisions?: boolean;
    width?: number | string;
}

/* --------------------------------------------------------------
   COMPONENT
   -------------------------------------------------------------- */
export const ComboBox: React.FC<ComboBoxProps> = ({
    options,
    value,
    onChange,
    placeholder = "Select an option",
    disabled = false,
    className = "",
    search: controlledSearch,
    onSearchChange,
    error,
    side = "bottom",
    align = "start",
    avoidCollisions = true,
    width,
}) => {
    const [open, setOpen] = React.useState(false);
    const [internalSearch, setInternalSearch] = React.useState("");
    const search = controlledSearch !== undefined ? controlledSearch : internalSearch;
    const setSearch = onSearchChange || setInternalSearch;

    // Reset search when popover opens for a fresh start
    const handleOpenChange = React.useCallback((nextOpen: boolean) => {
        setOpen(nextOpen);
        if (nextOpen) {
            setInternalSearch("");
        }
    }, []);

    const resolvedWidth =
        width !== undefined
            ? typeof width === "number"
                ? `${width}px`
                : width
            : undefined;

    // Show the selected label even if the option is not in the list
    const selected =
        value && value !== ""
            ? options.find((o) => o.value === value) ?? { value, label: value }
            : null;

    const filteredOptions = search
        ? options.filter(
            (opt) =>
                (opt.label?.toLowerCase().includes(search.toLowerCase()) || false) ||
                (opt.value?.toLowerCase().includes(search.toLowerCase()) || false)
        )
        : options;

    const handleSelect = (val: string) => {
        onChange(val);
        setOpen(false);
        setSearch("");
    };

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <div
                    className={cn("relative", !width && "w-full")}
                    style={resolvedWidth ? { width: resolvedWidth } : undefined}
                >
                    <button
                        type="button"
                        disabled={disabled}
                        className={cn(
                            "w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-left",
                            "text-sm text-foreground placeholder:text-muted-foreground",
                            "flex items-center overflow-hidden w-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                            disabled && "opacity-50 cursor-not-allowed",
                            className
                        )}
                    >
                        {selected ? (
                            <span className="truncate pr-3">{selected.label}</span>
                        ) : (
                            typeof placeholder === 'string' ? (
                                <span className="text-muted-foreground truncate pr-3">{placeholder}</span>
                            ) : (
                                <span className="flex items-center gap-2 text-muted-foreground truncate pr-3">{placeholder}</span>
                            )
                        )}
                    </button>

                    {/* Chevron when nothing is selected */}
                    {!selected && !disabled && (
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    )}

                    {/* Clear button when something is selected */}
                    {selected && !disabled && (
                        <button
                            type="button"
                            aria-label="Clear selection"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                // Pass null to properly clear the selection
                                onChange(null);
                            }}
                        >
                            <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                    )}
                </div>
            </PopoverTrigger>

            {/* ---------------------------------------------------------- */}
            {/* POPOVER CONTENT – receives side / align / avoidCollisions */}
            {/* ---------------------------------------------------------- */}
            <PopoverContent
                side={side}
                align={align}
                avoidCollisions={avoidCollisions}
                className="w-[var(--radix-popover-trigger-width)] p-0"
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <div className="flex flex-col max-h-80">
                    {/* Search Input */}
                    <div className="border-b p-2 relative">
                        <input
                            type="text"
                            placeholder={typeof placeholder === 'string' ? placeholder : ''}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full px-2 py-1 text-sm border-0 outline-none bg-transparent placeholder:text-muted-foreground"
                        />
                        {/* Custom placeholder rendering for icon+text */}
                        {!search && typeof placeholder !== 'string' && (
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-muted-foreground pointer-events-none">
                                {placeholder}
                            </span>
                        )}
                    </div>

                    {/* Scrollable Options List */}
                    <div key={search} className="max-h-64 overflow-y-auto overflow-x-hidden p-1"
                        style={{ scrollBehavior: 'smooth' }}
                        onWheel={(e) => e.stopPropagation()}>
                        {error ? (
                            <div className="text-destructive text-xs px-4 py-2">{error}</div>
                        ) : filteredOptions.length === 0 ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">No options found.</div>
                        ) : (
                            filteredOptions.map((option) => (
                                <div
                                    key={option.value}
                                    className={cn(
                                        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
                                        "hover:bg-accent hover:text-accent-foreground",
                                        "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
                                        value === option.value && "bg-accent text-accent-foreground"
                                    )}
                                    onClick={() => handleSelect(option.value)}
                                >
                                    {option.label}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </PopoverContent>
        </Popover >
    );
};