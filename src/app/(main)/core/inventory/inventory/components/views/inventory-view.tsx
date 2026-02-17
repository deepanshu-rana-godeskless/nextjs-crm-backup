"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Archive, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function InventoryView() {
    return (
        <>
            {/* Search and Filters */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search inventory..."
                        className="pl-9"
                    />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Archive className="h-5 w-5" />
                        Inventory Items
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Inventory management interface will be implemented here.
                    </p>
                </CardContent>
            </Card>
        </>
    );
}