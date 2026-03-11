"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { ResourcesView } from "./components/views/resources-view";

export default function ResourcesPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call resources APIs here
    }, []);

    return (
        <PageLayout section="resources" page="resources" onAction={() => {}}>
            <ResourcesView />
        </PageLayout>
    );
}