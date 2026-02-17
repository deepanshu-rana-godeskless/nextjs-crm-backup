"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { DistributionMapView } from "./components/views/distribution-map-view";

export default function DistributionMapPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call distribution map APIs here
    }, []);

    return <DistributionMapView />;
}