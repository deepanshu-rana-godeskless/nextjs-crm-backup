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
import type { InventoryItem, ChildAsset } from "../../types/inventory";

// ============================================================================
// PROPS
// ============================================================================

interface ChildAssetsDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    inventoryItem: InventoryItem | null;
}

// ============================================================================
// STATUS BADGE COLOR
// ============================================================================

function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
    switch (status?.toLowerCase()) {
        case "deployed":
            return "default";
        case "in transit":
            return "secondary";
        case "checked-in":
            return "outline";
        default:
            return "outline";
    }
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ChildAssetsDrawer({
    open,
    onOpenChange,
    inventoryItem,
}: ChildAssetsDrawerProps) {
    const childAssets: ChildAsset[] = inventoryItem?.child_assets || [];

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent>
                <div className="mx-auto w-full max-w-4xl">
                    <DrawerHeader>
                        <DrawerTitle>
                            Child Assets — {inventoryItem?.name || ""}
                        </DrawerTitle>
                        <DrawerDescription>
                            Serial No: {inventoryItem?.serial_no || "-"} | Asset Code:{" "}
                            {inventoryItem?.asset_code || "-"} | Total Qty:{" "}
                            {inventoryItem?.asset_quantity ?? 0} | Available Qty:{" "}
                            {inventoryItem?.available_quantity ?? 0}
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className="px-4 pb-4 max-h-[50vh] overflow-y-auto">
                        {childAssets.length > 0 ? (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Serial Number</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Assigned To</TableHead>
                                            <TableHead>Quantity</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>Visit ID</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {childAssets.map((child, index) => (
                                            <TableRow key={`${child.serial_no}-${child.visit_id}-${index}`}>
                                                <TableCell className="text-sm">
                                                    {child.serial_no || "-"}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusVariant(child.current_status)}>
                                                        {child.current_status || "-"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {child.req_full_name || "-"}
                                                </TableCell>
                                                <TableCell className="text-sm tabular-nums">
                                                    {child.asset_quantity}
                                                </TableCell>
                                                <TableCell className="text-sm max-w-[200px] truncate" title={child.asset_location}>
                                                    {child.asset_location || "-"}
                                                </TableCell>
                                                <TableCell className="text-sm tabular-nums">
                                                    {child.visit_id ?? "-"}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-32 rounded-md border">
                                <p className="text-sm text-muted-foreground">
                                    No child assets available for this inventory item.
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
