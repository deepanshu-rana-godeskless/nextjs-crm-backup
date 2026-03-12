"use client";

import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { AssetsView } from "./components/views/assets-view";

export default function AssetsPage() {
    return (
        <PageLayout section="inventory" page="assets" onAction={() => {}}>
            <AssetsView />
        </PageLayout>
    );
}