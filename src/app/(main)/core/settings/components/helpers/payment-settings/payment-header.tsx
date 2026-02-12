"use client";

import * as React from "react";
import { Wallet } from "lucide-react";

export function PaymentSettingsHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 w-full py-2 px-1">
      {/* LEFT SIDE: Page Title */}
      <div className="flex items-center gap-3">
        <Wallet className="w-6 h-6 text-primary flex-shrink-0" />
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Payment Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Configure how payments are collected, processed, and secured.
          </p>
        </div>
      </div>
    </div>
  );
}