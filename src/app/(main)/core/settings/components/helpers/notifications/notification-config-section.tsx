"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, XCircle, Settings2, Ticket, CalendarClock, Link, Zap, HousePlus, Edit3, Video, Navigation, TicketCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationMode, PartialNotifications, NotificationCategory } from "../../../types/notifications";
import { NOTIFICATION_CATEGORIES } from "../../../types/notifications";

interface NotificationConfigSectionProps {
    mode: NotificationMode;
    partialConfig: PartialNotifications;
    onModeChange: (mode: NotificationMode) => void;
    onPartialChange: (key: keyof PartialNotifications, value: boolean) => void;
    searchQuery?: string;
}

export function NotificationConfigSection({
    mode,
    partialConfig,
    onModeChange,
    onPartialChange,
    searchQuery = "",
}: NotificationConfigSectionProps) {
    const isCustomDisabled = mode !== "custom";

    // Filter categories based on search query
    const filteredCategories = React.useMemo(() => {
        if (!searchQuery.trim()) return NOTIFICATION_CATEGORIES;

        const query = searchQuery.toLowerCase();
        return NOTIFICATION_CATEGORIES.map((category) => ({
            ...category,
            items: category.items.filter(
                (item) =>
                    item.label.toLowerCase().includes(query) ||
                    item.description.toLowerCase().includes(query) ||
                    category.title.toLowerCase().includes(query)
            ),
        })).filter((category) => category.items.length > 0);
    }, [searchQuery]);

    return (
        <div className="py-6 border-b last:border-b-0">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
                {/* Left Column: Section Title and Description */}
                <div className="flex-shrink-0 md:w-1/3">
                    <h3 className="text-base font-semibold mb-2">
                        Customer Notification Configuration
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Choose how you want to receive notifications.
                    </p>

                    {/* Disabled Message */}
                    {isCustomDisabled && (
                        <div className="flex items-end gap-2 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 mt-4">
                            <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-yellow-700 dark:text-yellow-400">
                                {mode === "all"
                                    ? "All notifications are enabled. Switch to Custom mode to select specific notifications."
                                    : "All notifications are disabled. Switch to Custom mode to select specific notifications."}
                            </p>
                        </div>
                    )}
                </div>

                {/* Right Column: Notification Options */}
                <div className="flex-1 space-y-4">
                    {/* Mode Selection */}
                    <div className="space-y-3">
                        {/* All */}
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        htmlFor="mode-all"
                                        className="text-sm font-medium cursor-pointer block"
                                    >
                                        All
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Send all notifications to the customer.
                                    </p>
                                </div>
                            </div>
                            <Switch
                                id="mode-all"
                                checked={mode === "all"}
                                onCheckedChange={(checked) => {
                                    if (checked) onModeChange("all");
                                }}
                                className="flex-shrink-0 cursor-pointer"
                            />
                        </div>

                        {/* None */}
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <XCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        htmlFor="mode-none"
                                        className="text-sm font-medium cursor-pointer block"
                                    >
                                        None
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Do not send any notifications to the customer.
                                    </p>
                                </div>
                            </div>
                            <Switch
                                id="mode-none"
                                checked={mode === "none"}
                                onCheckedChange={(checked) => {
                                    if (checked) onModeChange("none");
                                }}
                                className="flex-shrink-0 cursor-pointer"
                            />
                        </div>

                        {/* Custom */}
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Settings2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        htmlFor="mode-custom"
                                        className="text-sm font-medium cursor-pointer block"
                                    >
                                        Custom
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Send only selected notifications to the customer.
                                    </p>
                                </div>
                            </div>
                            <Switch
                                id="mode-custom"
                                checked={mode === "custom"}
                                onCheckedChange={(checked) => {
                                    if (checked) onModeChange("custom");
                                }}
                                className="flex-shrink-0 cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Categories - Only show when custom mode is enabled and categories exist */}
                    {!isCustomDisabled && filteredCategories.length > 0 && (
                        <div className="mt-6 border-t pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border border-border rounded-lg overflow-hidden">
                                {filteredCategories.map((category, index) => (
                                    <div
                                        key={category.id}
                                        className={cn(
                                            "border-r border-b border-border",
                                            // Remove right border for last column in each row
                                            "last:border-r-0",
                                            // Remove bottom border for last row
                                            "lg:nth-child(3n):border-r-0",
                                            "md:odd:lg:nth-child(3n+2):border-r",
                                            // For mobile (1 column)
                                            "md:nth-child(even):lg:nth-child(3n+1):border-r-0",
                                            // Last item never has borders
                                            "last:border-0"
                                        )}
                                    >
                                        <NotificationCategoryBlock
                                            key={category.id}
                                            category={category}
                                            partialConfig={partialConfig}
                                            disabled={isCustomDisabled}
                                            onPartialChange={onPartialChange}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No results message */}
                    {!isCustomDisabled && filteredCategories.length === 0 && (
                        <div className="text-center py-6 text-muted-foreground">
                            <p className="text-sm">No notifications match your search.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// Icon Mapping Utility
// ============================================================================

const ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
    Ticket,
    CalendarClock,
    Link,
    Zap,
    HousePlus,
    CheckCircle2,
    Edit3,
    Video,
    Navigation,
    TicketCheck,
};

function getIconComponent(iconName: string) {
    return ICON_MAP[iconName] || Ticket;
}

// ============================================================================
// Category Block Component
// ============================================================================

interface NotificationCategoryBlockProps {
    category: NotificationCategory;
    partialConfig: PartialNotifications;
    disabled: boolean;
    onPartialChange: (key: keyof PartialNotifications, value: boolean) => void;
}

function NotificationCategoryBlock({
    category,
    partialConfig,
    disabled,
    onPartialChange,
}: NotificationCategoryBlockProps) {
    return (
        <div className="p-4 space-y-2">
            {/* Category Title */}
            <div className="flex items-center gap-2">
                {(() => {
                    const IconComponent = getIconComponent(category.icon);
                    return (
                        <IconComponent className="h-5 w-5 text-primary flex-shrink-0" />
                    );
                })()}
                <h4 className="text-sm font-medium text-foreground">
                    {category.title}
                </h4>
            </div>

            {/* Category Items */}
            <div className={cn("ml-7 space-y-2", disabled && "opacity-50")}>
                {category.items.map((item) => (
                    <div
                        key={item.key}
                        className={cn(
                            "flex items-start justify-between gap-4 py-2",
                            disabled && "cursor-not-allowed"
                        )}
                    >
                        <div className="flex-1 min-w-0">
                            <Label
                                htmlFor={`partial-${item.key}`}
                                className={cn(
                                    "text-sm font-normal cursor-pointer block",
                                    disabled && "cursor-not-allowed"
                                )}
                            >
                                {item.label}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {item.description}
                            </p>
                        </div>
                        <Switch
                            id={`partial-${item.key}`}
                            checked={partialConfig[item.key]}
                            onCheckedChange={(checked) => onPartialChange(item.key, checked)}
                            disabled={disabled}
                            className={cn(disabled && "cursor-not-allowed", "flex-shrink-0 cursor-pointer")}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
