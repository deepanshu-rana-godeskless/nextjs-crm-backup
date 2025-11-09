import { X, ChevronDown } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command";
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
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    search?: string;
    onSearchChange?: (search: string) => void;
    error?: string | null;

    /** Popover positioning – passed straight to Radix PopoverContent */
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    avoidCollisions?: boolean;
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
}) => {
    const [open, setOpen] = React.useState(false);
    const [internalSearch, setInternalSearch] = React.useState("");
    const search = controlledSearch !== undefined ? controlledSearch : internalSearch;
    const setSearch = onSearchChange || setInternalSearch;

    // Show the selected label even if the option is not in the list
    const selected =
        value && value !== ""
            ? options.find((o) => o.value === value) ?? { value, label: value }
            : null;

    const filteredOptions = search
        ? options.filter(
            (opt) =>
                opt.label.toLowerCase().includes(search.toLowerCase()) ||
                opt.value.toLowerCase().includes(search.toLowerCase())
        )
        : options;

    const handleSelect = (val: string) => {
        onChange(val);
        setOpen(false);
        setSearch("");
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <div className="relative w-full">
                    <button
                        type="button"
                        disabled={disabled}
                        className={cn(
                            "w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-left",
                            "text-sm text-foreground placeholder:text-muted-foreground",
                            "flex items-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                            disabled && "opacity-50 cursor-not-allowed",
                            className
                        )}
                    >
                        {selected ? (
                            selected.label
                        ) : (
                            <span className="text-muted-foreground">{placeholder}</span>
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
                className="w-[var(--radix-popover-trigger-width)] p-0 max-h-140 overflow-y-auto"
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={placeholder}
                        value={search}
                        onValueChange={setSearch}
                    />

                    {error ? (
                        <div className="text-destructive text-xs px-4 py-2">{error}</div>
                    ) : (
                        <CommandEmpty>No options found.</CommandEmpty>
                    )}

                    <CommandGroup>
                        {filteredOptions.map((option) => (
                            <CommandItem
                                key={option.value}
                                value={option.value}
                                onSelect={() => handleSelect(option.value)}
                            >
                                {option.label}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </Command>
            </PopoverContent>
        </Popover>
    );
};