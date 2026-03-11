"use client";

import { useState } from "react";
import { InventorySectionCards } from "../helpers/warehousedashboard-section-cards";
import { StockDataTable } from "../helpers/stock-data-table";
import type { Scope } from "../../types/warehousemanagerdashboard";

export function WarehouseManagerDashboardView() {
  const [scope, setScope] = useState<Scope>("my");

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <InventorySectionCards scope={scope} onScopeChange={setScope} />
      <StockDataTable scope={scope} />
    </div>
  );
}