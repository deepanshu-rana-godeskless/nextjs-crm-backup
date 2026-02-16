"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { MyWarehousesView } from "./components/views/my-warehouses-view";

export default function WarehouseManagerMyWarehousesPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Fetch warehouses assigned to the logged-in warehouse manager
    }, []);

    return <MyWarehousesView />;
}
