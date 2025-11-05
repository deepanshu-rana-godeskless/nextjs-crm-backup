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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Eye, DownloadIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { saveAs } from "file-saver";
import { authUtils } from "@/lib/auth-utils";
import { TicketsTablePagination } from "./tickets-table-pagination";
import { Skeleton } from "@/components/ui/skeleton";

interface TicketsDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  loading?: boolean;
  onPageChange?: (page: number) => void;
  onTableInstance?: (table: any) => void;
  meta?: Record<string, any>;
}

export function TicketsDataTable<TData, TValue>({
  columns,
  data,
  currentPage,
  totalPages,
  totalCount,
  loading = false,
  onPageChange,
  onTableInstance,
  meta,
}: TicketsDataTableProps<TData, TValue>) {

  // Table states
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});
  const [exportType, setExportType] = React.useState<string>("");

  // React Table instance config
  const table = useReactTable({
    data,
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

  // Lift table instance upward only once
  React.useEffect(() => {
    onTableInstance?.(table);
  }, [table, onTableInstance]);

  /** ✅ Memoized Visible Columns */
  const visibleColumns = React.useMemo(
    () =>
      table
        .getAllColumns()
        .filter((col) => col.getIsVisible() && col.id !== "select" && col.id !== "actions")
        .map((col) => ({
          id: col.id,
          label:
            typeof col.columnDef.header === "string"
              ? col.columnDef.header
              : col.id.charAt(0).toUpperCase() + col.id.slice(1).replace(/_/g, " "),
        })),
    [table]
  );

  /** ✅ Memoized Rows for Export */
  const exportRows = React.useMemo(() => {
    const selectedRows = table.getSelectedRowModel().rows;
    return selectedRows.length > 0 ? selectedRows.map((r) => r.original) : data;
  }, [data, table]);

  /** ✅ Export Handler (Triggered via useEffect) */
  React.useEffect(() => {
    if (!exportType) return;

    const runExport = async () => {
      const exportData = exportRows.map((row: any) => {
        const rowData: Record<string, any> = {};
        visibleColumns.forEach((col) => {
          const cellValue =
            col.id === "id"
              ? `TC-${row[col.id]?.toString().padStart(4, "0")}`
              : row[col.id]?.toString() || "";
          rowData[col.label] = cellValue;
        });
        return rowData;
      });

      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const fileName = `tickets_${timestamp}`;

      try {
        if (exportType === "xlsx" || exportType === "csv") {
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, "Tickets");

          XLSX.writeFile(wb, `${fileName}.${exportType}`);
        } else if (exportType === "pdf") {
          const autoTable = (await import("jspdf-autotable")).default;
          const doc = new jsPDF();
          autoTable(doc, {
            head: [visibleColumns.map((c) => c.label)],
            body: exportData.map((row) => visibleColumns.map((c) => row[c.label])),
          });
          doc.save(`${fileName}.pdf`);
        } else if (exportType === "docx") {
          const docx = await import("docx");
          const { Document, Packer, Paragraph, Table: DocTable, TableRow, TableCell, TextRun } =
            docx;

          const rows = [
            new TableRow({
              children: visibleColumns.map(
                (col) => new TableCell({ children: [new Paragraph(col.label)] })
              ),
            }),
            ...exportData.map(
              (row) =>
                new TableRow({
                  children: visibleColumns.map(
                    (col) =>
                      new TableCell({
                        children: [new Paragraph(new TextRun(row[col.label] ?? ""))],
                      })
                  ),
                })
            ),
          ];

          const docFile = new Document({ sections: [{ children: [new DocTable({ rows })] }] });
          const blob = await Packer.toBlob(docFile);
          saveAs(blob, `${fileName}.docx`);
        }

        toast.success("Export successful!", {
          description: `Your ${exportType.toUpperCase()} file was downloaded.`,
        });
      } catch (err) {
        console.error(err);
        toast.error("Export failed. Please retry.");
      } finally {
        setExportType(""); // Reset
      }
    };

    runExport();
  }, [exportType, exportRows, visibleColumns]);

  return (
    <div className="w-full space-y-4">
      {/* Toolbar */}
      <div className="flex justify-end py-2 gap-2">
        {/* Column Visibility */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Eye className="size-4 mr-1" />
              <span className="hidden sm:inline">Show Columns</span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-[200px]">
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((column) => {
                let label = column.id;
                if (typeof column.columnDef.header === "string") {
                  label = column.columnDef.header;
                } else if (column.columnDef.header && typeof column.columnDef.header === "function") {
                  // Try to extract the title prop if using DataTableColumnHeader
                  const headerFnStr = column.columnDef.header.toString();
                  const match = headerFnStr.match(/title=\"([^"]+)\"/);
                  if (match) label = match[1];
                } else if (column.id) {
                  // Fallback: prettify the id
                  label = column.id.charAt(0).toUpperCase() + column.id.slice(1).replace(/_/g, " ");
                }
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(v) => column.toggleVisibility(!!v)}
                  >
                    {label}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export Dropdown */}
        <Select value={exportType} onValueChange={setExportType}>
          <SelectTrigger className="w-32 sm:w-36 h-8 text-sm font-medium text-foreground">
            <span><DownloadIcon className="size-4 mr-1 text-foreground font-medium" /></span>
            <span className="text-foreground font-medium"><SelectValue placeholder="Export As" /></span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="xlsx" className="font-medium">Excel</SelectItem>
            <SelectItem value="csv" className="font-medium">CSV</SelectItem>
            <SelectItem value="docx" className="font-medium">Word</SelectItem>
            <SelectItem value="pdf" className="font-medium">PDF</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-md border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead key={header.id} className="whitespace-nowrap">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    {table.getVisibleFlatColumns().map((col) => (
                      <TableCell key={col.id}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="text-center h-24">
                    No tickets found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <TicketsTablePagination
        table={table}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={20}
        onPageChange={onPageChange}
      />
    </div>
  );
}
