"use client";
import * as React from "react";
import { GripVertical, EyeOff, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface ShowColumnsDropdownProps {
    table: any;
}

export function ShowColumnsDropdown({ table }: ShowColumnsDropdownProps) {
    // Always use latest columns from table instance
    const getColumns = () => table.getAllLeafColumns();
    const [dragIndex, setDragIndex] = React.useState<number | null>(null);
    const [order, setOrder] = React.useState<string[]>(getColumns().map((col: any) => col.id));
    // Force re-render when column visibility changes
    const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

    // Update order state whenever columns or their visibility change
    React.useEffect(() => {
        setOrder(getColumns().map((col: any) => col.id));
    }, [table, table.getAllLeafColumns().length, ...getColumns().map((col: any) => col.getIsVisible())]);

    // Listen for visibility changes and force update
    React.useEffect(() => {
        const unsub = table?.on?.("columnVisibility", forceUpdate);
        return () => {
            if (unsub) unsub();
        };
    }, [table]);

    // Drag handlers
    const handleDragStart = (idx: number) => setDragIndex(idx);
    const handleDragEnter = (idx: number) => {
        if (dragIndex === null || dragIndex === idx) return;
        const newOrder = [...order];
        const [removed] = newOrder.splice(dragIndex, 1);
        newOrder.splice(idx, 0, removed);
        setOrder(newOrder);
        setDragIndex(idx);
    };
    const handleDragEnd = () => {
        // Reorder columns in table instance
        table.setColumnOrder(order);
        setDragIndex(null);
    };

    // Get display name from column header
    const getColumnDisplayName = (col: any) => {
        if (typeof col.columnDef?.header === "function") {
            // Try to render header function with dummy args
            try {
                const header = col.columnDef.header({ column: col });
                if (typeof header === "string") return header;
                if (header?.props?.title) return header.props.title;
            } catch { }
        }
        if (typeof col.columnDef?.header === "string") return col.columnDef.header;
        if (col.columnDef?.title) return col.columnDef.title;
        return col.id;
    };

    return (
        <div className="space-y-2">
            <div className="font-semibold text-sm mb-2">Show & Reorder Columns</div>
            <div className="flex flex-col gap-1">
                {order.map((colId: string, idx: number) => {
                    const col = getColumns().find((c: any) => c.id === colId);
                    if (!col) return null;
                    const canHide = col.getCanHide();
                    return (
                        <div
                            key={col.id}
                            className={cn(
                                "flex items-center gap-2 px-2 py-1 rounded cursor-move bg-muted/50 hover:bg-muted border",
                                dragIndex === idx && "ring-2 ring-primary"
                            )}
                            draggable
                            onDragStart={() => handleDragStart(idx)}
                            onDragEnter={() => handleDragEnter(idx)}
                            onDragEnd={handleDragEnd}
                        >
                            <GripVertical className="w-4 h-4 text-muted-foreground" />
                            {canHide ? (
                                <Checkbox
                                    checked={col.getIsVisible()}
                                    onCheckedChange={(checked) => {
                                        col.toggleVisibility(!!checked);
                                        forceUpdate();
                                    }}
                                    aria-label={`Toggle ${getColumnDisplayName(col)} column`}
                                />
                            ) : (
                                <span className="w-4 h-4" />
                            )}
                            <span className="flex-1 text-sm truncate">{getColumnDisplayName(col)}</span>
                            {/* Always show Eye for non-hideable columns, otherwise show/hide icon */}
                            {canHide ? (
                                col.getIsVisible() ? (
                                    <Eye className="w-4 h-4 text-primary" />
                                ) : (
                                    <EyeOff className="w-4 h-4 text-muted-foreground" />
                                )
                            ) : (
                                <Eye className="w-4 h-4 text-primary" />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
