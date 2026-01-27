"use client";

import { useEffect, useState, useMemo } from "react";
import { authUtils } from "@/lib/auth-utils";
import { getAllAutoResponses } from "../../services";
import { AutoResponseColumn } from "../helpers/customise-auto-response/auto-response-column";
import { AutoResponseTable } from "../helpers/customise-auto-response/auto-response-table";
import { cn } from "@/lib/utils";

export default function CustomizeAutoResponsesView() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [messageSort, setMessageSort] = useState<"asc" | "desc" | null>(null);

  const pageSize = 20;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      const res = await getAllAutoResponses(token, page);

      const pageData = res.data?.[0];

      setData(pageData?.results ?? []);
      setTotal(pageData?.count ?? 0); // ✅ FIX
    }

    load();
  }, [page, token]);

  const sortedData = useMemo(() => {
    if (!messageSort) return data; // API order

    return [...data].sort((a, b) => {
      const aVal = a.default_message?.toLowerCase() ?? "";
      const bVal = b.default_message?.toLowerCase() ?? "";

      if (messageSort === "asc") {
        return aVal.localeCompare(bVal);
      }
      return bVal.localeCompare(aVal);
    });
  }, [data, messageSort]);

  return (
    <div className="space-y-4 p-4">
      <div
        className={cn(
          `
        flex items-start gap-3
        rounded-xl
        border
        px-5 py-4
        text-sm
        leading-relaxed

        /* LIGHT MODE */
        bg-amber-50
        border-amber-200
        text-amber-900

        /* DARK MODE */
        dark:bg-amber-950/40
        dark:border-amber-800
        dark:text-amber-200
        `,
        )}
      >

        <p className="leading-relaxed">
          If you want to change the communication settings to Customized Auto-Responses, go to the Server Configuration tab and select the option under Customer Support Auto-Responses.
        </p>
      </div>

      <AutoResponseTable
        columns={AutoResponseColumn(messageSort, setMessageSort)}
        data={sortedData}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
      />



    </div>
  );
}