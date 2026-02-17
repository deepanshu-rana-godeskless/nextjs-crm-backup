"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { InventoryView } from "./components/views/inventory-view";

export default function InventoryPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call inventory APIs here
    }, []);

    return <InventoryView />;
}