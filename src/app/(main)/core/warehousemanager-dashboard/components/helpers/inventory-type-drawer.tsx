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
import type { Scope, CategoryItem, StockFilterValues } from "../../types/warehousemanagerdashboard";
import {
  flattenAssetRow, inStockClass, rowNumber,
} from "../../lib/warehousemanager-dashboard-utils";
import {
  DrawerShell, TableSkeleton, EmptyRow, useDrawerData, InlinePanel,
} from "./shared-drawer";
import { StockFilterBar } from "./stock-search-filter";
import { FooterPagination } from "./footer-pagination";
import { Tooltip, TooltipContent, TooltipProvider,TooltipTrigger} from "@/components/ui/tooltip";

const NESTED_PAGE_SIZE = 20;

// ── Per-category asset panel ──────────────────────────────────────────────────
function CategoryAssets({
  categoryId,
  scope,
}: {
  categoryId: number | string;
  scope: Scope;
}) {
  const [assets, setAssets] = useState<ReturnType<typeof flattenAssetRow>[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const activeFiltersRef = useRef<StockFilterValues | null>(null);

  const loadAll = useCallback(async (p: number) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await getStockByType(token, p, scope, "consumable");
      setAssets((res.data?.[0]?.results ?? []).map(flattenAssetRow));
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
      setTotalCount(res.data?.[0]?.count ?? 0);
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
      setTotalCount(res.data?.[0]?.count ?? 0);
    } catch {
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, []);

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
          setTotalCount(res.data?.[0]?.count ?? 0);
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
    if (activeFiltersRef.current) loadFiltered(p, activeFiltersRef.current);
    else loadAll(p);
  };

return (
  <div className="flex flex-col" style={{ height: 220 }}>

    {/* Pinned filter bar */}
    <div className="px-3 py-1.5 border-b border-border/40 shrink-0">
      <StockFilterBar onSearch={handleSearch} onReset={handleReset} />
    </div>

    {/* Single scrollable area with sticky header */}
    <div className="flex-1 overflow-y-auto min-h-0">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-muted/40">
          <TableRow className="hover:bg-transparent border-b border-border/40">
            <TableHead className="text-center w-10 text-xs h-7 py-0 text-muted-foreground">No.</TableHead>
            <TableHead className="text-xs h-7 py-0 text-muted-foreground">Name</TableHead>
            <TableHead className="text-xs h-7 py-0 text-muted-foreground">Serial No.</TableHead>
            <TableHead className="text-xs h-7 py-0 text-muted-foreground">Status</TableHead>
            <TableHead className="text-center text-xs h-7 py-0 text-muted-foreground">Total</TableHead>
            <TableHead className="text-center text-xs h-7 py-0 text-muted-foreground">Available</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableSkeleton cols={6} rows={2} />
          ) : assets.length === 0 ? (
            <EmptyRow cols={6} message="No assets found" />
          ) : (
            assets.map((a, i) => (
              <TableRow
                key={`asset-${a.id}-${i}`}
                className="hover:bg-black/5 dark:hover:bg-white/5 border-b border-border/30 transition-colors"
              >
                <TableCell className="text-center text-muted-foreground text-xs py-1.5">
                  {rowNumber(page, i)}
                </TableCell>
                <TableCell className="font-medium text-sm py-1.5">{a.name}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground py-1.5">{a.serial_no}</TableCell>
                <TableCell className="py-1.5">
                  <Badge variant="outline" className="text-xs font-normal">{a.current_status}</Badge>
                </TableCell>
                <TableCell className="text-center tabular-nums font-semibold text-sm py-1.5">
                  {a.total_qty || "—"}
                </TableCell>
                <TableCell className="text-center py-1.5">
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

    {/* Pinned pagination footer */}
    <div className="px-3 py-1.5 border-t border-border/40 shrink-0">
      <FooterPagination
        currentPage={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={NESTED_PAGE_SIZE}
        loading={loading}
        onPageChange={handlePageChange}
        itemLabel="assets"
      />
    </div>

  </div>
);
}

// ── InventoryTypesDrawer ──────────────────────────────────────────────────────
export function InventoryTypesDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  const { data, loading, page, totalPages, totalCount, pageSize, handlePageChange } =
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
        <FooterPagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          loading={loading}
          onPageChange={handlePageChange}
          itemLabel="types"
        />
      }
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-center">Total</TableHead>
              <TableHead className="text-center">In Stock</TableHead>
              <TableHead className="text-center w-12">View Stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={6} />
            ) : data.length === 0 ? (
              <EmptyRow cols={6} message="No inventory types found" />
            ) : (
              data.map((item, i) => {
                const rowId = item.category_id ?? i;
                const isOpen = expandedId === rowId;
                return (
                  <React.Fragment key={`cat-${rowId}`}>
                    {/* Parent row */}
                    <TableRow
                      className={cn(
                        "transition-colors",
                        isOpen && "bg-muted/60 hover:bg-muted/60",
                      )}
                    >
                      <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="font-medium">{item.category}</TableCell>
                      <TableCell className="max-w-[200px]">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate cursor-default">
                                {item.description || "—"}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" align="start" className="max-w-xs break-words">
                              {item.description}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="text-center font-semibold tabular-nums">{item.total}</TableCell>
                      <TableCell className="text-center">
                        <span className={cn("font-semibold tabular-nums", inStockClass(item.in_stock, item.total))}>
                          {item.in_stock}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() => toggleRow(rowId)}
                          aria-label={isOpen ? "Collapse" : "Expand"}
                          className={cn(
                            "inline-flex items-center justify-center size-7 rounded-md transition-all duration-150",
                            isOpen
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              isOpen ? "rotate-0" : "-rotate-90",
                            )}
                          />
                        </button>
                      </TableCell>
                    </TableRow>

                    {/* Nested panel row — colSpan must match total column count (6) */}
                    <TableRow className="hover:bg-transparent border-0 p-0">
                      <TableCell colSpan={6} className="p-0 border-0">
                        <InlinePanel open={isOpen} onClose={() => setExpandedId(null)}>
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