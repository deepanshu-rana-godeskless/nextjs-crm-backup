"use client";

import * as React from "react";
import {
    ColumnDef,
    SortingState,
    flexRender,
    getCoreRowModel,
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
import { productCatalogColumns } from "./product-catalog-columns";
import type { ProductCatalogRow, ProductCatalogItem } from "../../types/product-catalog";

// ============================================================================
// PAGINATION COMPONENT
// ============================================================================

function ProductCatalogPagination({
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
        <div className="flex items-center justify-between px-2 mt-4">
            <p className="flex-1 text-sm text-muted-foreground">
                {totalCount === 0 ? (
                    "No products found"
                ) : (
                    <>
                        Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{" "}
                        {totalCount.toLocaleString()} products
                    </>
                )}
            </p>

            <div className="flex items-center space-x-2">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 hidden lg:flex"
                    onClick={() => goToPage(1)}
                    disabled={isFirstPage}
                    title="First page"
                >
                    <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={isFirstPage}
                    title="Previous page"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center justify-center min-w-[80px] text-sm font-medium px-2">
                    Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={isLastPage}
                    title="Next page"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 hidden lg:flex"
                    onClick={() => goToPage(totalPages)}
                    disabled={isLastPage}
                    title="Last page"
                >
                    <ChevronsRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

// ============================================================================
// DATA TABLE COMPONENT
// ============================================================================

interface ProductCatalogDataTableProps {
    data: ProductCatalogItem[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading?: boolean;
    onPageChange?: (page: number) => void;
    onEdit?: (item: ProductCatalogItem) => void;
    onDelete?: (item: ProductCatalogItem) => void;
    onRowClick?: (item: ProductCatalogItem) => void;
    invThirdPartySync?: boolean;
    isWarehouseManager?: boolean;
}

export function ProductCatalogDataTable({
    data,
    currentPage,
    totalPages,
    totalCount,
    loading = false,
    onPageChange,
    onEdit,
    onDelete,
    onRowClick,
    invThirdPartySync = false,
    isWarehouseManager = false,
}: ProductCatalogDataTableProps) {
    // Transform data to include serial numbers
    const dataWithSerialNumber: ProductCatalogRow[] = React.useMemo(
        () =>
            data.map((item, index) => ({
                ...item,
                srNo: calculateSerialNumber(currentPage, index, 20),
            })),
        [data, currentPage]
    );

    const columns = React.useMemo(
        () => productCatalogColumns(invThirdPartySync, isWarehouseManager),
        [invThirdPartySync, isWarehouseManager]
    );

    const [sorting, setSorting] = React.useState<SortingState>([]);

    const table = useReactTable({
        data: dataWithSerialNumber,
        columns,
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        state: { sorting },
        meta: { onEdit, onDelete },
    });

    // Loading skeleton
    if (loading) {
        return (
            <div className="space-y-4">
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id} className="bg-muted/50">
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
                            {[...Array(10)].map((_, i) => (
                                <TableRow key={i}>
                                    {table.getAllLeafColumns().map((col) => (
                                        <TableCell key={col.id} className="py-3">
                                            <Skeleton className="h-6 w-full" />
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
        <div className="space-y-4">
            <div className="border rounded-lg overflow-hidden">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="bg-muted/50 text-center">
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
                                <TableRow
                                    key={row.id}
                                    className="hover:bg-muted/50 cursor-pointer transition-colors"
                                    onClick={() => onRowClick?.(row.original)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-3">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={table.getAllLeafColumns().length}
                                    className="h-24 text-center"
                                >
                                    <div className="text-muted-foreground text-sm">
                                        No products found.
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <ProductCatalogPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={20}
                onPageChange={onPageChange}
            />
        </div>
    );
}
