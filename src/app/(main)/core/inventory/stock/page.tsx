"use client";

import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { StockView } from "./components/views/stock-view";

export default function StockPage() {
    return (
        <PageLayout section="inventory" page="stock" onAction={() => {}}>
            <StockView />
        </PageLayout>
    );
}