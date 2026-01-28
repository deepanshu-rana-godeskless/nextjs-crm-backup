"use client";

import { useEffect, useState, useMemo } from "react";
import { authUtils } from "@/lib/auth-utils";
import { editCustomizeResponse, getAllAutoResponses } from "../../services";
import { AutoResponseColumn } from "../helpers/customise-auto-response/auto-response-column";
import { AutoResponseTable } from "../helpers/customise-auto-response/auto-response-table";
import { cn } from "@/lib/utils";
import { Users, Plus, Bot } from "lucide-react";
import { Button } from "react-day-picker";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { UpdateAutoResponseDialog } from "../helpers/customise-auto-response/update-auto-response-dialog";

export default function CustomizeAutoResponsesView() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [customData, setCustomData] = useState<any[]>([]);
  const [editable, setEditable] = useState<'Yes' | 'No' | null>(null);
  const [total, setTotal] = useState(0);
  const [messageSort, setMessageSort] = useState<"asc" | "desc" | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(false);


  const pageSize = 20;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await getAllAutoResponses(token, page);
      const pageData = res.data?.[0];
      console.log("Shimmer equired 4", pageData?.results?.[0]?.custom_message)
      setCustomData(pageData?.results?.[0]?.custom_message);
      setData(pageData?.results ?? []);
      setTotal(pageData?.count ?? 0);

      setLoading(false);

    }

    load();
  }, [page, token]);

  const showCustomColumns = useMemo(() => {
    return data.some(
      (item) =>
        item.custom_message !== undefined &&
        item.editable !== undefined
    );
  }, [data]);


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

  const handleEditClick = (row: any) => {
    setEditRow(row);
    setEditOpen(true);
  };
  const handleUpdateTask = async (formData: {
    name: string;
    customMessage: string;
  }) => {
    if (!editRow) return;
    setUpdating(true);

    const payload = {
      message_number: editRow.message_number,
      default_message: formData.name,
      custom_message: formData.customMessage

    };

    try {
      const updateTask = await editCustomizeResponse(token, payload);
      if (updateTask.status === true) { // Check for explicit success
        const res = await getAllAutoResponses(token, page);
        setData(res.data?.[0]?.results ?? []);
        setEditOpen(false);
        console.log()
        toastSuccess(updateTask.data?.[0]?.msg);
      }
      else {
        console.log("ELSE")
        const innerData = updateTask.error;
        const parsedMessage = JSON.parse(innerData.message);
        const errorMsg = parsedMessage.error?.msg;
        console.log(errorMsg);
        toastError(errorMsg);
      }
    } catch (errorz: any) {
    } finally {
      setUpdating(false);
    }
  };
  const shimmerColumnCount = customData !== undefined ? 4 : 2

  return (
    <div className="space-y-4 p-4">
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Customize Auto Responses</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Set up automated response messages and workflows
        </p>

      </div>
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
        columns={AutoResponseColumn(messageSort, setMessageSort, customData, editable, showCustomColumns, handleEditClick)}
        data={sortedData}
        page={page}
        loading={loading}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
        shimmerColumnCount={shimmerColumnCount}

      />

      <UpdateAutoResponseDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={{
          name: editRow?.default_message,
          customMessage: editRow?.custom_message
        }}
        loading={updating}
        onUpdate={handleUpdateTask}
      />


    </div>
  );
}