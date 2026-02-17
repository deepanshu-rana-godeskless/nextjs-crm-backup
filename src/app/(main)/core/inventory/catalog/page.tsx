"use client";

import { useEffect } from "react";
import { authUtils } from "@/lib/auth-utils";
import { PageLayout } from "@/components/asset-management-page-layout/page-layout";
import { ProductCatalogView } from "./components/views/product-catalog-view";

export default function ProductCatalogPage() {
    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call product catalog APIs here
    }, []);

    return (
        <PageLayout section="inventory" page="catalog" onAction={() => {}}>
            <ProductCatalogView />
        </PageLayout>
    );
}