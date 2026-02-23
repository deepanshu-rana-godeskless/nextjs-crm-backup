"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Warehouse, MapPin, ChevronUp } from "lucide-react";
import { WarehouseDetails } from "../../types/warehousemanager-mywarehouses";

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


    return (
        <Card key={index} className="rounded-2xl shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                    <CardTitle className="flex items-center gap-2 text-lg"><Warehouse className="w-4 h-4" />{warehouse.warehouse_name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{warehouse.resource_id}</p>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <span>{warehouse.location}</span>
                </div>

                <div className="flex justify-between text-sm gap-1">
                    <span className="text-muted-foreground">Manager:</span>
                    <span className="font-medium text-right">{warehouse.managers?.map((m: any) => m.manager_name).join(" | ")}</span>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                            Stock Availability
                        </span>
                        <span className="font-medium">{warehouse.stockPercent}%</span>
                    </div>

                    <Progress value={warehouse.stockPercent} />

                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{warehouse.in_stock} in stock</span>
                        <span>{warehouse.total_stock} total</span>
                    </div>
                </div>

                <div className="border-t pt-4 flex justify-between text-sm">
                    <div>
                        <p className="text-muted-foreground">Active Transfers</p>
                        <p className="font-semibold">{warehouse.in_transit_count}</p>
                    </div>
                </div>

                <div className="flex gap-3 pt-2">
                    <Button variant="outline" className="flex items-center gap-1 flex-1 rounded-xl cursor-pointer" onClick={() => selectedWarehouse(warehouse)}>
                        Stock Details <ChevronUp className="w-3 h-3" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
