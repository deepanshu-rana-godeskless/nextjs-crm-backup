"use client"

import { Check, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"

type Option = {
    label: string
    value: string
}

interface MultiComboboxProps {
    options: Option[]
    value: string[]
    onChange: (value: string[]) => void
    placeholder?: string
    width?: number
}

export function MultiCombobox({
    options,
    value,
    onChange,
    placeholder = "Select...",
    width = 240,
}: MultiComboboxProps) {
    const toggle = (val: string) => {
        if (value.includes(val)) {
            onChange(value.filter((v) => v !== val))
        } else {
            onChange([...value, val])
        }
    }

    const remove = (val: string) => {
        onChange(value.filter((v) => v !== val))
    }

    const clearAll = () => {
        onChange([])
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    style={{ width }}
                    className="justify-between min-h-[40px] h-auto px-3"
                >
                    <div className="flex items-center gap-1 flex-1 min-w-0">
                        {value.length === 0 && (
                            <span className="text-muted-foreground text-sm">
                                {placeholder}
                            </span>
                        )}



                        {value.slice(0, 1).map((val) => {
                            const label = options.find((o) => o.value === val)?.label
                            return (
                                <Badge
                                    key={val}
                                    variant="secondary"
                                    className="flex items-center gap-1 max-w-[140px] truncate"
                                >
                                    <span className="truncate">{label}</span>
                                </Badge>
                            )
                        })}
                        {value.length > 1 && (
                            <span className="text-xs text-muted-foreground">
                                +{value.length - 1}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        {value.length > 0 && (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    clearAll()
                                }}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}

                        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                    </div>
                </Button>
            </PopoverTrigger>

            <PopoverContent style={{ width }} className="p-0">
                <Command>
                    <div className="flex items-center gap-2 px-3 pt-3">
                        <div className="flex-1">
                            <CommandInput placeholder="Search..." />
                        </div>

                        {value.length > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 text-xs"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    clearAll()
                                }}
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                    <CommandList className="mt-2">
                        <CommandEmpty>No results found.</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    onSelect={() => toggle(option.value)}
                                    className="flex items-center gap-2"
                                >
                                    <Check
                                        className={cn(
                                            "h-4 w-4",
                                            value.includes(option.value)
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    {option.label}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}