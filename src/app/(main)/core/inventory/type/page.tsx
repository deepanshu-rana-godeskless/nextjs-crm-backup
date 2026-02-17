"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { InventoryTypeView } from "./components/views/inventory-type-view";

export default function InventoryTypePage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call inventory type APIs here
    }, []);

    return <InventoryTypeView />;
}