"use client";

import * as React from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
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
import { requestorColumns } from "./columns";
import { calculateSerialNumber } from "../../../lib/requestor-utils";
import type { RequestorRow, RequestorItem } from "../../../types/requestor";

// Pagination Component
function RequestorFooterPagination({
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
            {/* Showing Data Range */}
            <p className="flex-1 text-sm text-muted-foreground">
                {totalCount === 0 ? (
                    "No requestors found"
                ) : (
                    <>Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalCount.toLocaleString()} requestors</>
                )}
            </p>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-2">
                {/* First Page Button */}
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

                {/* Previous Button */}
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

                {/* Page Info */}
                <span className="flex items-center justify-center min-w-[80px] text-sm font-medium px-2">
                    Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
                </span>

                {/* Next Button */}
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

                {/* Last Page Button */}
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

interface RequestorDataTableProps {
    columns?: ColumnDef<RequestorRow, any>[];
    data: RequestorItem[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading?: boolean;
    onPageChange?: (page: number) => void;
    onTableInstance?: (table: any) => void;
    onRowClick?: (requestor: RequestorItem) => void;
    onSelectionChange?: (selectedCount: number) => void;
    meta?: Record<string, any>;
}

export function RequestorDataTable({
    columns = requestorColumns,
    data,
    currentPage,
    totalPages,
    totalCount,
    loading = false,
    onPageChange,
    onTableInstance,
    onRowClick,
    onSelectionChange,
    meta,
}: RequestorDataTableProps) {
    // Convert data to RequestorRow with Sr.No
    const dataWithSerialNumber: RequestorRow[] = React.useMemo(() => {
        return data.map((item, index) => ({
            ...item,
            srNo: calculateSerialNumber(index, currentPage),
        }));
    }, [data, currentPage]);

    // Table states
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

    // React Table instance config
    const table = useReactTable({
        data: dataWithSerialNumber,
        columns,
        manualPagination: true,
        pageCount: totalPages,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination: {
                pageIndex: currentPage - 1,
                pageSize: 20,
            },
        },
        meta,
    });

    // Clear row selection when data changes
    React.useEffect(() => {
        setRowSelection((prev) => {
            const currentIds = new Set(dataWithSerialNumber.map((row) => row.id));
            const next: Record<string, boolean> = {};
            for (const id of Object.keys(prev)) {
                if (currentIds.has(Number(id))) next[id] = prev[id];
            }
            return next;
        });
    }, [dataWithSerialNumber]);

    // Lift table instance upward
    React.useEffect(() => {
        onTableInstance?.(table);
    }, [table, onTableInstance]);

    // Notify parent when row selection changes
    React.useEffect(() => {
        if (!table) return;
        const selectedCount = table.getSelectedRowModel().rows.length || 0;
        onSelectionChange?.(selectedCount);
    }, [table?.getState().rowSelection, onSelectionChange, table]);

    // Show loading skeletons in table body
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
                <RequestorFooterPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={20}
                    onPageChange={onPageChange}
                />
            </div>
        );
    }

    // Show empty state
    if (dataWithSerialNumber.length === 0) {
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
                            <TableRow>
                                <TableCell colSpan={table.getAllLeafColumns().length} className="py-8 text-center">
                                    <p className="text-muted-foreground">No requestors found.</p>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
                <RequestorFooterPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={20}
                    onPageChange={onPageChange}
                />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Table */}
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
                        {table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                data-state={row.getIsSelected() && "selected"}
                                className="hover:bg-muted/50 transition-colors cursor-pointer"
                                onClick={() => {
                                    const requestor = row.original as RequestorItem;
                                    onRowClick?.(requestor);
                                }}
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
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <RequestorFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={20}
                onPageChange={onPageChange}
            />
        </div>
    );
}
