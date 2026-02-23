"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WarehouseStockSummary } from "../../types/warehousemanager-mywarehouses";

interface WarehousesHeaderProps {
    scope: string;
    onScopeChange?: (scope: string) => void;
    warehousesCountData: WarehouseStockSummary
}

export function WarehousesHeader({
    scope,
    onScopeChange,
    warehousesCountData
}: WarehousesHeaderProps) {

    return (
        <div className="flex justify-between mb-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Warehouses</h1>
                <p className="text-muted-foreground">
                    View and manage warehouses assigned to you. Monitor inventory levels and distribution status.
                </p>
            </div>
            <div className="overflow-x-auto whitespace-nowrap">
                <Tabs value={scope} onValueChange={onScopeChange}>
                    <TabsList className="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
                        <TabsTrigger
                            value="all"
                            className="flex items-center gap-1 px-8 py-2 data-[state=active]:bg-background data-[state=active]:text-foreground cursor-pointer"
                        >
                            All ({warehousesCountData.all_warehouse_count})
                        </TabsTrigger>
                        <TabsTrigger
                            value="my"
                            className="flex items-center gap-1 px-8 py-2 data-[state=active]:bg-background data-[state=active]:text-foreground cursor-pointer"
                        >
                            My ({warehousesCountData.my_warehouse_count})
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
        </div>
    );
}