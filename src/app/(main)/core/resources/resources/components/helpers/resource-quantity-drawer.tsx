"use client";

import React from "react";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerFooter,
    DrawerClose,
} from "@/components/ui/drawer";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Resource } from "../../types/resources";

interface Props {
    open: boolean;
    onClose: () => void;
    resource?: Resource | null;
}

export const ResourceQuantityDrawer: React.FC<Props> = ({
    open,
    onClose,
    resource,
}) => {
    if (!resource) return null;

    const assets = resource.asset_quantity || [];
    return (
        <Drawer open={open} onOpenChange={onClose}>
            <DrawerContent
                className="
                    !w-screen
                    max-w-none
                    left-0 right-0
                    mx-0
                    my-0
                    rounded-none
                    flex flex-col
                    max-h-[85vh]
                    "
            >
                {/* Header */}
                <DrawerHeader className="border-b">
                    <DrawerTitle className="text-xl font-semibold">
                        {resource.name}
                        <span className="text-muted-foreground text-sm ml-2">
                            (Total Items: {assets.length})
                        </span>
                    </DrawerTitle>
                </DrawerHeader>

                {/* Body */}
                <div className="p-6 overflow-auto">
                    <div className="border rounded-md">

                        {assets.length === 0 ? (
                            <p className="text-muted-foreground text-center py-10">
                                No Stocks available.
                            </p>
                        ) : (
                            <Table className=" w-full">
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead className="w-[60px]">No.</TableHead>
                                        <TableHead className="w-[220px]">Serial No.</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead className="w-[140px]">Status</TableHead>
                                        <TableHead className="w-[160px]">Inventory Type</TableHead>
                                        <TableHead className="w-[160px]">Asset Code</TableHead>
                                        <TableHead className="w-[160px]">Location</TableHead>
                                        <TableHead className="w-[100px] text-center">
                                            Quantity
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {assets.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{index + 1}</TableCell>

                                            <TableCell className="whitespace-nowrap">
                                                {item.serial_no}
                                            </TableCell>


                                            <TableCell className="whitespace-normal break-words">
                                                {item.name}
                                            </TableCell>


                                            <TableCell>{item.status}</TableCell>

                                            <TableCell>{item.category}</TableCell>
                                            <TableCell>{item.asset_code}</TableCell>
                                            <TableCell>{resource.location_detail.name || "-"}</TableCell>

                                            <TableCell className="text-center">
                                                {item.quantity || "-"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <DrawerFooter className="border-t">
                    <DrawerClose asChild>

                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};
