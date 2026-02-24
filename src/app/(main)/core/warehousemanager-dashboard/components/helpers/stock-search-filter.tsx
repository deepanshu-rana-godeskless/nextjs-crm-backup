"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Filter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getStockLocations } from "../../services";
import type { StockFilterValues } from "../../types/warehousemanagerdashboard";

const EMPTY_FILTERS: StockFilterValues = {
  search_text: "",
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

// ───────────────── Dropdown (UI aligned to Requestor) ─────────────────
function FilterDropdown({
placeholder,
  options,
  value,
  onSelect,
  onReset,
  loading,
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
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative min-w-[120px] sm:min-w-[140px] max-w-[180px]">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex items-center justify-between gap-2",
          "h-8 sm:h-9 px-3 rounded-md border border-input bg-background",
          "text-xs sm:text-sm w-full transition-colors",
          selected ? "text-foreground" : "text-muted-foreground"
        )}
      >
        <span className="truncate">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md overflow-hidden">
          {value !== "" && (
            <button
              type="button"
              onClick={() => {
                onReset();
                setOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted border-b"
            >
              Clear selection
            </button>
          )}

          {loading ? (
            <div className="px-3 py-4 text-xs text-center text-muted-foreground">
              Loading…
            </div>
          ) : options.length === 0 ? (
            <div className="px-3 py-4 text-xs text-center text-muted-foreground">
              No options
            </div>
          ) : (
            <div className="max-h-32 overflow-auto flex flex-col">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onSelect(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-muted",
                    opt.value === value &&
                      "bg-primary/10 text-primary font-medium"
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

// ───────────────── Main Filter Bar (UI matched) ─────────────────
export function StockFilterBar({
  onSearch,
  onReset,
}: {
  onSearch: (filters: StockFilterValues) => void;
  onReset: () => void;
}) {
  const [filters, setFilters] =
    useState<StockFilterValues>(EMPTY_FILTERS);

  const [locations, setLocations] = useState<
    { id: number | string; name: string }[]
  >([]);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const token = authUtils.getToken();
      if (!token) return;

      setLocLoading(true);
      try {
        const res = await getStockLocations(token);
        if (res.status && res.data?.[0]) {
          setLocations(res.data[0]);
        }
      } catch {
        setLocations([]);
      } finally {
        setLocLoading(false);
      }
    };

    load();
  }, []);

  const locationOptions = locations.map((l) => ({ label: l.name, value: l.id}));

  const statusOptions = STATUS_LIST.map((s) => ({ label: s, value: s}));

  const hasAnyFilter =
    !!(filters.search_text || filters.assetStatus || filters.location);

  const handleSearch = () => onSearch(filters);
  const handleReset = () => { setFilters(EMPTY_FILTERS); onReset(); };

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full py-2 px-1">

      {/* Search Input */}
      <div className="min-w-[140px] sm:min-w-[160px] max-w-[240px]">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <input
            type="text"
            placeholder="Name or Serial No."
            value={filters.search_text}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                search_text: e.target.value,
              }))
            }
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full rounded-md border border-input bg-background"
          />
        </div>
      </div>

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

      {/* Search Button */}
      <Button
        onClick={handleSearch}
        size="sm"
        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[70px] sm:min-w-[80px]"
      >
        <Filter className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="hidden sm:inline">Search</span>
        <span className="sm:hidden">Go</span>
      </Button>

      {/* Reset Button */}
      <Button
        onClick={handleReset}
        variant="outline"
        disabled={!hasAnyFilter}
        size="sm"
        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[60px] sm:min-w-[70px]"
      >
        <X className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="hidden sm:inline">Reset Filters</span>
        <span className="sm:hidden">Clear</span>
      </Button>
    </div>
  );
}