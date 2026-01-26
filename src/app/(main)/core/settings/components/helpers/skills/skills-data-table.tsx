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
import { skillsColumns, calculateSkillSerialNumber } from "./columns";
import type { SkillRow, Skill } from "../../../types/skills";

// Pagination Component
function SkillsFooterPagination({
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
                    "No skills found"
                ) : (
                    <>Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalCount.toLocaleString()} skills</>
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

interface SkillsDataTableProps {
    columns?: ColumnDef<SkillRow, any>[];
    data: Skill[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    loading?: boolean;
    onPageChange?: (page: number) => void;
    onTableInstance?: (table: any) => void;
    onRowClick?: (skill: Skill) => void;
    meta?: Record<string, any>;
}

export function SkillsDataTable({
    columns = skillsColumns,
    data,
    currentPage,
    totalPages,
    totalCount,
    loading = false,
    onPageChange,
    onTableInstance,
    onRowClick,
    meta,
}: SkillsDataTableProps) {
    // Convert data to SkillRow with Sr.No
    const dataWithSerialNumber: SkillRow[] = React.useMemo(() => {
        return data.map((item, index) => ({
            ...item,
            srNo: calculateSkillSerialNumber(index, currentPage),
        }));
    }, [data, currentPage]);

    // Table states
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

    // React Table instance config
    const table = useReactTable({
        data: dataWithSerialNumber,
        columns,
        manualPagination: true,
        pageCount: totalPages,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            pagination: {
                pageIndex: currentPage - 1,
                pageSize: 20,
            },
        },
        meta,
    });

    // Lift table instance upward
    React.useEffect(() => {
        onTableInstance?.(table);
    }, [table, onTableInstance]);

    // Show loading skeletons in table body
    if (loading) {
        return (
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="h-12">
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
                        {[...Array(5)].map((_, index) => (
                            <TableRow key={`loading-${index}`}>
                                {table.getVisibleLeafColumns().map((column) => (
                                    <TableCell key={`loading-${index}-${column.id}`} className="h-12">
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
            {/* Data Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="h-12">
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
                                    className={onRowClick ? "cursor-pointer hover:bg-muted/50" : ""}
                                    onClick={() => onRowClick?.(row.original)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <p className="text-muted-foreground">No skills found</p>
                                        <p className="text-sm text-muted-foreground">
                                            Try adjusting your search criteria
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <SkillsFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={onPageChange}
            />
        </div>
    );
}