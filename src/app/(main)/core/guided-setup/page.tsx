"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { GuidedSetupView } from "./components/views/guided-setup-view";

export default function GuidedSetupPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call guided setup APIs here
    }, []);

    return (
        <PageLayout section="guided-setup" onAction={() => {}}>
            <GuidedSetupView />
        </PageLayout>
    );
}