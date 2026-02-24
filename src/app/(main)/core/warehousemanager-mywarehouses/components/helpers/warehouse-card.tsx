"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Warehouse, MapPin, ChevronUp, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { WarehouseDetails } from "../../types/warehousemanager-mywarehouses";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

interface WarehouseCardProps {
    index: number;
    warehouse: WarehouseDetails;
    isLoading?: boolean;
    selectedWarehouse: (warehouse: WarehouseDetails) => void
}

export function WarehouseCard({
    index,
    warehouse,
    selectedWarehouse
}: WarehouseCardProps) {
    const firstManager = warehouse.managers[0];
    const remainingCount = warehouse.managers.length - 1;

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase();
    }

    return (
        <Card key={index} className="rounded-2xl shadow-sm gap-0">
            <CardHeader className={`flex flex-row items-start justify-between space-y-0 ${warehouse.managers.length == 0 && 'mb-2'}`}>
                <div className="flex items-start justify-between w-full">
                    <div className="flex gap-2">
                        <Badge variant="outline"
                            className="rounded-full px-3 py-1 text-xs font-medium text-blue-700 border-blue-500 bg-blue-50"
                        >
                            {warehouse.resource_id}
                        </Badge>
                    </div>

                    {warehouse.managers.length > 0 && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <div className="flex items-center gap-1 cursor-pointer">
                                    <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center text-white font-semibold text-sm">
                                        {getInitials(firstManager.manager_name)}
                                        {remainingCount > 0 && (
                                            <span className="text-xs font-medium">
                                                +{remainingCount}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </PopoverTrigger>

                            <PopoverContent className="w-56">
                                <div className="space-y-2">
                                    <p className="text-sm font-semibold">Warehouse Managers</p>
                                    <div className="space-y-1">
                                        {warehouse.managers.map((manager, index) => (
                                            <div
                                                key={manager.manager_id}
                                                className="text-sm text-muted-foreground flex gap-2"
                                            >
                                                <span className="w-5 text-right">{index + 1})</span>
                                                <span className="capitalize">{manager.manager_name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 space-y-4">
                <div className="!mb-0">
                    <h3 className="text-lg font-semibold capitalize flex items-center gap-2"><Warehouse className="w-4 h-4" />{warehouse.warehouse_name}</h3>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <MapPin className="w-4 h-4" />
                        <span>{warehouse.location}</span>
                    </div>
                </div>

                <div className="space-y-2 mt-1">
                    <div className="flex justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">
                                Stock Availability
                            </span>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Info className="w-4 h-4" />
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Percentage of items currently available vs total.</TooltipContent>
                            </Tooltip>
                        </div>
                        <span className="font-medium">{warehouse.stockPercent}%</span>
                    </div>

                    <Progress value={warehouse.stockPercent} />

                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{warehouse.in_stock} in stock</span>
                        <span>{warehouse.total_stock} total</span>
                    </div>
                </div>

                <div className="border-t pt-4 flex justify-between text-sm !mb-0">
                    <div>
                        <p className="text-muted-foreground">Active Transfers</p>
                        <p className="font-semibold">{warehouse.in_transit_count}</p>
                    </div>
                </div>

                <div className="flex gap-3 pt-2 justify-center mt-auto">
                    <Button variant="outline" className="flex items-center gap-1 rounded-xl !px-6 cursor-pointer" onClick={() => selectedWarehouse(warehouse)}>
                        Stock Details <ChevronUp className="w-3 h-3" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
