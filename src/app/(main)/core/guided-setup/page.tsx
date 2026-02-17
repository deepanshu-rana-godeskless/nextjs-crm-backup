"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { GuidedSetupView } from "./components/views/guided-setup-view";

export default function GuidedSetupPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call guided setup APIs here
    }, []);

    return <GuidedSetupView />;
}