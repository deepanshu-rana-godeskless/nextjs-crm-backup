"use client";

import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
  ColumnFiltersState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type Asset = {
  id: number;
  asset_code: string;
  name: string;
  asset_status: string;
  serial_no: string;
  root_asset_type_name: string;
  product_name?: string;
};

export interface AssetTableProps {
  data: Asset[];
  selectedAssetIds: number[];
  setSelectedAssetIds: (ids: number[]) => void;
  loading?: boolean;
  searchText: string;
  setSearchText: (text: string) => void;
  onSearch: (search?: string) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function AssetTable({ data, selectedAssetIds, setSelectedAssetIds, loading, searchText, setSearchText, onSearch, page, totalPages, onPageChange }: AssetTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

  // Controlled rowSelection: derive from selectedAssetIds
  const rowSelection = React.useMemo(() => {
    const sel: Record<string, boolean> = {};
    selectedAssetIds.forEach((id) => {
      sel[id.toString()] = true;
    });
    return sel;
  }, [selectedAssetIds]);

  // Handler for table selection changes
  const handleRowSelectionChange = React.useCallback((updater: any) => {
    // updater can be a function or a value
    let newSelection: Record<string, boolean>;
    if (typeof updater === 'function') {
      newSelection = updater(rowSelection);
    } else {
      newSelection = updater;
    }
    const ids = Object.entries(newSelection)
      .filter(([_, selected]) => selected)
      .map(([id]) => Number(id));
    setSelectedAssetIds(ids);
  }, [rowSelection, setSelectedAssetIds]);

  const columns: ColumnDef<Asset>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[140px]">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "asset_code",
      header: "Code",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[100px]">
          {row.getValue("asset_code")}
        </div>
      ),
    },
    {
      accessorKey: "serial_no",
      header: "Serial No.",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[120px]">
          {row.getValue("serial_no")}
        </div>
      ),
    },
    {
      accessorKey: "asset_status",
      header: "Status",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[100px]">
          {row.getValue("asset_status")}
        </div>
      ),
    },
    {
      accessorKey: "asset_location",
      header: "Location",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[140px]">
          {row.getValue("asset_location")}
        </div>
      ),
    },
  ];


  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: handleRowSelectionChange,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    getRowId: (row) => row.id.toString(),
  });

  return (
    <div className="w-full">
      <div className="flex items-center py-4 gap-2">
        <Input
          placeholder="Search by Name, Code, Serial No."
          value={searchText ?? ""}
          onChange={e => setSearchText(e.target.value)}
          className="max-w-xs h-8 py-1 text-xs"
        />
        <Button size="sm" onClick={() => onSearch(searchText)} disabled={loading} variant="default">Search</Button>
        <Button
          size="sm"
          variant="outline"
          disabled={loading || !searchText}
          onClick={() => {
            setSearchText("");
            onSearch && onSearch ("");
          }}
        >
          Reset
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="overflow-hidden rounded-md border">
        <Table className="text-xs">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Loading assets...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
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
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || loading}
          >
            Previous
          </Button>
          <span className="text-sm px-2">Page {page} of {totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || loading}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
