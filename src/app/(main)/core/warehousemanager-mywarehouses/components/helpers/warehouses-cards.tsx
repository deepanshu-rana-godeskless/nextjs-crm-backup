"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Package, TrendingUp, ArrowLeftRight } from "lucide-react";
import { useEffect, useState } from "react";
import { WarehouseDetails, WarehousesListResponse, WarehouseStockSummary } from "../../types/warehousemanager-mywarehouses";
import { Skeleton } from "@/components/ui/skeleton";
import { WarehouseStockDrawer } from "./warehouse-stocks-drawer";
import { WarehouseCard } from "./warehouse-card";

interface WarehousesCardsProps {
    warehouseData: WarehousesListResponse;
    warehousesStockData: WarehouseStockSummary;
    isLoading?: boolean;
}

export function WarehousesCards({
    warehouseData,
    warehousesStockData,
    isLoading = false,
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
            icon: Package,
            iconBg: "bg-blue-100 dark:bg-blue-900/40",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            label: "Total Available Stock",
            value: summary?.total_in_stock ?? 0,
            icon: TrendingUp,
            iconBg: "bg-green-100 dark:bg-green-900/40",
            iconColor: "text-green-600 dark:text-green-400",
        },
        {
            label: "Active Transfers",
            value: summary?.total_in_transit ?? 0,
            icon: ArrowLeftRight,
            iconBg: "bg-orange-100 dark:bg-orange-900/40",
            iconColor: "text-orange-600 dark:text-orange-400",
        }
    ];

    const openAssetList = (warehouse: WarehouseDetails) => {
        setShowAgentsDrawer(true);
        setSelectedWarehouseDetails(warehouse);
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i} className="rounded-2xl shadow-sm p-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-8 w-16" />
                                </div>
                                <Skeleton className="h-12 w-12 rounded-xl" />
                            </div>
                        </Card>
                    ))
                    : stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={index} className="rounded-2xl shadow-sm p-0">
                                <CardContent className="flex items-center justify-between p-6">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            {stat.label}
                                        </p>
                                        <p className="text-2xl font-bold">{stat.value}</p>
                                    </div>
                                    <div className={`p-3 rounded-xl ${stat.iconBg}`}>
                                        <Icon className={`w-7 h-7 ${stat.iconColor}`} />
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
                        <Card key={i} className="rounded-2xl shadow-sm p-6 space-y-4">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-2 w-full" />
                            <div className="flex justify-between">
                                <Skeleton className="h-8 w-20" />
                                <Skeleton className="h-8 w-20" />
                            </div>
                            <Skeleton className="h-10 w-full rounded-xl" />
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
