"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getStockLocations } from "../../services";

// ── Types ──────────────────────────────────────────────────────────────────────
export type StockFilterValues = {
  assetName: string;
  assetSerial: string;
  assetStatus: string;
  location: string | number;
};

const EMPTY_FILTERS: StockFilterValues = {
  assetName: "",
  assetSerial: "",
  assetStatus: "",
  location: "",
};

const STATUS_LIST = [
  "Idle",
  "Ready to Deploy",
  "Checked-in",
  "Faulty",
  "End of Life",
  "In Transit",
  "In-repair",
];

// ── Dropdown ───────────────────────────────────────────────────────────────────
function FilterDropdown({
  placeholder, options, value, onSelect, onReset, loading,
}: {
  placeholder: string;
  options: { label: string; value: string | number }[];
  value: string | number;
  onSelect: (v: string | number) => void;
  onReset: () => void;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex items-center justify-between gap-2 h-9 px-3 rounded-md border border-input bg-background",
          "text-sm transition-colors min-w-[148px]",
          "hover:border-ring/60 focus:outline-none focus:ring-2 focus:ring-ring/30",
          selected ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full min-w-[180px] rounded-md border border-border bg-popover text-popover-foreground shadow-md overflow-hidden">
          {value !== "" && (
            <button
              type="button"
              onClick={() => { onReset(); setOpen(false); }}
              className="w-full px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted transition-colors border-b border-border"
            >
              Clear selection
            </button>
          )}
          {loading ? (
            <div className="px-3 py-4 text-xs text-center text-muted-foreground">Loading…</div>
          ) : options.length === 0 ? (
            <div className="px-3 py-4 text-xs text-center text-muted-foreground">No options</div>
          ) : (
            <div className="max-h-28 overflow-auto flex flex-col">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onSelect(opt.value); setOpen(false); }}
                  className={cn(
                    "w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors",
                    opt.value === value && "bg-primary/10 text-primary font-medium",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main filter bar ────────────────────────────────────────────────────────────
export function StockFilterBar({
  onSearch, onReset,
}: {
  onSearch: (filters: StockFilterValues) => void;
  onReset: () => void;
}) {
  const [filters, setFilters] = useState<StockFilterValues>(EMPTY_FILTERS);
  const [locations, setLocations] = useState<{ id: number | string; name: string }[]>([]);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLocLoading(true);
      try {
        const res = await getStockLocations(token);
        if (res.status && res.data?.[0]) setLocations(res.data[0]);
      } catch {
        setLocations([]);
      } finally {
        setLocLoading(false);
      }
    };
    load();
  }, []);

  const locationOptions = locations.map((l) => ({ label: l.name, value: l.id }));
  const statusOptions = STATUS_LIST.map((s) => ({ label: s, value: s }));
  const hasAnyFilter = !!(filters.assetName || filters.assetSerial || filters.assetStatus || filters.location);

  const handleSearch = () => onSearch(filters);
  const handleReset = () => { setFilters(EMPTY_FILTERS); onReset(); };

  return (
    <div className="flex flex-wrap items-center gap-2 w-full">

      {/* Filters — LEFT */}
      <input
        type="text"
        placeholder="Name"
        value={filters.assetName}
        onChange={(e) => setFilters((p) => ({ ...p, assetName: e.target.value }))}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors w-32"
      />

      <input
        type="text"
        placeholder="Serial No."
        value={filters.assetSerial}
        onChange={(e) => setFilters((p) => ({ ...p, assetSerial: e.target.value }))}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors w-32"
      />

      <FilterDropdown
        placeholder="Select Status"
        options={statusOptions}
        value={filters.assetStatus}
        onSelect={(v) => setFilters((p) => ({ ...p, assetStatus: String(v) }))}
        onReset={() => setFilters((p) => ({ ...p, assetStatus: "" }))}
      />

      <FilterDropdown
        placeholder="Select Location"
        options={locationOptions}
        value={filters.location}
        onSelect={(v) => setFilters((p) => ({ ...p, location: v }))}
        onReset={() => setFilters((p) => ({ ...p, location: "" }))}
        loading={locLoading}
      />

      {/* Divider */}
      <div className="h-6 w-px bg-border" />

      {/* Search + Reset — after filters */}
      <Button type="button" size="sm" onClick={handleSearch} className="h-9 gap-1.5">
        <Search className="h-3.5 w-3.5" />
        Search
      </Button>

      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={handleReset}
        disabled={!hasAnyFilter}
        className="h-9 gap-1.5"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </Button>

    </div>
  );
}