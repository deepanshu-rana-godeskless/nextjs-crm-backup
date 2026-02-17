"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { StockView } from "./components/views/stock-view";

export default function StockPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call stock APIs here
    }, []);

    return <StockView />;
}