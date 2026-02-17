"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { AssetsView } from "./components/views/assets-view";

export default function AssetsPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call assets APIs here
    }, []);

    return <AssetsView />;
}