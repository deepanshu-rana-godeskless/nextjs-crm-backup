"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { InventoryView } from "./components/views/inventory-view";

export default function InventoryPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call inventory APIs here
    }, []);

    return (
        <PageLayout section="inventory" page="inventory" onAction={() => {}}>
            <InventoryView />
        </PageLayout>
    );
}