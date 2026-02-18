"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { ResourceTypeView } from "./components/views/resource-type-view";

export default function ResourceTypePage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call resource type APIs here
    }, []);

    return (
        <PageLayout section="resources" page="type" onAction={() => {}}>
            <ResourceTypeView />
        </PageLayout>
    );
}