"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getStockByType, searchStock } from "../../services";
import type { Scope, StockItem , StockFilterValues} from "../../types/warehousemanagerdashboard";
import {
  flattenStockRow, inStockClass, rowNumber,
} from "../../lib/warehousemanager-dashboard-utils";
import { DrawerShell, TableSkeleton, EmptyRow } from "./shared-drawer";
import { StockFilterBar } from "./stock-search-filter";
import { FooterPagination } from "./footer-pagination";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const PAGE_SIZE = 20;

// ── Data hook ─────────────────────────────────────────────────────────────────
function useStockData(open: boolean, scope: Scope, stockType: "consumable" | "non_consumable") {
  const [data, setData] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [activeFilters, setActiveFilters] = useState<StockFilterValues | null>(null);

  const scopeRef = useRef(scope);
  const stockTypeRef = useRef(stockType);
  const filtersRef = useRef<StockFilterValues | null>(null);
  useEffect(() => { scopeRef.current = scope; }, [scope]);
  useEffect(() => { stockTypeRef.current = stockType; }, [stockType]);
  useEffect(() => { filtersRef.current = activeFilters; }, [activeFilters]);

  const loadAll = useCallback(async (p: number) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await getStockByType(token, p, scopeRef.current, stockTypeRef.current);
      setData(res.status && res.data[0] ? res.data[0].results : []);
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
      setTotalCount(res.data?.[0]?.count ?? 0);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFiltered = useCallback(async (p: number, filters: StockFilterValues) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await searchStock(token, p, filters);
      setData(res.status && res.data[0] ? res.data[0].results : []);
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
      setTotalCount(res.data?.[0]?.count ?? 0);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setPage(1);
    setActiveFilters(null);
    loadAll(1);
  }, [open, scope, stockType, loadAll]);

  const handleSearch = useCallback((filters: StockFilterValues) => {
    setPage(1);
    setActiveFilters(filters);
    loadFiltered(1, filters);
  }, [loadFiltered]);

  const handleReset = useCallback(() => {
    setPage(1);
    setActiveFilters(null);
    loadAll(1);
  }, [loadAll]);

  const handlePageChange = useCallback((p: number) => {
    setPage(p);
    if (filtersRef.current) {
      loadFiltered(p, filtersRef.current);
    } else {
      loadAll(p);
    }
  }, [loadAll, loadFiltered]);

  return { data, loading, page, totalPages, totalCount, handleSearch, handleReset, handlePageChange };
}

// ── Drawer ────────────────────────────────────────────────────────────────────
function StockDrawer({
  open, onClose, title, scope, stockType,
}: {
  open: boolean; onClose: () => void; title: string;
  scope: Scope; stockType: "consumable" | "non_consumable";
}) {
  const {
    data, loading, page, totalPages, totalCount,
    handleSearch, handleReset, handlePageChange,
  } = useStockData(open, scope, stockType);

  const rows = data.map(flattenStockRow);

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title={title}
      toolbar={<StockFilterBar onSearch={handleSearch} onReset={handleReset} />}
      footer={
        <FooterPagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          loading={loading}
          onPageChange={handlePageChange}
          itemLabel="items"
        />
      }
    >
      <div className="overflow-auto select-text h-full">
        <Table className="w-full">
          <TableHeader className="sticky top-0 bg-background z-10">
            <TableRow>
              <TableHead className="text-center w-12">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Serial No.</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="w-[180px]">Location</TableHead>
              <TableHead className="text-center">Inv. Type</TableHead>
              <TableHead className="text-center">Total Qty</TableHead>
              <TableHead className="text-center">Avail. Qty</TableHead>
              <TableHead className="text-center">Cost</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={9} />
            ) : rows.length === 0 ? (
              <EmptyRow cols={9} message={`No ${title.toLowerCase()} found`} />
            ) : (
              rows.map((row, idx) => (
                <TableRow key={`stock-${row.id}-${idx}`}>
                  <TableCell className="text-center text-muted-foreground">
                    {rowNumber(page, idx)}
                  </TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{row.serial_no}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-xs font-normal whitespace-nowrap">
                      {row.current_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[180px]">
                    {row.location ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="truncate text-muted-foreground text-sm">
                            {row.location}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          {row.location}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="text-xs font-normal">{row.inv_type}</Badge>
                  </TableCell>
                  <TableCell className="text-center tabular-nums font-semibold">
                    {row.total_qty > 0 ? row.total_qty : "—"}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn(
                      "tabular-nums font-semibold",
                      row.total_qty === 0
                        ? "text-muted-foreground"
                        : inStockClass(row.avail_qty, row.total_qty),
                    )}>
                      {row.total_qty > 0 ? row.avail_qty : "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    {row.purchase_cost != null ? `$${row.purchase_cost}` : "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </DrawerShell>
  );
}

// ── Exports ───────────────────────────────────────────────────────────────────
export function ConsumablesDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  return (
    <StockDrawer
      open={open} onClose={onClose}
      title="Consumables" scope={scope} stockType="consumable"
    />
  );
}

export function NonConsumablesDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  return (
    <StockDrawer
      open={open} onClose={onClose}
      title="Non-Consumables" scope={scope} stockType="non_consumable"
    />
  );
}