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
import { calculateSerialNumber } from "../../lib/inventory-type-utils";
import { inventoryTypeColumns } from "./inventory-type-columns";
import type { InventoryTypeRow, InventoryType } from "../../types/inventory-type";

// Pagination Component
function InventoryTypeFooterPagination({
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
                    "No inventory types found"
                ) : (
                    <>
                        Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{" "}
                        {totalCount.toLocaleString()} inventory types
                    </>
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

interface InventoryTypeDataTableProps {
    columns?: ColumnDef<InventoryTypeRow, any>[];
    data: InventoryType[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading?: boolean;
    onPageChange?: (page: number) => void;
    onEdit?: (item: InventoryType) => void;
    invThirdPartySync?: boolean;
    isWarehouseManager?: boolean;
    meta?: Record<string, any>;
}

export function InventoryTypeDataTable({
    columns,
    data,
    currentPage,
    totalPages,
    totalCount,
    loading = false,
    onPageChange,
    onEdit,
    invThirdPartySync = false,
    isWarehouseManager = false,
    meta = {},
}: InventoryTypeDataTableProps) {
    // Transform data to include serial numbers
    const dataWithSerialNumber: InventoryTypeRow[] = React.useMemo(
        () =>
            data.map((item, index) => ({
                ...item,
                srNo: calculateSerialNumber(currentPage, index, 20),
            })),
        [data, currentPage]
    );

    // Use columns from props or default
    const columnsToUse = React.useMemo(
        () => columns || inventoryTypeColumns(invThirdPartySync, isWarehouseManager, meta),
        [columns, invThirdPartySync, isWarehouseManager, meta]
    );

    // Table state
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState({});

    // Create table instance
    const table = useReactTable({
        data: dataWithSerialNumber,
        columns: columnsToUse,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
        meta: {
            onEdit,
            ...meta,
        },
    });

    // Update visibility based on invThirdPartySync and isWarehouseManager
    React.useEffect(() => {
        if (invThirdPartySync) {
            // Hide description, show root_asset_type_name
            table.getColumn("description")?.toggleVisibility(false);
            table.getColumn("root_asset_type_name")?.toggleVisibility(true);
        } else {
            // Show description, hide root_asset_type_name
            table.getColumn("description")?.toggleVisibility(true);
            table.getColumn("root_asset_type_name")?.toggleVisibility(false);
        }

        // Hide actions column if invThirdPartySync OR isWarehouseManager is true
        if (invThirdPartySync || isWarehouseManager) {
            table.getColumn("actions")?.toggleVisibility(false);
        } else {
            table.getColumn("actions")?.toggleVisibility(true);
        }
    }, [invThirdPartySync, isWarehouseManager, table]);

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
                                    data-state={row.getIsSelected() && "selected"}
                                    className="hover:bg-muted/50 cursor-pointer transition-colors"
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
                                        No inventory types found.
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <InventoryTypeFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={20}
                onPageChange={onPageChange}
            />
        </div>
    );
}
