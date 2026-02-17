"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { DistributionInventoryView } from "./components/views/distribution-inventory-view";

export default function DistributionInventoryPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call distribution inventory APIs here
    }, []);

    return <DistributionInventoryView />;
}