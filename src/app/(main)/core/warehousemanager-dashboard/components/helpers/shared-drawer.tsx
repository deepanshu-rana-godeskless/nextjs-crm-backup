"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import type { Scope } from "../../types/warehousemanagerdashboard";
export { inStockClass } from "../../lib/warehousemanager-dashboard-utils";

// ── Scope Toggle ───────────────────────────────────────────────────────────────
export function ScopeToggle({
  scope, onChange, className,
}: {
  scope: Scope; onChange: (s: Scope) => void; className?: string;
}) {
  return (
    <Tabs
      value={scope}
      onValueChange={(v) => onChange(v as Scope)}
      className={cn("shrink-0", className)}
    >
      <TabsList className="h-8">
        <TabsTrigger value="all" className="text-xs px-3">All Warehouses</TabsTrigger>
        <TabsTrigger value="my" className="text-xs px-3">My Warehouses</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

// ── Search input ────────────────────────────────────────
export function SearchInput({
  value, onChange, placeholder = "Search…", className,
}: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-64 pr-8"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

// ── Drawer Shell ───────────────────────────────────────────────────────────────

export function DrawerShell({
  open, onClose, title, toolbar, children, footer, onPanelClose,
}: {
  open: boolean; onClose: () => void; title: string;
  toolbar?: React.ReactNode; children: React.ReactNode;
  footer?: React.ReactNode; onPanelClose?: () => void;
}) {
  // When the drawer closes, collapse any open inline panel
  useEffect(() => {
    if (!open) onPanelClose?.();
  }, [open]);

  return (
    <Drawer open={open} onOpenChange={onClose}>
      <DrawerContent className="h-[60vh] flex flex-col p-0 select-text">
        <DrawerHeader className="border-b px-5 py-3 shrink-0 flex items-center justify-center select-none">
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-3 p-4 flex-1 overflow-auto">
          {toolbar && (
            <div className="flex flex-wrap gap-2 items-center justify-between mb-1 select-none">
              {toolbar}
            </div>
          )}
          {children}
        </div>
        {footer && (
          <div className="flex justify-center items-center gap-2 px-5 py-2 bg-background border-t shrink-0 select-none">
            {footer}
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

// ── Table Helpers ──────────────────────────────────────────────────────────────
export const TableSkeleton = ({ cols, rows = 10 }: { cols: number; rows?: number }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <TableRow key={i}>
        {Array.from({ length: cols }).map((_, j) => (
          <TableCell key={j}><Skeleton className="h-4 w-full rounded" /></TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

export const EmptyRow = ({ cols, message }: { cols: number; message: string }) => (
  <TableRow>
    <TableCell colSpan={cols} className="text-center py-10 text-muted-foreground">
      {message}
    </TableCell>
  </TableRow>
);

export const PaginationBar = ({
  page, totalPages, loading, onChange,
}: {
  page: number; totalPages: number; loading: boolean; onChange: (p: number) => void;
}) => (
  <>
    <Button variant="outline" size="sm" onClick={() => onChange(page - 1)} disabled={page === 1 || loading}>
      Previous
    </Button>
    <span className="text-sm">
      Page <span className="font-medium">{page}</span> of{" "}
      <span className="font-medium">{totalPages}</span>
    </span>
    <Button variant="outline" size="sm" onClick={() => onChange(page + 1)} disabled={page === totalPages || loading}>
      Next
    </Button>
  </>
);

// ── Generic drawer data hook ───────────────────────────────────────────────────
export function useDrawerData<T>(
  open: boolean,
  fetcher: (token: string, page: number, scope: Scope) => Promise<{
    status: boolean;
    data: { results: T[]; count: number; total_pages: number }[];
  }>,
  scope: Scope,
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  const scopeRef = useRef(scope);
  const fetcherRef = useRef(fetcher);
  useEffect(() => { scopeRef.current = scope; }, [scope]);
  useEffect(() => { fetcherRef.current = fetcher; }, [fetcher]);

  const load = useCallback(async (p: number) => {
    const token = authUtils.getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetcherRef.current(token, p, scopeRef.current);
      setData(res.status && res.data[0] ? res.data[0].results : []);
      setTotalPages(res.data?.[0]?.total_pages ?? 1);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setPage(1);
    setSearch("");
    load(1);
  }, [open, scope, load]);

  const handlePageChange = useCallback((p: number) => {
    setPage(p);
    load(p);
  }, [load]);

  return { data, loading, page, totalPages, search, setSearch, handlePageChange };
}

// ── Inline expandable panel ────────────────────────────────────────────────────
const PANEL_HEIGHT = 180;

export function InlinePanel({
  open, children, onClose,
}: {
  open: boolean; children: React.ReactNode; onClose: () => void;
}) {
  return (
    <div
      style={{
        maxHeight: open ? PANEL_HEIGHT : 0,
        opacity: open ? 1 : 0,
        overflow: "hidden",
        transition: "max-height 0.3s ease-in-out, opacity 0.2s ease-in-out",
        pointerEvents: open ? "auto" : "none",
      }}
    >
      <div style={{ height: PANEL_HEIGHT }} className="border rounded-lg bg-muted/30 mt-1 flex flex-col">
        <div className="overflow-auto flex-1 p-1 select-text">{children}</div>
      </div>
    </div>
  );
}