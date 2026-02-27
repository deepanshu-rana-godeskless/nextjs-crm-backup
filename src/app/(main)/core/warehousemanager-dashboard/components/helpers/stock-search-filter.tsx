"use client";

import { useEffect, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { authUtils } from "@/lib/auth-utils";
import { getStockLocations } from "../../services";
import type { StockFilterValues } from "../../types/warehousemanagerdashboard";
import {
  STOCK_FILTER_EMPTY,
  ASSET_STATUS_LIST,
} from "../../lib/warehousemanager-dashboard-utils";

// ───────────────── Main Filter Bar ─────────────────
export function StockFilterBar({
  onSearch,
  onReset,
}: {
  onSearch: (filters: StockFilterValues) => void;
  onReset: () => void;
}) {
  const [filters, setFilters] = useState<StockFilterValues>(STOCK_FILTER_EMPTY);

  const [locations, setLocations] = useState<{ id: number | string; name: string }[]>([]);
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

  // ───────────────── Options Mapping (LOGIC UNCHANGED) ─────────────────
  const locationOptions: ComboBoxOption[] = locations.map((l) => ({
    label: l.name,
    value: String(l.id),
  }));

  const statusOptions: ComboBoxOption[] = ASSET_STATUS_LIST.map((s) => ({
    label: s,
    value: s,
  }));

  const hasAnyFilter = !!(
    filters.search_text ||
    filters.assetStatus ||
    filters.location
  );

  // ───────────────── Handlers (LOGIC UNCHANGED) ─────────────────
  const handleSearch = () => {
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(STOCK_FILTER_EMPTY);
    onReset();
  };

  // ───────────────── UI ─────────────────
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full py-2 px-1">

      {/* Search Input */}
      <div className="min-w-[140px] sm:min-w-[160px] max-w-[240px]">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <Input
            placeholder="Name or Serial No."
            value={filters.search_text}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                search_text: e.target.value,
              }))
            }
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-8 sm:pl-9 text-xs sm:text-sm h-8 sm:h-9 w-full"
          />
        </div>
      </div>

      {/* Status ComboBox */}
      <div className="min-w-[150px] sm:min-w-[170px] max-w-[200px]">
        <ComboBox
          options={statusOptions}
          value={filters.assetStatus || null}
          onChange={(v) =>
            setFilters((prev) => ({
              ...prev,
              assetStatus: v ?? "",
            }))
          }
          placeholder="Select Status"
          className="h-8 sm:h-9 text-xs sm:text-sm"
        />
      </div>

      {/* Location ComboBox */}
      <div className="min-w-[150px] sm:min-w-[170px] max-w-[220px]">
        <ComboBox
          options={locationOptions}
          value={filters.location ? String(filters.location) : null}
          onChange={(v) =>
            setFilters((prev) => ({
              ...prev,
              location: v ?? "",
            }))
          }
          placeholder="Select Location"
          disabled={locLoading}
          className="h-8 sm:h-9 text-xs sm:text-sm"
        />
      </div>

      {/* Search Button */}
      <Button
        onClick={handleSearch}
        size="sm"
        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 whitespace-nowrap"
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
        className="text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 whitespace-nowrap"
      >
        <X className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="hidden sm:inline">Reset Filters</span>
        <span className="sm:hidden">Clear</span>
      </Button>
    </div>
  );
}