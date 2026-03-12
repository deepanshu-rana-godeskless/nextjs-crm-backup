"use client";

import * as React from "react";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Timeline, type TimelineProps } from "antd";
import { formatToIST } from "@/lib/utils";
import { getAssetActivities } from "../../services/index";
import { formatActivityDetails } from "../../lib/assets-utils";
import type { AssetStock, ActivityItem } from "../../types/assets";

// ============================================================================
// TIMELINE STYLES (dark-mode compatible)
// ============================================================================

const timelineStyles: TimelineProps["styles"] = {
    itemIcon: {
        borderColor: "#ffffff",
        backgroundColor: "#000",
    },
    itemContent: {
        marginBottom: "40px",
    },
    itemRail: {
        backgroundColor: "#ffffff",
    },
};

// ============================================================================
// PROPS
// ============================================================================

interface AssetActivityDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stock: AssetStock | null;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function AssetActivityDrawer({
    open,
    onOpenChange,
    stock,
}: AssetActivityDrawerProps) {
    const [activities, setActivities] = React.useState<ActivityItem[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    // Fetch activities when drawer opens
    React.useEffect(() => {
        if (!open || !stock) return;

        const assetId = stock.inv_asset.id;
        const token = localStorage.getItem("token");
        if (!token) return;

        setLoading(true);
        setError(null);
        setActivities([]);

        getAssetActivities(token, { assetId })
            .then((res) => {
                if (res.status && res.data) {
                    setActivities(res.data);
                } else {
                    setError("Failed to load activities");
                }
            })
            .catch(() => setError("Failed to load activities"))
            .finally(() => setLoading(false));
    }, [open, stock]);

    // Build timeline items
    const timelineItems = React.useMemo(
        () =>
            activities.map((item) => ({
                title: (
                    <span className="text-foreground text-xs">
                        {formatToIST(item.created_at, { second: undefined })}
                    </span>
                ),
                content: (
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                            {item.activity_name}
                        </p>
                        {item.activity_details && (
                            <div className="text-xs text-muted-foreground space-y-0.5">
                                {formatActivityDetails(
                                    item.activity_details
                                ).map((d) => (
                                    <p key={d.label}>
                                        <span className="font-medium">
                                            {d.label}:
                                        </span>{" "}
                                        {d.value}
                                    </p>
                                ))}
                            </div>
                        )}
                    </div>
                ),
            })),
        [activities]
    );

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent>
                <div className="mx-auto w-full max-w-3xl">
                    <DrawerHeader>
                        <DrawerTitle>
                            Asset Activity — {stock?.inv_asset?.name || ""}
                        </DrawerTitle>
                        <DrawerDescription>
                            Serial No: {stock?.inv_asset?.serial_no || "-"} |
                            Code: {stock?.inv_asset?.asset_code || "-"} |
                            Status: {stock?.current_status || "-"}
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className="px-4 pb-4">
                        <ScrollArea className="h-[50vh]">
                            {loading && (
                                <div className="space-y-4 py-4">
                                    {[...Array(4)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="flex gap-3 items-start"
                                        >
                                            <Skeleton className="h-3 w-3 rounded-full mt-1" />
                                            <div className="space-y-2 flex-1">
                                                <Skeleton className="h-4 w-32" />
                                                <Skeleton className="h-3 w-48" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!loading && error && (
                                <div className="flex items-center justify-center h-32">
                                    <p className="text-sm text-muted-foreground">
                                        {error}
                                    </p>
                                </div>
                            )}

                            {!loading &&
                                !error &&
                                activities.length === 0 && (
                                    <div className="flex items-center justify-center h-32">
                                        <p className="text-sm text-muted-foreground">
                                            No activities found for this asset.
                                        </p>
                                    </div>
                                )}

                            {!loading &&
                                !error &&
                                activities.length > 0 && (
                                    <div className="py-4 dark:border-white dark:[&_.ant-timeline-item-tail]:border-l-2">
                                        <Timeline
                                            items={timelineItems}
                                            titleSpan="30%"
                                            styles={timelineStyles}
                                            variant="filled"
                                        />
                                    </div>
                                )}
                        </ScrollArea>
                    </div>

                    <DrawerFooter>
                        <DrawerClose asChild>
                            <Button variant="outline">Close</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
