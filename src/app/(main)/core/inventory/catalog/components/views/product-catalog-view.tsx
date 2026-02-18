"use client";

import * as React from "react";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";
import { ProductCatalogHeader } from "../helpers/product-catalog-header";
import { ProductCatalogDataTable } from "../helpers/product-catalog-data-table";
import { AddProductCatalogDialog } from "../helpers/add-product-catalog-dialog";
import { ProductDetailDrawer } from "../helpers/product-detail-drawer";
import {
    getUserAccessPermissions,
    getProductCatalogList,
    mutateProductCatalog,
} from "../../services/index";
import { getWarehouseManagerStatus } from "../../lib/product-catalog-utils";
import type {
    ProductCatalogItem,
    DeleteProductCatalogPayload,
} from "../../types/product-catalog";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ProductCatalogView() {
    // ========================================================================
    // DATA STATES
    // ========================================================================

    const [products, setProducts] = React.useState<ProductCatalogItem[]>([]);

    // ========================================================================
    // LOADING & ERROR STATES
    // ========================================================================

    const [loading, setLoading] = React.useState(true);
    const [loadingPermissions, setLoadingPermissions] = React.useState(true);

    // ========================================================================
    // PAGINATION STATES
    // ========================================================================

    const [currentPage, setCurrentPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);
    const [totalCount, setTotalCount] = React.useState(0);

    // ========================================================================
    // PERMISSION STATES
    // ========================================================================

    const [invThirdPartySync, setInvThirdPartySync] = React.useState(false);
    const [isWarehouseManager, setIsWarehouseManager] = React.useState(false);

    // ========================================================================
    // DIALOG STATES (Add/Edit)
    // ========================================================================

    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [dialogMode, setDialogMode] = React.useState<"add" | "edit">("add");
    const [editingItem, setEditingItem] = React.useState<ProductCatalogItem | null>(null);

    // ========================================================================
    // DELETE CONFIRMATION STATES
    // ========================================================================

    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [deletingItem, setDeletingItem] = React.useState<ProductCatalogItem | null>(null);
    const [isDeleting, setIsDeleting] = React.useState(false);

    // ========================================================================
    // DRAWER STATES (Product Details)
    // ========================================================================

    const [drawerOpen, setDrawerOpen] = React.useState(false);
    const [selectedProduct, setSelectedProduct] = React.useState<ProductCatalogItem | null>(null);

    // ========================================================================
    // LIFECYCLE: FETCH PERMISSIONS & INITIAL DATA
    // ========================================================================

    React.useEffect(() => {
        const initialize = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    toast.error("No access token found");
                    setLoading(false);
                    setLoadingPermissions(false);
                    return;
                }

                // === FETCH PERMISSIONS ===
                try {
                    const permissionsRes = await getUserAccessPermissions(token);
                    if (permissionsRes.status && permissionsRes.data?.[0]) {
                        const invThirdParty = permissionsRes.data[0].inventory_third_party_sync ?? false;
                        setInvThirdPartySync(invThirdParty);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch permissions:", err);
                    toast.error("Failed to fetch user permissions");
                }

                // === GET WAREHOUSE MANAGER STATUS FROM COOKIES ===
                try {
                    const isWarehouse = getWarehouseManagerStatus();
                    setIsWarehouseManager(isWarehouse);
                } catch (err: any) {
                    console.error("Failed to determine warehouse manager status:", err);
                }

                setLoadingPermissions(false);

                // === FETCH INITIAL PRODUCT CATALOG LIST ===
                try {
                    const listRes = await getProductCatalogList(token, 1);
                    if (listRes.status && listRes.data?.[0]) {
                        const listData = listRes.data[0];
                        setProducts(listData.results || []);
                        setTotalPages(listData.total_pages || 1);
                        setTotalCount(listData.count || 0);
                        setCurrentPage(1);
                    }
                } catch (err: any) {
                    console.error("Failed to fetch product catalog:", err);
                    toast.error("Failed to fetch product catalog");
                }
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, []);

    // ========================================================================
    // FETCH PRODUCT CATALOG (with pagination)
    // ========================================================================

    const fetchProducts = React.useCallback(
        async (pageNum: number = 1, silent: boolean = false) => {
            try {
                if (!silent) {
                    setLoading(true);
                }

                const token = localStorage.getItem("token");
                if (!token) {
                    throw new Error("No access token found");
                }

                const listRes = await getProductCatalogList(token, pageNum);

                if (listRes.status && listRes.data?.[0]) {
                    const listData = listRes.data[0];
                    setProducts(listData.results || []);
                    setTotalPages(listData.total_pages || 1);
                    setTotalCount(listData.count || 0);
                    setCurrentPage(pageNum);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: any) {
                console.error("Failed to fetch product catalog:", err);
                if (!silent) {
                    toast.error(err.message || "Failed to fetch product catalog");
                }
            } finally {
                if (!silent) {
                    setLoading(false);
                }
            }
        },
        []
    );

    // ========================================================================
    // PAGINATION
    // ========================================================================

    const handlePageChange = async (pageNum: number) => {
        try {
            setLoading(true);
            await fetchProducts(pageNum);
        } catch (err: any) {
            console.error("Page change error:", err);
            toast.error(err.message || "Failed to change page");
        } finally {
            setLoading(false);
        }
    };

    // ========================================================================
    // DIALOG HANDLERS (Add / Edit)
    // ========================================================================

    const handleAddClick = () => {
        setDialogMode("add");
        setEditingItem(null);
        setDialogOpen(true);
    };

    const handleEditClick = (item: ProductCatalogItem) => {
        setDialogMode("edit");
        setEditingItem(item);
        setDialogOpen(true);
    };

    const handleDialogSuccess = async () => {
        // Silent refetch after create/update
        await fetchProducts(currentPage, true);
    };

    // ========================================================================
    // DELETE HANDLERS
    // ========================================================================

    const handleDeleteClick = (item: ProductCatalogItem) => {
        setDeletingItem(item);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deletingItem) return;

        setIsDeleting(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("No access token found");
            }

            const payload: DeleteProductCatalogPayload = {
                operation_type: "delete",
                product_catalog_id: deletingItem.id,
            };

            const response = await mutateProductCatalog(token, payload);

            if (!response.status) {
                throw new Error(
                    response.error?.detail ||
                    response.error?.message ||
                    "Failed to delete product"
                );
            }

            toast.success("Product deleted successfully");
            setDeleteDialogOpen(false);
            setDeletingItem(null);

            // Silent refetch
            await fetchProducts(currentPage, true);
        } catch (err: any) {
            console.error("Delete error:", err);
            toast.error(err.message || "Failed to delete product");
        } finally {
            setIsDeleting(false);
        }
    };

    // ========================================================================
    // ROW CLICK → DRAWER
    // ========================================================================

    const handleRowClick = (item: ProductCatalogItem) => {
        setSelectedProduct(item);
        setDrawerOpen(true);
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="w-full space-y-4">
            {/* HEADER */}
            <div className="w-full">
                <ProductCatalogHeader
                    onAddClick={handleAddClick}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                    isLoading={loading}
                />
            </div>

            {/* DATA TABLE */}
            <div className="w-full">
                <ProductCatalogDataTable
                    data={products}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    loading={loading || loadingPermissions}
                    onPageChange={handlePageChange}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                    onRowClick={handleRowClick}
                    invThirdPartySync={invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                />
            </div>

            {/* ADD/EDIT DIALOG */}
            <AddProductCatalogDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                mode={dialogMode}
                editData={editingItem}
                onSuccess={handleDialogSuccess}
            />

            {/* DELETE CONFIRMATION DIALOG */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <strong>{deletingItem?.product_name}</strong>? This action
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="sm:justify-between">
                        <AlertDialogCancel disabled={isDeleting} className="cursor-pointer">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                "Delete"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* PRODUCT DETAIL DRAWER */}
            <ProductDetailDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                product={selectedProduct}
            />
        </div>
    );
}