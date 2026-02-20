"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Package, Warehouse, TrendingUp, MapPin, ArrowLeftRight, UserCheck, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import { WarehouseDetails, WarehousesListResponse, WarehouseStockSummary } from "../../types/warehousemanager-mywarehouses";
import { WarehouseStockDrawer } from "./warehouse-stocks-drawer";
import { Skeleton } from "@/components/ui/skeleton";

interface WarehousesViewProps {
    warehouseData: WarehousesListResponse;
    warehousesStockData: WarehouseStockSummary;
    isLoading?: boolean;
}

/**
 * My Warehouses View
 * Main view component displaying the list of warehouses assigned to the warehouse manager.
 */
export function MyWarehousesView({
    warehouseData,
    warehousesStockData,
    isLoading = false,
}: WarehousesViewProps) {
    const [warehouses, setWarehouses] = useState<WarehouseDetails[]>(warehouseData?.data?.[0]?.results || []);
    const [summary, setSummary] = useState<WarehouseStockSummary | null>(null);
    const [showAgentsDrawer, setShowAgentsDrawer] = useState(false);
    const [selectedWarehouseDetails, setSelectedWarehouseDetails] = useState<WarehouseDetails | null>(null);

    useEffect(() => {
        setWarehouses(warehouseData?.data?.[0]?.results);
        setSummary(warehousesStockData);
    }, [warehouseData]);

    const stats = [
        {
            label: "Total Stock",
            value: summary?.total_total_stock ?? 0,
            icon: Package,
            iconBg: "bg-blue-100 dark:bg-blue-900/40",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            label: "Total Current Stock",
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
        // {
        //     label: "Deployed Assets",
        //     value: "14,900",
        //     icon: UserCheck,
        //     iconBg: "bg-purple-100 dark:bg-purple-900/40",
        //     iconColor: "text-purple-600 dark:text-purple-400",
        // },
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
                    : warehouses?.map((wh, index) => (
                        <Card key={index} className="rounded-2xl shadow-sm">
                            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                                <div>
                                    <CardTitle className="flex items-center gap-2 text-lg"><Warehouse className="w-4 h-4" />{wh.warehouse_name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">{wh.resource_id}</p>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <MapPin className="w-4 h-4 mt-0.5" />
                                    <span>{wh.location}</span>
                                </div>

                                <div className="flex justify-between text-sm gap-1">
                                    <span className="text-muted-foreground">Manager:</span>
                                    <span className="font-medium text-right">{wh.managers?.map((m: any) => m.manager_name).join(" | ")}</span>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Stock Availability
                                        </span>
                                        <span className="font-medium">{wh.stockPercent}%</span>
                                    </div>

                                    <Progress value={wh.stockPercent} />

                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>{wh.in_stock} in stock</span>
                                        <span>{wh.total_stock} total</span>
                                    </div>
                                </div>

                                <div className="border-t pt-4 flex justify-between text-sm">
                                    {/* <div>
                                        <p className="text-muted-foreground">Deployed Assets</p>
                                        <p className="font-semibold">{wh.totalAssets}</p>
                                    </div> */}
                                    <div>
                                        <p className="text-muted-foreground">Active Transfers</p>
                                        <p className="font-semibold">{wh.in_transit_count}</p>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <Button variant="outline" className="flex items-center gap-1 flex-1 rounded-xl cursor-pointer" onClick={() => openAssetList(wh)}>
                                        Stock Details <ChevronUp className="w-3 h-3" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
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
