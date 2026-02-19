"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getCategories, getStockByType, searchStock } from "../../services";
import type { Scope, CategoryItem, StockItem } from "../../types/warehousemanagerdashboard";
import {
  flattenAssetRow, inStockClass, rowNumber,
} from "../../lib/warehousemanager-dashboard-utils";
import {
  DrawerShell, TableSkeleton, EmptyRow, PaginationBar,
  useDrawerData, InlinePanel,
} from "./shared-drawer";
import { StockFilterBar, StockFilterValues } from "./stock-search-filter";

// ── Per-category asset panel with its own filter + pagination ─────────────────
function CategoryAssets({
  categoryId, scope,
}: {
  categoryId: number | string; scope: Scope;
}) {
  const [assets, setAssets] = useState<ReturnType<typeof flattenAssetRow>[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const activeFiltersRef = useRef<StockFilterValues | null>(null);

  const loadAll = useCallback(async (p: number) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await getStockByType(token, p, scope, "consumable");
      setAssets((res.data?.[0]?.results ?? []).map(flattenAssetRow));
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
    } catch {
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  const loadFiltered = useCallback(async (p: number, filters: StockFilterValues) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await searchStock(token, p, filters);
      setAssets((res.data?.[0]?.results ?? []).map(flattenAssetRow));
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
    } catch {
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load when panel opens
  useEffect(() => {
    let cancelled = false;
    activeFiltersRef.current = null;
    setPage(1);
    const load = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLoading(true);
      try {
        const res = await getStockByType(token, 1, scope, "consumable");
        if (!cancelled) {
          setAssets((res.data?.[0]?.results ?? []).map(flattenAssetRow));
          setTotalPages(res.data?.[0]?.total_pages ?? 1);
        }
      } catch {
        if (!cancelled) setAssets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [categoryId, scope]);

  const handleSearch = (filters: StockFilterValues) => {
    activeFiltersRef.current = filters;
    setPage(1);
    loadFiltered(1, filters);
  };

  const handleReset = () => {
    activeFiltersRef.current = null;
    setPage(1);
    loadAll(1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    if (activeFiltersRef.current) {
      loadFiltered(p, activeFiltersRef.current);
    } else {
      loadAll(p);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-2 pt-2 pb-1 border-b">
        <StockFilterBar onSearch={handleSearch} onReset={handleReset} />
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-10">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Serial No.</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Total</TableHead>
              <TableHead className="text-center">Available</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={6} rows={3} />
            ) : assets.length === 0 ? (
              <EmptyRow cols={6} message="No assets found" />
            ) : (
              assets.map((a, i) => (
                <TableRow key={`asset-${a.id}-${i}`}>
                  <TableCell className="text-center text-muted-foreground text-xs">
                    {rowNumber(page, i)}
                  </TableCell>
                  <TableCell className="font-medium text-sm">{a.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{a.serial_no}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-normal">{a.current_status}</Badge>
                  </TableCell>
                  <TableCell className="text-center tabular-nums font-semibold text-sm">
                    {a.total_qty || "—"}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn("tabular-nums font-semibold text-sm", inStockClass(a.avail_qty, a.total_qty))}>
                      {a.avail_qty || "—"}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 px-3 py-1.5 border-t shrink-0">
          <PaginationBar
            page={page}
            totalPages={totalPages}
            loading={loading}
            onChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

// ── InventoryTypesDrawer ──────────────────────────────────────────────────────
export function InventoryTypesDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  const { data, loading, page, totalPages, handlePageChange } =
    useDrawerData<CategoryItem>(open, getCategories, scope);

  const [expandedId, setExpandedId] = useState<number | string | null>(null);

  const toggleRow = (id: number | string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title="Inventory Types"
      onPanelClose={() => setExpandedId(null)}
      footer={
        <PaginationBar
          page={page}
          totalPages={totalPages}
          loading={loading}
          onChange={handlePageChange}
        />
      }
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-12">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-center">Total</TableHead>
              <TableHead className="text-center">In Stock</TableHead>
              <TableHead className="text-center">Assets</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={5} />
            ) : data.length === 0 ? (
              <EmptyRow cols={5} message="No inventory types found" />
            ) : (
              data.map((item, i) => {
                const rowId = item.category_id ?? i;
                const isOpen = expandedId === rowId;
                return (
                  <React.Fragment key={`cat-${rowId}`}>
                    <TableRow>
                      <TableCell className="text-center text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="font-medium">{item.category}</TableCell>
                      <TableCell className="text-center font-semibold tabular-nums">{item.total}</TableCell>
                      <TableCell className="text-center">
                        <span className={cn("font-semibold tabular-nums", inStockClass(item.in_stock, item.total))}>
                          {item.in_stock}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() => toggleRow(rowId)}
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200",
                            isOpen
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-400 dark:hover:bg-blue-900",
                          )}
                        >
                          <ChevronDown
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isOpen ? "rotate-0" : "-rotate-90",
                            )}
                          />
                          {isOpen ? "Hide" : "View"}
                        </button>
                      </TableCell>
                    </TableRow>

                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={5} className="p-0 border-0">
                        <InlinePanel
                          open={isOpen}
                          onClose={() => setExpandedId(null)}
                        >
                          {isOpen && <CategoryAssets categoryId={rowId} scope={scope} />}
                        </InlinePanel>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </DrawerShell>
  );
}