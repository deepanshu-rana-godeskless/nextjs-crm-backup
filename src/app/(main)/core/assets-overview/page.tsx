"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { AssetsOverviewView } from "./components/views/assets-overview-view";

export default function AssetsOverviewPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call assets overview APIs here
    }, []);

    return <AssetsOverviewView />;
}