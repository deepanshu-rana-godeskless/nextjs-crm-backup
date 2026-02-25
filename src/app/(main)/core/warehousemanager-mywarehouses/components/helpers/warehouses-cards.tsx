"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeftRight, Boxes, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { WarehouseDetails, WarehousesListResponse, WarehouseStockSummary } from "../../types/warehousemanager-mywarehouses";
import { Skeleton } from "@/components/ui/skeleton";
import { WarehouseStockDrawer } from "./warehouse-stocks-drawer";
import { WarehouseCard } from "./warehouse-card";

interface WarehousesCardsProps {
    warehouseData: WarehousesListResponse;
    warehousesStockData: WarehouseStockSummary;
    isLoading?: boolean;
    scope?: string;
}

export function WarehousesCards({
    warehouseData,
    warehousesStockData,
    isLoading = false,
    scope = 'my'
}: WarehousesCardsProps) {
    const [warehouses, setWarehouses] = useState<WarehouseDetails[]>(warehouseData?.data?.[0]?.results || []);
    const [summary, setSummary] = useState<WarehouseStockSummary | null>(null);
    const [showAgentsDrawer, setShowAgentsDrawer] = useState(false);
    const [selectedWarehouseDetails, setSelectedWarehouseDetails] = useState<WarehouseDetails | null>(null);

    useEffect(() => {
        setWarehouses(warehouseData?.data?.[0]?.results);
        setSummary(warehousesStockData);
    }, [warehouseData, warehousesStockData]);

    const stats = [
        {
            label: "Total Stock",
            value: summary?.total_total_stock ?? 0,
            icon: Boxes,
            subtitleAll: "Across all warehouses",
            subtitle: "Across your assigned warehouses"
        },
        {
            label: "Total Available Stock",
            value: summary?.total_in_stock ?? 0,
            icon: CheckCircle2,
            subtitle: 'Ready for allocation'
        },
        {
            label: "Active Transfers",
            value: summary?.total_in_transit ?? 0,
            icon: ArrowLeftRight,
            subtitle: 'Currently in transit'
        }
    ];

    const openAssetList = (warehouse: WarehouseDetails) => {
        setShowAgentsDrawer(true);
        setSelectedWarehouseDetails(warehouse);
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
                {isLoading
                    ? Array.from({ length: 3 }).map((_, i) => (
                        <Card className="rounded-2xl shadow-sm p-0">
                            <CardContent className="flex items-center justify-between p-5">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-28" />
                                    <Skeleton className="h-7 w-16" />
                                    <Skeleton className="h-3 w-40" />
                                </div>
                                <Skeleton className="w-10 h-10 rounded-lg" />
                            </CardContent>
                        </Card>
                    ))
                    : stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={index} className="rounded-2xl shadow-sm p-0">
                                <CardContent className="flex items-center justify-between p-5">
                                    <div>
                                        <p className="text-md text-muted-foreground font-medium">
                                            {stat.label}
                                        </p>
                                        <p className="text-2xl font-bold">{stat.value}</p>
                                        <p className="text-xs text-muted-foreground">{scope === 'all' && stat.subtitleAll ? stat.subtitleAll : stat.subtitle}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Icon className="w-5 h-5 text-primary" />
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
            </div>

            {/* Warehouses */}
            <div className="grid gap-6 lg:grid-cols-3">
                {isLoading
                    ? Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="rounded-2xl shadow-sm gap-0">
                            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                                <div className="flex items-start justify-between w-full">
                                    <Skeleton className="h-6 w-20 rounded-full" />
                                    <Skeleton className="w-12 h-12 rounded-full" />
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col flex-1 space-y-4">
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-40" />
                                    <Skeleton className="h-4 w-56" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <Skeleton className="h-4 w-36" />
                                        <Skeleton className="h-4 w-10" />
                                    </div>
                                    <Skeleton className="h-2 w-full rounded-full" />
                                    <div className="flex justify-between">
                                        <Skeleton className="h-3 w-20" />
                                        <Skeleton className="h-3 w-16" />
                                    </div>
                                </div>
                                <div className="border-t pt-4">
                                    <Skeleton className="h-3 w-28 mb-2" />
                                    <Skeleton className="h-5 w-8" />
                                </div>
                                <div className="flex justify-center mt-auto pt-2">
                                    <Skeleton className="h-9 w-36 rounded-xl" />
                                </div>
                            </CardContent>
                        </Card>
                    ))
                    : warehouses?.map((wh) => (
                        <WarehouseCard
                            key={wh.warehouse_id}
                            index={wh.warehouse_id}
                            warehouse={wh}
                            selectedWarehouse={openAssetList} />
                    ))}
            </div>
            <WarehouseStockDrawer
                open={showAgentsDrawer}
                warehouseDetails={selectedWarehouseDetails}
                onClose={() => setShowAgentsDrawer(false)}
            />
        </div>
    );
}
