"use client";

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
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

import { Button } from "@/components/ui/button";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";



interface DataTableProps<TData> {
    columns: ColumnDef<TData>[];
    data: TData[];
    page: number;
    pageSize: number;
    total: number;
    loading: boolean;
    onPageChange: (page: number) => void;
    shimmerColumnCount: number;
}

export function AutoResponseTable<TData>({
    columns,
    data,
    page,
    pageSize,
    total,
    loading,
    onPageChange,
    shimmerColumnCount,
}: DataTableProps<TData>) {
    console.log("showCustomColumns", shimmerColumnCount)
    const table = useReactTable({
        data,
        columns,
        manualPagination: true,
        // pageCount: totalPages,
        // onSortingChange: setSorting,
        // onColumnFiltersChange: setColumnFilters,
        // onColumnVisibilityChange: setColumnVisibility,
        // onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        // getSortedRowModel: getSortedRowModel(),
        // state: {
        //     sorting,
        //     columnFilters,
        //     columnVisibility,
        //     rowSelection,
        //     // pagination: {
        //     //   pageIndex: currentPage - 1,
        //     //   pageSize: 20,
        //     // },
        // },
        // meta,
    });

    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);
    return (
        <div className="space-y-4">
            {/* TABLE */}
            <div className="rounded-md border bg-background">
                <Table>
                    {/* HEADER – always visible */}
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((header) => (
                                    <TableHead key={header.id} className="bg-muted/50">
                                        {flexRender(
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
                            <TableRow key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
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

            {/* PAGINATION FOOTER */}
            {!loading && (
                <div className="flex items-center justify-between text-sm">
                    <div className="flex-1 text-sm text-muted-foreground">
                        Showing <span className="font-medium">{start}</span>–
                        <span className="font-medium">{end}</span> of{" "}
                        <span className="font-medium">{total}</span> Customize auto response
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            disabled={page === 1}
                            onClick={() => onPageChange(1)}
                        >
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="outline"
                            size="icon"
                            disabled={page === 1}
                            onClick={() => onPageChange(page - 1)}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>

                        <span className="flex items-center justify-center min-w-[80px] text-sm font-medium px-2">
                            Page {page} of {totalPages}
                        </span>

                        <Button
                            variant="outline"
                            size="icon"
                            disabled={page === totalPages}
                            onClick={() => onPageChange(page + 1)}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>

                        <Button
                            variant="outline"
                            size="icon"
                            disabled={page === totalPages}
                            onClick={() => onPageChange(totalPages)}
                        >
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );

}
