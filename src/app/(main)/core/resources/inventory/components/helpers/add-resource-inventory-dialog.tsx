"use client";

import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Loader2,
    ChevronDown,
    ChevronUp,
    ChevronRight,
    Ban,
    ChevronLeft,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";
import { toast } from "sonner";
import {
    getResourceList,
    getResourceInventoryProducts,
    getResourceProductAssets,
    allocateAssetToResource,
} from "../../services/index";
import type {
    ResourceListItem,
    ProductItem,
    ProductAssetItem,
} from "../../types/resource-inventory";

// ============================================================================
// PROPS
// ============================================================================

interface AddResourceInventoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function AddResourceInventoryDialog({
    open,
    onOpenChange,
    onSuccess,
}: AddResourceInventoryDialogProps) {
    // Resources list
    const [resources, setResources] = React.useState<ResourceListItem[]>([]);
    const [loadingResources, setLoadingResources] = React.useState(false);
    const [selectedResourceId, setSelectedResourceId] = React.useState<string | null>(null);

    // Products
    const [products, setProducts] = React.useState<ProductItem[]>([]);
    const [loadingProducts, setLoadingProducts] = React.useState(false);
    const [productPage, setProductPage] = React.useState(1);
    const [productTotalPages, setProductTotalPages] = React.useState(1);

    // Expanded product assets
    const [expandedProductId, setExpandedProductId] = React.useState<number | null>(null);
    const [productAssets, setProductAssets] = React.useState<ProductAssetItem[]>([]);
    const [loadingAssets, setLoadingAssets] = React.useState(false);
    const [assetPage, setAssetPage] = React.useState(1);
    const [assetTotalPages, setAssetTotalPages] = React.useState(1);

    // Selected asset (radio — single select)
    const [selectedAssetId, setSelectedAssetId] = React.useState<number | null>(null);

    // Submitting
    const [submitting, setSubmitting] = React.useState(false);

    // ========================================================================
    // RESOURCE OPTIONS
    // ========================================================================

    const resourceOptions: ComboBoxOption[] = React.useMemo(
        () => resources.map((r) => ({ value: String(r.id), label: r.name })),
        [resources]
    );

    // ========================================================================
    // FETCH RESOURCES on open
    // ========================================================================

    React.useEffect(() => {
        if (!open) return;

        const fetchResources = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;
            setLoadingResources(true);
            try {
                const res = await getResourceList(token);
                if (res.status && res.data?.[0]) {
                    setResources(res.data[0]);
                }
            } catch (err: any) {
                console.error("Failed to fetch resources:", err);
            } finally {
                setLoadingResources(false);
            }
        };
        fetchResources();
    }, [open]);

    // ========================================================================
    // FETCH PRODUCTS when resource selected
    // ========================================================================

    const fetchProducts = React.useCallback(
        async (resourceId: number, page: number = 1) => {
            const token = localStorage.getItem("token");
            if (!token) return;
            setLoadingProducts(true);
            try {
                const res = await getResourceInventoryProducts(token, page, resourceId);
                if (res.status && res.data?.[0]) {
                    const d = res.data[0];
                    setProducts(d.results || []);
                    setProductTotalPages(d.total_pages || 1);
                    setProductPage(page);
                }
            } catch (err: any) {
                console.error("Failed to fetch products:", err);
                toast.error("Failed to fetch products");
            } finally {
                setLoadingProducts(false);
            }
        },
        []
    );

    const handleResourceChange = (value: string | null) => {
        setSelectedResourceId(value);
        setProducts([]);
        setExpandedProductId(null);
        setProductAssets([]);
        setSelectedAssetId(null);
        setProductPage(1);
        if (value) {
            fetchProducts(Number(value), 1);
        }
    };

    // ========================================================================
    // FETCH ASSETS when product expanded
    // ========================================================================

    const fetchAssets = React.useCallback(
        async (productId: number, page: number = 1) => {
            const token = localStorage.getItem("token");
            if (!token) return;
            setLoadingAssets(true);
            try {
                const res = await getResourceProductAssets(token, page, productId);
                if (res.status && res.data?.[0]) {
                    const d = res.data[0];
                    setProductAssets(d.results || []);
                    setAssetTotalPages(d.total_pages || 1);
                    setAssetPage(page);
                }
            } catch (err: any) {
                console.error("Failed to fetch assets:", err);
                toast.error("Failed to fetch assets");
            } finally {
                setLoadingAssets(false);
            }
        },
        []
    );

    const handleToggleProduct = (product: ProductItem) => {
        if (!product.is_inv_transfer) return;

        if (expandedProductId === product.product_id) {
            setExpandedProductId(null);
            setProductAssets([]);
            setSelectedAssetId(null);
        } else {
            setExpandedProductId(product.product_id);
            setSelectedAssetId(null);
            fetchAssets(product.product_id, 1);
        }
    };

    // ========================================================================
    // SUBMIT — allocate asset
    // ========================================================================

    const handleSubmit = async () => {
        if (!selectedResourceId || !selectedAssetId) return;

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Adding inventory to resource...");

        try {
            const res = await allocateAssetToResource(token, {
                resource_id: Number(selectedResourceId),
                asset_list: [selectedAssetId],
            });

            if (res.status && res.data?.[0]?.success) {
                toast.success("Inventory added to resource successfully", { id: toastId });
                onOpenChange(false);
                resetState();
                await onSuccess();
            } else {
                toast.error("Failed to add inventory to resource", { id: toastId });
            }
        } catch (err: any) {
            console.error("Allocation error:", err);
            toast.error(err.message || "Failed to add inventory", { id: toastId });
        } finally {
            setSubmitting(false);
        }
    };

    // ========================================================================
    // RESET STATE on close
    // ========================================================================

    const resetState = () => {
        setSelectedResourceId(null);
        setResources([]);
        setProducts([]);
        setExpandedProductId(null);
        setProductAssets([]);
        setSelectedAssetId(null);
        setProductPage(1);
        setAssetPage(1);
    };

    const handleOpenChange = (isOpen: boolean) => {
        onOpenChange(isOpen);
        if (!isOpen) resetState();
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-[min(95vw,90rem)] max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Add New Resource Inventory</DialogTitle>
                    <DialogDescription>
                        Select a resource and choose a product to allocate
                        inventory to the resource.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col gap-4">
                    {/* Select Resource ComboBox */}
                    <div className="w-full">
                        <p className="text-sm font-medium mb-1.5">Select Resource</p>
                        <ComboBox
                            options={resourceOptions}
                            value={selectedResourceId}
                            onChange={handleResourceChange}
                            placeholder="Select Resource"
                            disabled={loadingResources || submitting}
                        />
                    </div>

                    {/* Product Table */}
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[60px]">
                                            Sr. No
                                        </TableHead>
                                        <TableHead>Product ID</TableHead>
                                        <TableHead>Product Name</TableHead>
                                        <TableHead>Asset Type</TableHead>
                                        <TableHead className="w-[120px]">
                                            View Inventory
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!selectedResourceId ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-32 text-center text-sm text-muted-foreground"
                                            >
                                                Please select a resource to view
                                                the products that can be
                                                transferred.
                                            </TableCell>
                                        </TableRow>
                                    ) : loadingProducts ? (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                {[...Array(5)].map((__, j) => (
                                                    <TableCell key={j}>
                                                        <Skeleton className="h-4 w-full" />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : products.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-20 text-center text-sm text-muted-foreground"
                                            >
                                                No products found for this
                                                resource.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        products.map((product, idx) => (
                                            <React.Fragment
                                                key={product.product_id}
                                            >
                                                {/* Product Row */}
                                                <TableRow
                                                    className="cursor-pointer hover:bg-muted/50"
                                                    onClick={() =>
                                                        handleToggleProduct(
                                                            product
                                                        )
                                                    }
                                                >
                                                    <TableCell>
                                                        {(productPage - 1) *
                                                            20 +
                                                            idx +
                                                            1}
                                                    </TableCell>
                                                    <TableCell>
                                                        {product.product_id}
                                                    </TableCell>
                                                    <TableCell>
                                                        {product.product_name}
                                                    </TableCell>
                                                    <TableCell>
                                                        {product.asset_type_name}
                                                    </TableCell>
                                                    <TableCell>
                                                        {product.is_inv_transfer ? (
                                                            expandedProductId ===
                                                            product.product_id ? (
                                                                <ChevronUp className="h-4 w-4" />
                                                            ) : (
                                                                <ChevronDown className="h-4 w-4" />
                                                            )
                                                        ) : (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger
                                                                        asChild
                                                                    >
                                                                        <Ban className="h-4 w-4 text-muted-foreground cursor-help" />
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>
                                                                            The
                                                                            resource
                                                                            already
                                                                            has
                                                                            this
                                                                            product,
                                                                            so
                                                                            it
                                                                            cannot
                                                                            be
                                                                            added
                                                                            again.
                                                                        </p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        )}
                                                    </TableCell>
                                                </TableRow>

                                                {/* Expanded Asset Sub-Table */}
                                                {expandedProductId ===
                                                    product.product_id && (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={5}
                                                            className="p-0"
                                                        >
                                                            <AssetSubTable
                                                                assets={
                                                                    productAssets
                                                                }
                                                                loading={
                                                                    loadingAssets
                                                                }
                                                                selectedAssetId={
                                                                    selectedAssetId
                                                                }
                                                                onSelectAsset={
                                                                    setSelectedAssetId
                                                                }
                                                                page={assetPage}
                                                                totalPages={
                                                                    assetTotalPages
                                                                }
                                                                onPageChange={(
                                                                    p
                                                                ) =>
                                                                    fetchAssets(
                                                                        product.product_id,
                                                                        p
                                                                    )
                                                                }
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </React.Fragment>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Product Pagination */}
                        {selectedResourceId &&
                            !loadingProducts &&
                            productTotalPages > 1 && (
                                <div className="flex items-center justify-end gap-1 py-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7"
                                        disabled={productPage <= 1}
                                        onClick={() =>
                                            fetchProducts(
                                                Number(selectedResourceId),
                                                productPage - 1
                                            )
                                        }
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                    </Button>
                                    <span className="text-xs px-2">
                                        Page {productPage} of{" "}
                                        {productTotalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7"
                                        disabled={
                                            productPage >= productTotalPages
                                        }
                                        onClick={() =>
                                            fetchProducts(
                                                Number(selectedResourceId),
                                                productPage + 1
                                            )
                                        }
                                    >
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            )}
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={submitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!selectedAssetId || submitting}
                    >
                        {submitting && (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        )}
                        Add Inventory to Resource
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// ============================================================================
// ASSET SUB-TABLE (expandable inside product row)
// ============================================================================

interface AssetSubTableProps {
    assets: ProductAssetItem[];
    loading: boolean;
    selectedAssetId: number | null;
    onSelectAsset: (id: number | null) => void;
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

function AssetSubTable({
    assets,
    loading,
    selectedAssetId,
    onSelectAsset,
    page,
    totalPages,
    onPageChange,
}: AssetSubTableProps) {
    if (loading) {
        return (
            <div className="p-4">
                {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full mb-2" />
                ))}
            </div>
        );
    }

    if (assets.length === 0) {
        return (
            <div className="p-4 text-center text-sm text-muted-foreground">
                No inventory items found for this product.
            </div>
        );
    }

    return (
        <div className="bg-muted/30 p-2">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px]" />
                        <TableHead>Serial No.</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="max-w-[150px]">
                            Location
                        </TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Remaining</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {assets.map((asset) => (
                        <TableRow
                            key={asset.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => onSelectAsset(asset.id)}
                        >
                            <TableCell>
                                <input
                                    type="radio"
                                    name="asset-selection"
                                    checked={selectedAssetId === asset.id}
                                    onChange={() => onSelectAsset(asset.id)}
                                    className="h-4 w-4 accent-primary"
                                />
                            </TableCell>
                            <TableCell className="text-sm">
                                {asset.serial_no || "-"}
                            </TableCell>
                            <TableCell className="text-sm">
                                {asset.name || "-"}
                            </TableCell>
                            <TableCell className="text-sm">
                                {asset.asset_status || "-"}
                            </TableCell>
                            <TableCell className="text-sm max-w-[150px] break-words whitespace-normal leading-snug">
                                {asset.asset_location || "-"}
                            </TableCell>
                            <TableCell className="text-sm">
                                {asset.asset_quantity ?? "-"}
                            </TableCell>
                            <TableCell className="text-sm">
                                {asset.available_quantity ?? "-"}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* Asset Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-end gap-1 pt-2">
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={page <= 1}
                        onClick={() => onPageChange(page - 1)}
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <span className="text-xs px-2">
                        Page {page} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={page >= totalPages}
                        onClick={() => onPageChange(page + 1)}
                    >
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </div>
            )}
        </div>
    );
}
