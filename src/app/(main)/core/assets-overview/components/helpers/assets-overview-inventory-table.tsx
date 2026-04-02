"use client";

import { useState, useMemo } from "react";
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    useReactTable,
    type ColumnFiltersState,
} from "@tanstack/react-table";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { INVENTORY_TABLE_DATA } from "../../lib/assets-overview-data";
import { inventoryTableColumns } from "./assets-overview-table-columns";
import type { AssetTab, AssetInventoryRow } from "../../types/assets-overview";

interface AssetsOverviewInventoryTableProps {
    activeTab: AssetTab;
}

export function AssetsOverviewInventoryTable({
    activeTab,
}: AssetsOverviewInventoryTableProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const filteredByTab: AssetInventoryRow[] = useMemo(() => {
        if (activeTab === "all") return INVENTORY_TABLE_DATA;
        if (activeTab === "consumables")
            return INVENTORY_TABLE_DATA.filter((r) => r.type === "Consumable");
        return INVENTORY_TABLE_DATA.filter((r) => r.type === "Hardware");
    }, [activeTab]);

    const table = useReactTable({
        data: filteredByTab,
        columns: inventoryTableColumns,
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        getCoreRowModel: getCoreRowModel(),
        state: {
            columnFilters,
            globalFilter: searchQuery,
        },
        onGlobalFilterChange: setSearchQuery,
        globalFilterFn: (row, _columnId, filterValue) => {
            const search = filterValue.toLowerCase();
            const r = row.original as AssetInventoryRow;
            return (
                r.name.toLowerCase().includes(search) ||
                r.address.toLowerCase().includes(search) ||
                r.ownerName.toLowerCase().includes(search) ||
                r.type.toLowerCase().includes(search) ||
                r.status.toLowerCase().includes(search)
            );
        },
        getRowId: (row) => String(row.id),
    });

    return (
        <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs">
            {/* Header */}
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between border-b">
                <div>
                    <h2 className="text-base font-semibold">
                        Asset Inventory Table
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Here&apos;s your inventory asset details
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search for something..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8 h-9 w-[220px] text-sm"
                        />
                    </div>
                    <Button variant="outline" size="sm" className="h-9 gap-1.5">
                        <SlidersHorizontal className="h-4 w-4" />
                        Filter
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-auto">
                <Table className="min-w-[700px]">
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className="bg-muted/50 text-xs font-medium"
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
                                    colSpan={inventoryTableColumns.length}
                                    className="py-8 text-center"
                                >
                                    <p className="text-muted-foreground">
                                        No assets found.
                                    </p>
                                </TableCell>
                            </TableRow>
                        ) : (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    className="hover:bg-muted/50 transition-colors"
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
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
