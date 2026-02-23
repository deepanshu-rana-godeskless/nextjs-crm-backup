"use client";

import * as React from "react";
import {
    ExpandedState,
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    useReactTable,
    type ColumnDef,
} from "@tanstack/react-table";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, Loader2 } from "lucide-react";
import { Timeline, type TimelineProps } from "antd";
import { formatToIST } from "@/lib/utils";
import { getAssetActivities } from "../../services/index";
import { formatActivityDetails } from "../../lib/assets-utils";
import type { AssetStock, ChildAsset, ActivityItem } from "../../types/assets";

// ============================================================================
// TIMELINE STYLES
// ============================================================================

const timelineStyles: TimelineProps["styles"] = {
    itemIcon: {
        borderColor: "#ffffff",
        backgroundColor: "#000",
    },
    itemContent: {
        marginBottom: "32px",
    },
    itemRail: {
        backgroundColor: "#ffffff",
    },
};

// ============================================================================
// INLINE ACTIVITY TIMELINE (rendered when a child-asset row is expanded)
// ============================================================================

function ChildActivityTimeline({ serialNo }: { serialNo: string }) {
    const [activities, setActivities] = React.useState<ActivityItem[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token || !serialNo) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        getAssetActivities(token, { serialNo })
            .then((res) => {
                if (res.status && res.data) {
                    setActivities(res.data);
                } else {
                    setError("Failed to load activities");
                }
            })
            .catch(() => setError("Failed to load activities"))
            .finally(() => setLoading(false));
    }, [serialNo]);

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
                                {formatActivityDetails(item.activity_details).map(
                                    (d) => (
                                        <p key={d.label}>
                                            <span className="font-medium">
                                                {d.label}:
                                            </span>{" "}
                                            {d.value}
                                        </p>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                ),
            })),
        [activities]
    );

    if (loading) {
        return (
            <div className="p-4 space-y-3">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-3 items-start">
                        <Skeleton className="h-3 w-3 rounded-full mt-1" />
                        <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-48" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 text-center text-sm text-muted-foreground">
                {error}
            </div>
        );
    }

    if (activities.length === 0) {
        return (
            <div className="p-4 text-center text-sm text-muted-foreground">
                No activities found.
            </div>
        );
    }

    return (
        <div className="p-4 dark:border-white dark:[&_.ant-timeline-item-tail]:border-l-2">
            <ScrollArea className="max-h-[300px]">
                <Timeline
                    items={timelineItems}
                    titleSpan="30%"
                    styles={timelineStyles}
                    variant="filled"
                />
            </ScrollArea>
        </div>
    );
}

// ============================================================================
// CHILD ASSET COLUMNS
// ============================================================================

function getChildColumns(): ColumnDef<ChildAsset>[] {
    return [
        {
            accessorKey: "serial_no",
            header: "Serial No",
            cell: ({ row }) => (
                <div className="text-xs">{row.original.serial_no || "-"}</div>
            ),
        },
        {
            accessorKey: "req_full_name",
            header: "Assigned To",
            cell: ({ row }) => (
                <div className="text-xs">
                    {row.original.req_full_name || "-"}
                </div>
            ),
        },
        {
            accessorKey: "current_status",
            header: "Current Status",
            cell: ({ row }) => (
                <Badge variant="outline" className="text-xs">
                    {row.original.current_status || "-"}
                </Badge>
            ),
        },
        {
            accessorKey: "asset_quantity",
            header: "Quantity",
            cell: ({ row }) => (
                <div className="text-xs tabular-nums">
                    {row.original.asset_quantity}
                </div>
            ),
            size: 80,
        },
        {
            accessorKey: "visit_id",
            header: "Visit ID",
            cell: ({ row }) => (
                <div className="text-xs tabular-nums">
                    {row.original.visit_id ?? "-"}
                </div>
            ),
            size: 90,
        },
        {
            accessorKey: "asset_location",
            header: "Location",
            cell: ({ row }) => (
                <div
                    className="text-xs max-w-[160px] truncate"
                    title={row.original.asset_location || "-"}
                >
                    {row.original.asset_location || "-"}
                </div>
            ),
            size: 160,
        },
        {
            id: "view_activity",
            header: "View Activity",
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={(e) => {
                        e.stopPropagation();
                        row.toggleExpanded();
                    }}
                    title={row.getIsExpanded() ? "Collapse" : "Expand"}
                >
                    <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                            row.getIsExpanded() ? "rotate-180" : ""
                        }`}
                    />
                </Button>
            ),
            enableSorting: false,
            size: 80,
        },
    ];
}

// ============================================================================
// DRAWER PROPS
// ============================================================================

interface ConsumableDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stock: AssetStock | null;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ConsumableDrawer({
    open,
    onOpenChange,
    stock,
}: ConsumableDrawerProps) {
    const childAssets: ChildAsset[] = stock?.inv_asset?.child_assets || [];

    const columns = React.useMemo(() => getChildColumns(), []);
    const [expanded, setExpanded] = React.useState<ExpandedState>({});

    // Reset expansion when stock changes
    React.useEffect(() => {
        setExpanded({});
    }, [stock]);

    const table = useReactTable({
        data: childAssets,
        columns,
        onExpandedChange: setExpanded,
        getCoreRowModel: getCoreRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getRowCanExpand: () => true,
        state: { expanded },
    });

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent>
                <div className="mx-auto w-full max-w-5xl">
                    <DrawerHeader>
                        <DrawerTitle>
                            Child Assets — {stock?.inv_asset?.name || ""}
                        </DrawerTitle>
                        <DrawerDescription>
                            Serial No: {stock?.inv_asset?.serial_no || "-"} |
                            Code: {stock?.inv_asset?.asset_code || "-"} |
                            Total Qty: {stock?.inv_asset?.asset_quantity ?? 0} |
                            Available Qty:{" "}
                            {stock?.inv_asset?.available_quantity ?? 0}
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className="px-4 pb-4 max-h-[55vh] overflow-y-auto">
                        {childAssets.length > 0 ? (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        {table
                                            .getHeaderGroups()
                                            .map((hg) => (
                                                <TableRow key={hg.id}>
                                                    {hg.headers.map(
                                                        (header) => (
                                                            <TableHead
                                                                key={
                                                                    header.id
                                                                }
                                                                className="bg-muted/50 text-xs border-r last:border-r-0"
                                                            >
                                                                {header.isPlaceholder
                                                                    ? null
                                                                    : flexRender(
                                                                          header
                                                                              .column
                                                                              .columnDef
                                                                              .header,
                                                                          header.getContext()
                                                                      )}
                                                            </TableHead>
                                                        )
                                                    )}
                                                </TableRow>
                                            ))}
                                    </TableHeader>
                                    <TableBody>
                                        {table.getRowModel().rows.map(
                                            (row) => (
                                                <React.Fragment key={row.id}>
                                                    <TableRow className="hover:bg-muted/50 transition-colors">
                                                        {row
                                                            .getVisibleCells()
                                                            .map((cell) => (
                                                                <TableCell
                                                                    key={
                                                                        cell.id
                                                                    }
                                                                    className="py-2 border-r last:border-r-0"
                                                                >
                                                                    {flexRender(
                                                                        cell
                                                                            .column
                                                                            .columnDef
                                                                            .cell,
                                                                        cell.getContext()
                                                                    )}
                                                                </TableCell>
                                                            ))}
                                                    </TableRow>
                                                    {/* Expanded: Activity Timeline */}
                                                    {row.getIsExpanded() && (
                                                        <TableRow>
                                                            <TableCell
                                                                colSpan={
                                                                    row.getVisibleCells()
                                                                        .length
                                                                }
                                                                className="p-0 bg-muted/20"
                                                            >
                                                                <ChildActivityTimeline
                                                                    serialNo={
                                                                        row
                                                                            .original
                                                                            .serial_no
                                                                    }
                                                                />
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </React.Fragment>
                                            )
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-32 rounded-md border">
                                <p className="text-sm text-muted-foreground">
                                    No child assets available for this item.
                                </p>
                            </div>
                        )}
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
