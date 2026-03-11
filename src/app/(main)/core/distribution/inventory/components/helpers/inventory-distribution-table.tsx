"use client";

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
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
import { cn } from "@/lib/utils";

import "@tanstack/react-table";
import { useState } from "react";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData, TValue> {
        className?: string;
    }
}
interface DataTableProps<TData> {
    columns: ColumnDef<TData>[];
    data: TData[];
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    loading: boolean;
}

export function InventoryDistributionTable<TData>({
    columns,
    data,
    page,
    pageSize,
    total,
    onPageChange,
    loading,
}: DataTableProps<TData>) {
    const [sorting, setSorting] = useState<SortingState>([]);

    const table = useReactTable({
        data,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);

    return (
        <div className="space-y-4">
            {/* TABLE */}
            <div className="rounded-md border bg-background">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((hg, index) => (
                            <TableRow key={hg.id} >
                                {hg.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className={cn("bg-muted/50", header.column.columnDef.meta?.className, table.getAllColumns()[index]?.columnDef.meta?.className)}
                                    >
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
                        {loading ? (
                            [...Array(10)].map((_, rowIndex) => (
                                <TableRow key={`skeleton-${rowIndex}`}>
                                    {table.getHeaderGroups()[0]?.headers.map((header) => (
                                        <TableCell
                                            key={header.id}
                                            className={cn(
                                                "py-3",
                                                table.getAllColumns()[rowIndex]?.columnDef.meta?.className)}
                                        >
                                            <Skeleton className="h-6 w-full animate-pulse" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className={cn(
                                                "py-3",
                                                cell.column.columnDef.meta?.className
                                            )}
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

            {/* PAGINATION FOOTER */}
            {!loading && (
                <div className="flex items-center justify-between text-sm ">
                    <div className="text-muted-foreground">
                        Showing <span className="font-medium">{start}</span>–
                        <span className="font-medium">{end}</span> of{" "}
                        <span className="font-medium">{total}</span> Inventory Distribution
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
                </div>)}
        </div>
    );
}
