"use client";

import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { ResourceInventoryView } from "./components/views/resource-inventory-view";

export default function ResourceInventoryPage() {
    return (
        <PageLayout section="resources" page="inventory" onAction={() => {}}>
            <ResourceInventoryView />
        </PageLayout>
    );
}