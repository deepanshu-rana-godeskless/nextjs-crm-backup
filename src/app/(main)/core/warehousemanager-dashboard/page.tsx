"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { WarehouseManagerDashboardView } from "./components/views/warehouse-dashboard-view";

export default function WarehouseManagerDashboardPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call WM-specific dashboard APIs here
    }, []);

    return <WarehouseManagerDashboardView />;
}
