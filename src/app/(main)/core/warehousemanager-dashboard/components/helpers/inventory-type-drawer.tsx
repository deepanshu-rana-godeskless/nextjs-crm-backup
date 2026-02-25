"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getCategories, getStockByInvType, searchStock } from "../../services";
import type { Scope, CategoryItem, StockFilterValues } from "../../types/warehousemanagerdashboard";
import {
  flattenAssetRow, inStockClass, rowNumber,
} from "../../lib/warehousemanager-dashboard-utils";
import {
  DrawerShell, TableSkeleton, EmptyRow, useDrawerData, InlinePanel,
} from "./shared-drawer";
import { StockFilterBar } from "./stock-search-filter";
import { FooterPagination } from "./footer-pagination";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const NESTED_PAGE_SIZE = 20;

function TruncatedDescription({ text }: { text: string | undefined }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (el) setIsTruncated(el.scrollWidth > el.clientWidth);
  }, [text]);

  const content = (
    <div
      ref={ref}
      className="truncate max-w-[200px] text-sm text-muted-foreground cursor-default"
    >
      {text || "—"}
    </div>
  );

  if (!isTruncated || !text) return content;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="top" align="start" className="max-w-xs break-words">
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// ── Per-category asset panel ──────────────────────────────────────────────────
function CategoryAssets({ categoryId, scope }: { categoryId: number | string; scope: Scope }) {
  const [assets, setAssets] = useState<ReturnType<typeof flattenAssetRow>[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const activeFiltersRef = React.useRef<StockFilterValues | null>(null);

  const loadAll = React.useCallback(async (p: number) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await getStockByInvType(token, p, scope, categoryId);
      setAssets((res.data?.[0]?.results ?? []).map(flattenAssetRow));
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
      setTotalCount(res.data?.[0]?.count ?? 0);
    } catch {
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  const loadFiltered = React.useCallback(async (p: number, filters: StockFilterValues) => {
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

  React.useEffect(() => {
    let cancelled = false;
    activeFiltersRef.current = null;
    setPage(1);
    const load = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLoading(true);
      try {
        const res = await getStockByInvType(token, 1, scope, categoryId);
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
    <div className="flex flex-col">
      {/* Filter bar */}
      <div className="px-3 py-1.5 border-b border-border/40 shrink-0">
        <StockFilterBar onSearch={handleSearch} onReset={handleReset} />
      </div>

      {/* Scrollable table */}
      <div className="overflow-y-auto" style={{ maxHeight: 180 }}>
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted/60">
            <TableRow className="hover:bg-transparent border-b border-border/40">
              <TableHead className="text-center w-10 text-xs h-8 py-0 text-muted-foreground">#</TableHead>
              <TableHead className="text-xs h-8 py-0 text-muted-foreground">Serial No.</TableHead>
              <TableHead className="text-xs h-8 py-0 text-muted-foreground">Name</TableHead>
              <TableHead className="text-center text-xs h-8 py-0 text-muted-foreground">Status</TableHead>
              <TableHead className="text-center text-xs h-8 py-0 text-muted-foreground">Qty</TableHead>
              <TableHead className="text-center text-xs h-8 py-0 text-muted-foreground">Available</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={6} rows={3} />
            ) : assets.length === 0 ? (
              <EmptyRow cols={6} message="No assets found" />
            ) : (
              assets.map((a, i) => (
                <TableRow
                  key={`asset-${a.id}-${i}`}
                  className="hover:bg-black/5 dark:hover:bg-white/5 border-b border-border/30 transition-colors"
                >
                  <TableCell className="text-center text-muted-foreground text-xs py-2">
                    {rowNumber(page, i)}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground py-2">{a.serial_no}</TableCell>
                  <TableCell className="font-medium text-sm py-2">{a.name}</TableCell>
                  <TableCell className="text-center py-2">
                    <Badge variant="outline" className="text-xs font-normal">{a.current_status}</Badge>
                  </TableCell>
                  <TableCell className="text-center tabular-nums font-semibold text-sm py-2">
                    {a.total_qty || "—"}
                  </TableCell>
                  <TableCell className="text-center py-2">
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
              <TableHead className="w-12">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="max-w-[120px]">Description</TableHead>
              <TableHead className="text-center">Total</TableHead>
              <TableHead className="text-center">In Stock</TableHead>
              <TableHead className="text-center w-12">View</TableHead>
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
                      <TableCell className="max-w-[120px]">
                        <TruncatedDescription text={item.description} />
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
                          {isOpen
                            ? <ChevronUp className="h-4 w-4" />
                            : <ChevronDown className="h-4 w-4" />
                          }
                        </button>
                      </TableCell>
                    </TableRow>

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