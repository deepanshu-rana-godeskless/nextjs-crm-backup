"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Warehouse, MapPin } from "lucide-react";

/**
 * My Warehouses View
 * Main view component displaying the list of warehouses assigned to the warehouse manager.
 */
export function MyWarehousesView() {
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">My Warehouses</h1>
                <p className="text-muted-foreground">
                    View and manage warehouses assigned to you. Monitor inventory levels and distribution status.
                </p>
            </div>

            {/* Placeholder warehouse cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="border-dashed">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">No Warehouses Yet</CardTitle>
                        <Warehouse className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span>Warehouse data will appear here once connected to the API.</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
