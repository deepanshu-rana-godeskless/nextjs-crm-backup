"use client";

import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { InventoryView } from "./components/views/inventory-view";

export default function InventoryPage() {
    return (
        <PageLayout section="inventory" page="inventory" onAction={() => {}}>
            <InventoryView />
        </PageLayout>
    );
}