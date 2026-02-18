"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { WarehouseResourcesView } from "./components/views/warehouse-resources-view";

export default function WarehouseResourcesPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call warehouse resources APIs here
    }, []);

    return (
        <PageLayout section="resources" page="warehouse" onAction={() => {}}>
            <WarehouseResourcesView />
        </PageLayout>
    );
}