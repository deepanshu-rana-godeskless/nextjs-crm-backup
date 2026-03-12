"use client";

import * as React from "react";
import {
    ExpandedState,
    SortingState,
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { calculateSerialNumber } from "../../lib/product-catalog-utils";
import { productDetailColumns } from "./product-detail-columns";
import type {
    ProductAssetDetail,
    ProductAssetDetailRow,
    ChildAsset,
} from "../../types/product-catalog";

// ============================================================================
// CHILD ASSETS SUB-TABLE
// ============================================================================

function ChildAssetsTable({ childAssets }: { childAssets: ChildAsset[] }) {
    return (
        <div className="px-4 py-2 flex flex-col bg-muted/30">
            <span className="text-sm font-semibold mb-2">Child Asset Details</span>
            <Table className="border rounded-md">
                <TableHeader>
                    <TableRow className="bg-muted/50">
                        <TableHead className="text-xs font-semibold border-r">Serial No</TableHead>
                        <TableHead className="text-xs font-semibold border-r">Assigned To</TableHead>
                        <TableHead className="text-xs font-semibold border-r">Status</TableHead>
                        <TableHead className="text-xs font-semibold border-r w-[140px]">Location</TableHead>
                        <TableHead className="text-xs font-semibold border-r">Visit ID</TableHead>
                        <TableHead className="text-xs font-semibold">Asset Quantity</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {childAssets.map((child, idx) => (
                        <TableRow key={idx} className="border-t">
                            <TableCell className="text-xs border-r py-2">
                                {child.serial_no || "-"}
                            </TableCell>
                            <TableCell className="text-xs border-r py-2">
                                {child.req_full_name || "-"}
                            </TableCell>
                            <TableCell className="text-xs border-r py-2">
                                {child.current_status || "-"}
                            </TableCell>
                            <TableCell className="text-xs border-r py-2 whitespace-normal break-words w-[140px]">
                                {child.asset_location || "-"}
                            </TableCell>
                            <TableCell className="text-xs border-r py-2 tabular-nums">
                                {child.visit_id ?? "-"}
                            </TableCell>
                            <TableCell className="text-xs py-2 tabular-nums text-center">
                                {child.asset_quantity ?? "-"}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

// ============================================================================
// PAGINATION FOR PRODUCT DETAILS
// ============================================================================

function ProductDetailsPagination({
    currentPage,
    totalPages,
    totalCount,
    pageSize = 20,
    onPageChange,
}: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
}) {
    const { startItem, endItem } = React.useMemo(() => {
        if (totalCount === 0) return { startItem: 0, endItem: 0 };
        return {
            startItem: (currentPage - 1) * pageSize + 1,
            endItem: Math.min(currentPage * pageSize, totalCount),
        };
    }, [currentPage, pageSize, totalCount]);

    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= totalPages || totalPages === 0;

    const goToPage = (page: number) => {
        if (!onPageChange) return;
        onPageChange(Math.max(1, Math.min(page, totalPages)));
    };

    return (
        <div className="flex items-center justify-between px-2 mt-3">
            <p className="flex-1 text-xs text-muted-foreground">
                {totalCount === 0 ? (
                    "No assets found"
                ) : (
                    <>
                        Showing {startItem}–{endItem} of {totalCount} assets
                    </>
                )}
            </p>
            <div className="flex items-center space-x-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 hidden lg:flex"
                    onClick={() => goToPage(1)}
                    disabled={isFirstPage}
                >
                    <ChevronsLeft className="h-3 w-3" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={isFirstPage}
                >
                    <ChevronLeft className="h-3 w-3" />
                </Button>
                <span className="text-xs font-medium px-2">
                    Page {currentPage} of {totalPages}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={isLastPage}
                >
                    <ChevronRight className="h-3 w-3" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 hidden lg:flex"
                    onClick={() => goToPage(totalPages)}
                    disabled={isLastPage}
                >
                    <ChevronsRight className="h-3 w-3" />
                </Button>
            </div>
        </div>
    );
}

// ============================================================================
// PRODUCT DETAILS DATA TABLE
// ============================================================================

interface ProductDetailsDataTableProps {
    data: ProductAssetDetail[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading?: boolean;
    onPageChange?: (page: number) => void;
}

export function ProductDetailsDataTable({
    data,
    currentPage,
    totalPages,
    totalCount,
    loading = false,
    onPageChange,
}: ProductDetailsDataTableProps) {
    const dataWithSrNo: ProductAssetDetailRow[] = React.useMemo(
        () =>
            data.map((item, index) => ({
                ...item,
                srNo: calculateSerialNumber(currentPage, index, 20),
            })),
        [data, currentPage]
    );

    const columns = React.useMemo(() => productDetailColumns(), []);

    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [expanded, setExpanded] = React.useState<ExpandedState>({});

    const table = useReactTable({
        data: dataWithSrNo,
        columns,
        onSortingChange: setSorting,
        onExpandedChange: setExpanded,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getRowCanExpand: (row) =>
            row.original.child_assets && row.original.child_assets.length > 0,
        state: { sorting, expanded },
    });

    // Loading skeleton
    if (loading) {
        return (
            <div className="space-y-3">
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((hg) => (
                                <TableRow key={hg.id}>
                                    {hg.headers.map((header) => (
                                        <TableHead key={header.id} className="bg-muted/50 text-xs">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {[...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    {table.getAllLeafColumns().map((col) => (
                                        <TableCell key={col.id} className="py-2">
                                            <Skeleton className="h-5 w-full" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="border rounded-lg overflow-hidden">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((header) => (
                                    <TableHead key={header.id} className="bg-muted/50 text-xs">
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <React.Fragment key={row.id}>
                                    <TableRow className="hover:bg-muted/50 transition-colors">
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className="py-2 text-xs">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                    {/* Expanded child assets sub-table */}
                                    {row.getIsExpanded() &&
                                        row.original.child_assets?.length > 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={row.getVisibleCells().length}
                                                    className="p-0"
                                                >
                                                    <ChildAssetsTable
                                                        childAssets={row.original.child_assets}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        )}
                                </React.Fragment>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={table.getAllLeafColumns().length}
                                    className="h-20 text-center"
                                >
                                    <div className="text-muted-foreground text-sm">
                                        No asset details found for this product.
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <ProductDetailsPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={20}
                onPageChange={onPageChange}
            />
        </div>
    );
}
