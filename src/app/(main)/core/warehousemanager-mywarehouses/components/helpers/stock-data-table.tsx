"use client";

import * as React from "react";
import {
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

import { Skeleton } from "@/components/ui/skeleton";
import { WarehouseStock } from "../../types/warehousemanager-mywarehouses";
import { stockColumns } from "./stock-columns";

interface Props {
    visibleColumns: string[];
    stock: WarehouseStock[];
    page: number;
    error: string | null;
    loading: boolean;
}

export function StockDataTable({
    visibleColumns,
    stock,
    page,
    error,
    loading,
}: Props) {
    // add serial number
    const dataWithNo = React.useMemo(
        () =>
            stock.map((item, index) => ({
                ...item,
                no: (page - 1) * 10 + index + 1,
            })),
        [stock, page]
    );

    const columns = React.useMemo(
        () => stockColumns({ visibleColumns }),
        [visibleColumns]
    );

    const table = useReactTable({
        data: dataWithNo,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    // ===============================
    // LOADING SKELETON
    // ===============================
    if (loading) {
        return (
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((header) => (
                                    <TableHead key={header.id} className="text-center">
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
                        {Array.from({ length: 6 }).map((_, i) => (
                            <TableRow key={i}>
                                {table.getAllLeafColumns().map((col) => (
                                    <TableCell key={col.id} className="text-center">
                                        <Skeleton className="h-4 w-24 mx-auto" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

    // ===============================
    // RENDER TABLE
    // ===============================
    return (
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((hg) => (
                        <TableRow key={hg.id}>
                            {hg.headers.map((header) => (
                                <TableHead key={header.id} className="text-center">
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
                    {table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id} className="text-center">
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
                                colSpan={columns.length}
                                className="text-center py-6"
                            >
                                {error || "No stock found"}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}