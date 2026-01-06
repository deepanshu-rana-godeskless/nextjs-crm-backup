"use client";

import { useState } from "react";
import { Group } from "../types/types";

import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
    ChevronDown,
    ChevronUp,
    RotateCcw,
    Users,
} from "lucide-react";

export function GroupSelector({
    groups,
    selected,
    onChange,
    search,
    onSearch,
}: {
    groups: Group[];
    selected: Group[];
    onChange: (g: Group[]) => void;
    search: string;
    onSearch: (s: string) => void;
}) {
    const [open, setOpen] = useState(false);

    const isAllSelected =
        groups.length > 0 && selected.length === groups.length;

    const toggleGroup = (group: Group) => {
        if (selected.some(g => g.id === group.id)) {
            onChange(selected.filter(g => g.id !== group.id));
        } else {
            onChange([...selected, group]);
        }
    };

    const toggleAll = () => {
        onChange(isAllSelected ? [] : groups);
    };

    const filteredGroups = groups.filter(g =>
        g.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="mx-4 mt-2 rounded-md border bg-background p-3">
            {/* Search */}


            {/* Accordion Header */}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="flex w-full items-center justify-between text-sm font-medium"
            >
                <div>

                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        Select Groups
                        {selected.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                                ({selected.length})
                            </span>
                        )}
                    </div>
                </div>
                {open ? (
                    <ChevronUp className="h-4 w-4" />
                ) : (
                    <ChevronDown className="h-4 w-4" />
                )}
            </button>

            {/* Collapsible Content */}
            {open && (
                <div className="mx-4 mt-2">
                    <Input
                        placeholder="Search groups..."
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                        className="mb-2"
                    />

                    {/* Selected Groups (compact chips) */}
                    {selected.length > 0 && (
                        <div>

                            <div className="mb-2 flex flex-wrap gap-1">
                                {selected.slice(0, 3).map(g => (
                                    <Badge
                                        key={g.id}
                                        variant="secondary"
                                        className="text-xs"
                                    >
                                        {g.name}
                                    </Badge>
                                ))}

                                {selected.length > 3 && (
                                    <span className="text-xs text-muted-foreground">
                                        +{selected.length - 3} more
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    <Separator className="my-1" />
                    <div className="mt-3 space-y-2">
                        {/* Select All */}
                        <div className="flex items-center gap-2">
                            <Checkbox
                                checked={isAllSelected}
                                onCheckedChange={toggleAll}
                            />
                            <span className="text-sm">All</span>

                            {selected.length > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onChange([])}
                                    className="ml-auto h-7 px-2 text-xs"
                                >
                                    <RotateCcw className="mr-1 h-3 w-3" />
                                    Undo
                                </Button>
                            )}
                        </div>

                        {/* Group List (compact height + scroll) */}
                        <ScrollArea className="h-36 rounded-md border p-2">
                            <div className="space-y-1">
                                {filteredGroups.map(group => (
                                    <label
                                        key={group.id}
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <Checkbox
                                            checked={selected.some(g => g.id === group.id)}
                                            onCheckedChange={() => toggleGroup(group)}
                                        />
                                        <span>
                                            {group.name}
                                        </span>
                                    </label>
                                ))}

                                {filteredGroups.length === 0 && (
                                    <p className="text-xs text-muted-foreground">
                                        No groups found
                                    </p>
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            )}
        </div>
    );
}
