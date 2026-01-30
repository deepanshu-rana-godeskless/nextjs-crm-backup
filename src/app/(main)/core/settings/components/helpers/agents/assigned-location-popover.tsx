"use client";

import * as React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

interface AssignedLocationPopoverProps {
    locations: string[];
}

/**
 * Popover component that displays assigned locations
 * Shows "Click here" as trigger (blue text with underline)
 * Displays locations as a numbered list in the popover
 */
export function AssignedLocationPopover({ locations }: AssignedLocationPopoverProps) {
    const [open, setOpen] = React.useState(false);

    if (!locations || locations.length === 0) {
        return <span className="text-muted-foreground text-sm">-</span>;
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="link"
                    className="h-auto p-0 text-blue-600 hover:text-blue-800 underline font-normal text-sm max-w-[100px] whitespace-normal break-words leading-tight cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        setOpen(true);
                    }}
                >
                    Click here
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-80 p-4"
                align="start"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-3">
                        <MapPin className="h-4 w-4 text-primary" />
                        <h4 className="font-semibold text-sm">Assigned Locations</h4>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {locations.map((location, index) => (
                            <div
                                key={index}
                                className="flex items-start gap-2 text-sm"
                            >
                                <span className="font-medium text-muted-foreground min-w-[20px]">
                                    {index + 1})
                                </span>
                                <span className="flex-1 break-words">{location}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
