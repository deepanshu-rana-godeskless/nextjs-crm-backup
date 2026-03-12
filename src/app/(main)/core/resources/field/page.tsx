"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { FieldResourcesView } from "./components/views/field-resources-view";

export default function FieldResourcesPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call field resources APIs here
    }, []);

    return (
        <PageLayout section="resources" page="field" onAction={() => {}}>
            <FieldResourcesView />
        </PageLayout>
    );
}