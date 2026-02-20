"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { AssetsView } from "./components/views/assets-view";

export default function AssetsPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call assets APIs here
    }, []);

    return (
        <PageLayout section="inventory" page="assets" onAction={() => {}}>
            <AssetsView />
        </PageLayout>
    );
}