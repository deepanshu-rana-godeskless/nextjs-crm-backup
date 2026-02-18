"use client";

import * as React from "react";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { getProductAssetDetails } from "../../services/index";
import { ProductDetailsDataTable } from "./product-details-data-table";
import type {
    ProductCatalogItem,
    ProductAssetDetail,
} from "../../types/product-catalog";

interface ProductDetailDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: ProductCatalogItem | null;
}

export function ProductDetailDrawer({
    open,
    onOpenChange,
    product,
}: ProductDetailDrawerProps) {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [details, setDetails] = React.useState<ProductAssetDetail[]>([]);
    const [loading, setLoading] = React.useState(false);

    // ========================================================================
    // PAGINATION STATES
    // ========================================================================

    const [currentPage, setCurrentPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);
    const [totalCount, setTotalCount] = React.useState(0);

    // ========================================================================
    // FETCH PRODUCT ASSET DETAILS
    // ========================================================================

    const fetchDetails = React.useCallback(
        async (productId: number, page: number = 1) => {
            setLoading(true);
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    throw new Error("No access token found");
                }

                const res = await getProductAssetDetails(token, productId, page);

                if (res.status && res.data?.[0]) {
                    const listData = res.data[0];
                    setDetails(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                    setCurrentPage(page);
                } else {
                    setDetails([]);
                    setTotalPages(1);
                    setTotalCount(0);
                }
            } catch (err: any) {
                console.error("Failed to fetch product asset details:", err);
                toast.error(err.message || "Failed to fetch product details");
                setDetails([]);
            } finally {
                setLoading(false);
            }
        },
        []
    );

    // ========================================================================
    // FETCH ON OPEN
    // ========================================================================

    React.useEffect(() => {
        if (open && product) {
            setCurrentPage(1);
            setDetails([]);
            fetchDetails(product.id, 1);
        }
    }, [open, product, fetchDetails]);

    // ========================================================================
    // PAGINATION HANDLER
    // ========================================================================

    const handlePageChange = (page: number) => {
        if (product) {
            fetchDetails(product.id, page);
        }
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange} direction="bottom">
            <DrawerContent className="h-[70vh] max-h-[70vh] rounded-t-lg">
                <DrawerHeader className="border-b px-6 py-3">
                    <DrawerTitle>View Product Details</DrawerTitle>
                </DrawerHeader>

                <div className="flex-1 overflow-auto p-4 space-y-4">
                    {/* Product Summary Banner */}
                    {product && (
                        <div className="border rounded-lg overflow-hidden">
                            <div className="flex">
                                {/* Accent left border using foreground color */}
                                <div className="w-1 bg-foreground shrink-0" />
                                <div className="flex-1 p-4 bg-muted/30">
                                    <p className="text-sm font-semibold text-foreground mb-3">
                                        Product Summary
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Product ID:
                                            </p>
                                            <p className="text-sm font-medium text-foreground">
                                                {product.id}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Product Name:
                                            </p>
                                            <p className="text-sm font-medium text-foreground">
                                                {product.product_name}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Inventory Type:
                                            </p>
                                            <p className="text-sm font-medium text-foreground">
                                                {product.inv_asset_type__name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <div className="flex flex-col space-y-4">
                    <span className="text-md font-semibold text-foreground tracking-tight mb-4">Asset Details</span>
                    {/* Product Asset Details Data Table */}
                    {loading ? (
                        <div className="flex justify-center items-center h-32">
                            <Spinner />
                        </div>
                    ) : (
                        <ProductDetailsDataTable
                            data={details}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalCount={totalCount}
                            loading={false}
                            onPageChange={handlePageChange}
                        />
                    )}
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
