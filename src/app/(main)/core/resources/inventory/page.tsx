"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { ResourceInventoryView } from "./components/views/resource-inventory-view";

export default function ResourceInventoryPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call resource inventory APIs here
    }, []);

    return (
        <PageLayout section="resources" page="inventory" onAction={() => {}}>
            <ResourceInventoryView />
        </PageLayout>
    );
}