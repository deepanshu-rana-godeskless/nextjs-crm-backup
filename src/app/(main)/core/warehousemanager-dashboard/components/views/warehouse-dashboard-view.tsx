"use client";

import { useState } from "react";
import { InventorySectionCards } from "../helpers/warehousedashboard-section-cards";
import { StockTable } from "../helpers/stock-table";
import type { Scope } from "../../types/warehousemanagerdashboard";

export function WarehouseManagerDashboardView() {
  const [cardsScope, setCardsScope] = useState<Scope>("my");
  const [tableScope, setTableScope] = useState<Scope>("my");

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <InventorySectionCards scope={cardsScope} onScopeChange={setCardsScope} />
      <StockTable scope={tableScope} onScopeChange={setTableScope} />
    </div>
  );
}