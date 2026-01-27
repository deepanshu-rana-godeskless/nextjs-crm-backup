"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2, XCircle, Settings2 } from "lucide-react";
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
        <Card>
            <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                    Customer Notification Configuration
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Mode Selection */}
                <div className="space-y-1">
                    {/* All */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 px-3 rounded-md transition-colors",
                            mode === "all" && "bg-green-50 dark:bg-green-950/30"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="mode-all"
                                    className="text-sm font-medium cursor-pointer"
                                >
                                    All
                                </Label>
                                <p className="text-xs text-muted-foreground">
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
                        />
                    </div>

                    {/* None */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 px-3 rounded-md transition-colors",
                            mode === "none" && "bg-red-50 dark:bg-red-950/30"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="mode-none"
                                    className="text-sm font-medium cursor-pointer"
                                >
                                    None
                                </Label>
                                <p className="text-xs text-muted-foreground">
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
                        />
                    </div>

                    {/* Custom */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 px-3 rounded-md transition-colors",
                            mode === "custom" && "bg-blue-50 dark:bg-blue-950/30"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Settings2 className="h-4 w-4 text-blue-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="mode-custom"
                                    className="text-sm font-medium cursor-pointer"
                                >
                                    Custom
                                </Label>
                                <p className="text-xs text-muted-foreground">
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
                        />
                    </div>
                </div>

                <Separator />

                {/* Custom Notifications Panel */}
                <div className="space-y-4">
                    {/* Disabled Message */}
                    {isCustomDisabled && (
                        <div className="flex items-start gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-amber-700 dark:text-amber-400">
                                {mode === "all"
                                    ? "All notifications are enabled. Switch to Custom mode to select specific notifications."
                                    : "All notifications are disabled. Switch to Custom mode to select specific notifications."}
                            </p>
                        </div>
                    )}

                    {/* Categories */}
                    {filteredCategories.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <p className="text-sm">No notifications match your search.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredCategories.map((category) => (
                                <NotificationCategoryBlock
                                    key={category.id}
                                    category={category}
                                    partialConfig={partialConfig}
                                    disabled={isCustomDisabled}
                                    onPartialChange={onPartialChange}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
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
        <div className="space-y-2">
            {/* Category Title */}
            <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {category.id}
                </span>
                <h4 className="text-sm font-medium text-foreground">
                    {category.title}
                </h4>
            </div>

            {/* Category Items */}
            <div className={cn("ml-7 space-y-1 border-l-2 border-muted pl-4", disabled && "opacity-50")}>
                {category.items.map((item) => (
                    <div
                        key={item.key}
                        className={cn(
                            "flex items-center justify-between gap-4 py-2",
                            disabled && "cursor-not-allowed"
                        )}
                    >
                        <div className="flex-1 min-w-0">
                            <Label
                                htmlFor={`partial-${item.key}`}
                                className={cn(
                                    "text-sm font-normal",
                                    disabled && "cursor-not-allowed"
                                )}
                            >
                                {item.label}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {item.description}
                            </p>
                        </div>
                        <Switch
                            id={`partial-${item.key}`}
                            checked={partialConfig[item.key]}
                            onCheckedChange={(checked) => onPartialChange(item.key, checked)}
                            disabled={disabled}
                            className={cn(disabled && "cursor-not-allowed")}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
