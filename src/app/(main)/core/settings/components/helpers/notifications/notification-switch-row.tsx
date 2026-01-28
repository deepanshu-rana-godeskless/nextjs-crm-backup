"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface NotificationSwitchRowProps {
    id: string;
    label: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}

export function NotificationSwitchRow({
    id,
    label,
    description,
    checked,
    onCheckedChange,
    disabled = false,
    className,
}: NotificationSwitchRowProps) {
    return (
        <div
            className={cn(
                "flex items-center justify-between gap-4 py-3",
                disabled && "opacity-50 cursor-not-allowed",
                className
            )}
        >
            <div className="flex-1 min-w-0">
                <Label
                    htmlFor={id}
                    className={cn(
                        "text-sm font-medium leading-none",
                        disabled && "cursor-not-allowed"
                    )}
                >
                    {label}
                </Label>
                {description && (
                    <p className="text-xs text-muted-foreground mt-1">
                        {description}
                    </p>
                )}
            </div>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onCheckedChange}
                disabled={disabled}
                className={cn(disabled && "cursor-not-allowed")}
            />
        </div>
    );
}
