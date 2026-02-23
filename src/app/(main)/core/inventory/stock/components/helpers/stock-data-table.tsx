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
import { calculateSerialNumber } from "../../lib/stock-utils";
import { stockColumns } from "./stock-columns";
import type { StockItem, StockItemRow } from "../../types/stock";

// ============================================================================
// PAGINATION
// ============================================================================

function StockFooterPagination({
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
    const isLastPage = currentPage >= totalPages;

    const goToPage = (page: number) => {
        if (page < 1 || page > totalPages) return;
        onPageChange?.(page);
    };

    return (
        <div className="flex items-center justify-between px-2 py-3">
            <p className="text-sm text-muted-foreground">
                {totalCount === 0
                    ? "No results"
                    : `Showing ${startItem}–${endItem} of ${totalCount}`}
            </p>
            <div className="flex items-center gap-1">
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

interface StockDataTableProps {
    data: StockItem[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading: boolean;
    invThirdPartySync: boolean;
    onPageChange: (page: number) => void;
    onEditStatus: (stock: StockItem) => void;
    onRowClick: (stock: StockItem) => void;
}

export function StockDataTable({
    data,
    currentPage,
    totalPages,
    totalCount,
    loading,
    invThirdPartySync,
    onPageChange,
    onEditStatus,
    onRowClick,
}: StockDataTableProps) {
    const dataWithSrNo: StockItemRow[] = React.useMemo(
        () =>
            data.map((item, index) => ({
                ...item,
                srNo: calculateSerialNumber(currentPage, index),
            })),
        [data, currentPage]
    );

    const columns = React.useMemo(
        () => stockColumns({ invThirdPartySync, onEditStatus }),
        [invThirdPartySync, onEditStatus]
    );

    const [sorting, setSorting] = React.useState<SortingState>([]);

    const table = useReactTable({
        data: dataWithSrNo,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        manualPagination: true,
        pageCount: totalPages,
    });

    // ── Loading skeleton ──
    if (loading) {
        return (
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {[...Array(8)].map((_, i) => (
                                <TableHead key={i}>
                                    <Skeleton className="h-4 w-20" />
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(10)].map((_, i) => (
                            <TableRow key={i}>
                                {[...Array(8)].map((__, j) => (
                                    <TableCell key={j}>
                                        <Skeleton className="h-4 w-full" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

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
                                              header.column.columnDef.header,
                                              header.getContext()
                                          )}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={columns.length}
                                className="h-32 text-center text-sm text-muted-foreground"
                            >
                                No stock items found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                className="cursor-pointer hover:bg-muted/50 transition-colors"
                                onClick={() => onRowClick(row.original)}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        className="py-2.5"
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
        <StockFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={onPageChange}
            />
        </div>
    );
}
