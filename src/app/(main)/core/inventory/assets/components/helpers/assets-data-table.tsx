"use client";

import * as React from "react";
import {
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
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";
import { calculateSerialNumber } from "../../lib/assets-utils";
import { assetColumns } from "./assets-columns";
import type { AssetStock, AssetStockRow } from "../../types/assets";

// ============================================================================
// PAGINATION
// ============================================================================

function AssetsFooterPagination({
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
                    "No assets found"
                ) : (
                    <>
                        Showing {startItem.toLocaleString()}–
                        {endItem.toLocaleString()} of{" "}
                        {totalCount.toLocaleString()} assets
                    </>
                )}
            </p>

            <div className="flex items-center space-x-2">
                <Button
                    variant="outline"
                    size="icon"
                    className="hidden h-8 w-8 lg:flex"
                    onClick={() => goToPage(1)}
                    disabled={isFirstPage}
                >
                    <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={isFirstPage}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium px-2">
                    Page {currentPage} of {totalPages || 1}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={isLastPage}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="hidden h-8 w-8 lg:flex"
                    onClick={() => goToPage(totalPages)}
                    disabled={isLastPage}
                >
                    <ChevronsRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

// ============================================================================
// MAIN DATA TABLE
// ============================================================================

interface AssetsDataTableProps {
    data: AssetStock[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading: boolean;
    invThirdPartySync: boolean;
    onPageChange: (page: number) => void;
    onEditStatus: (stock: AssetStock) => void;
    onRowClick: (stock: AssetStock) => void;
}

export function AssetsDataTable({
    data,
    currentPage,
    totalPages,
    totalCount,
    loading,
    invThirdPartySync,
    onPageChange,
    onEditStatus,
    onRowClick,
}: AssetsDataTableProps) {
    // Augmented rows with serial number
    const dataWithSrNo: AssetStockRow[] = React.useMemo(
        () =>
            data.map((item, index) => ({
                ...item,
                srNo: calculateSerialNumber(currentPage, index),
            })),
        [data, currentPage]
    );

    // Columns (memoised on sync flag)
    const columns = React.useMemo(
        () => assetColumns({ invThirdPartySync, onEditStatus }),
        [invThirdPartySync, onEditStatus]
    );

    const [sorting, setSorting] = React.useState<SortingState>([]);

    const table = useReactTable({
        data: dataWithSrNo,
        columns,
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        state: { sorting },
    });

    // ========================================================================
    // LOADING SKELETON
    // ========================================================================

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

    // ========================================================================
    // RENDERED TABLE
    // ========================================================================

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className="bg-muted/50 text-xs"
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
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
                                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => onRowClick(row.original)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className="py-2.5 text-xs"
                                        >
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
                                    colSpan={
                                        table.getAllLeafColumns().length
                                    }
                                    className="h-24 text-center"
                                >
                                    <div className="text-muted-foreground text-sm">
                                        No deployed assets found.
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <AssetsFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={onPageChange}
            />
        </div>
    );
}
