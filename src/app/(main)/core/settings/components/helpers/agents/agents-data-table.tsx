"use client";

import * as React from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
    VisibilityState,
    RowSelectionState,
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";
import type { AgentRow } from "../../../types/agents";

// ============================================================================
// Pagination Footer Component (Matching Requestor Pattern)
// ============================================================================
interface AgentFooterPaginationProps {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    onPageChange: (page: number) => void;
}

function AgentFooterPagination({
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    onPageChange,
}: AgentFooterPaginationProps) {
    const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalCount);
    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= totalPages;

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            onPageChange(page);
        }
    };

    return (
        <div className="flex items-center justify-between px-2 mt-4">
            {/* Showing Data Range */}
            <p className="flex-1 text-sm text-muted-foreground">
                {totalCount === 0 ? (
                    "No agents found"
                ) : (
                    <>Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalCount.toLocaleString()} agents</>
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

// ============================================================================
// Main Data Table Component
// ============================================================================
interface AgentsDataTableProps {
    columns: ColumnDef<AgentRow, any>[];
    data: AgentRow[];
    loading?: boolean;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onSelectedIdsChange?: (selectedIds: number[]) => void;
    onRowClick?: (agent: AgentRow) => void;
    meta?: {
        onEditAgent?: (agent: AgentRow) => void;
        onDeleteAgent?: (agentId: number) => void;
    };
}

export function AgentsDataTable({
    columns,
    data,
    loading = false,
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    onPageChange,
    onSelectedIdsChange,
    onRowClick,
    meta,
}: AgentsDataTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnVisibility,
            rowSelection,
        },
        onSortingChange: setSorting,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: (updater) => {
            const newSelection = typeof updater === "function" ? updater(rowSelection) : updater;
            setRowSelection(newSelection);
            
            // Calculate selected IDs from row selection state
            const selectedIds = data
                .filter((_, index) => newSelection[index])
                .map((agent) => agent.id);
            
            onSelectedIdsChange?.(selectedIds);
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        manualPagination: true,
        pageCount: totalPages,
        meta,
    });

    // Show loading skeletons in table body
    if (loading) {
        return (
            <div className="space-y-4">
                <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="bg-muted/50 whitespace-nowrap">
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
            </div>
        );
    }

    // Show empty state
    if (!loading && data.length === 0) {
        return (
            <div className="space-y-4">
                <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="bg-muted/50 whitespace-nowrap">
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
                                        <p className="text-muted-foreground">No agents found.</p>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>
                {/* Pagination Footer */}
                <AgentFooterPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={onPageChange}
                />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Table with horizontal scroll on smaller screens */}
            <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id} className="bg-muted/50 whitespace-nowrap">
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
                                    onClick={(e) => {
                                        // Don't trigger if clicking on checkbox
                                        const target = e.target as HTMLElement;
                                        if (target.closest('[role="checkbox"]')) {
                                            return;
                                        }
                                        onRowClick?.(row.original);
                                    }}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-3 whitespace-nowrap">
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
            </div>

            {/* Pagination Footer */}
            <AgentFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={onPageChange}
            />
        </div>
    );
}
