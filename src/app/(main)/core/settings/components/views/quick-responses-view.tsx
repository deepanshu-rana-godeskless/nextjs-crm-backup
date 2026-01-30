"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authUtils } from "@/lib/auth-utils";
import { removeSuggestion, getSuggestions, editSuggestion, createSuggestion } from "../../services";
import { toast } from "sonner";
import { toastError } from "@/components/ui/sonner";
import { QuickResponseColumn } from "../helpers/quick-response/quick-response-column";
import { QuickResponseTable } from "../helpers/quick-response/quick-response-table";
import { getSuggetion } from "../../../tickets/[ticket_id]/services";
import { UpdateSuggetionDialog } from "../helpers/quick-response/update-suggetion-dialog";
import { AddSuggetionDialog } from "../helpers/quick-response/add-suggetion-dialog";
import { DeleteQuickResponseConfirmDialog } from "../helpers/quick-response/delete-quick-response-dialog";

export default function QuickResponseView() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteSuggestion, setDeleteSuggestion] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);


  const pageSize = 10;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await getSuggestions(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
      setLoading(false)
    }
    load();
  }, [page, token]);


  const handleDeleteClick = (row: any) => {
    setDeleteSuggestion({
      id: row.id,
      name: row.msg_text,
    });
    setDeleteOpen(true);
  };
  const handleConfirmDelete = async () => {
    if (!deleteSuggestion) return;
    setDeleting(true);

    try {
      await removeSuggestion(token, deleteSuggestion.id);

      const res = await getSuggestions(token, page);
      setData(res.data?.[0]?.results ?? []);

      toast.success("Response deleted successfully");
      setDeleteOpen(false);
      setDeleteSuggestion(null);
    } catch (err) {
      toast.error("Failed to delete quick response");
    } finally {
      setDeleting(false);
    }
  };

  const handleEditClick = (row: any) => {
    setEditRow(row);
    setEditOpen(true);
  };
  const handleUpdateTask = async (formData: {
    name: string;
  }) => {
    if (!editRow) return;
    setUpdating(true);

    const payload = {
      id: editRow.id,
      msg_text: formData.name,

    };

    try {
      const updateTask = await editSuggestion(token, editRow.id, payload);
      if (updateTask.status === true) { // Check for explicit success
        const res = await getSuggetion(token, page);
        setData(res.data?.[0]?.results ?? []);
        setEditOpen(false);
        toast.success("Quick response updated successfully");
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





  const handleCreatTask = async (data: {
    name: string;
  }): Promise<boolean> => {
    setCreating(true);

    try {
      const payload = {
        msg_text: data.name,
      };


      const addedRes = await createSuggestion(token, payload);
      console.log(addedRes);
      if (addedRes.status === true) {
        const res = await getSuggetion(token, page);
        setData(res.data?.[0]?.results ?? []);

        toast.success("Quick response created successfully");
        return true;
      } else {
        console.log("ELSE")
        const innerData = addedRes.error;
        const parsedMessage = JSON.parse(innerData.message);
        const errorMsg = parsedMessage.error?.msg;
        console.log(errorMsg);
        toastError(errorMsg);
        return false
      }
    } catch (error) {
      toast.error("Failed to create quick response");
      return false;
    } finally {
      setCreating(false);
    }
  };
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Quick Responses</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          View and manage EULA and legal agreements
        </p>
        <div className="flex justify-end">
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-1 sm:px-3 py-1 sm:py-2 space-y-4">
        <QuickResponseTable
          columns={QuickResponseColumn(handleDeleteClick, handleEditClick,)}
          data={data}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          loading={loading}
        />
        <DeleteQuickResponseConfirmDialog
          open={deleteOpen}
          textName={deleteSuggestion?.name}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
        />
        <UpdateSuggetionDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initialData={{
            name: editRow?.msg_text,
          }}
          loading={updating}
          onUpdate={handleUpdateTask}
        />

        <AddSuggetionDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSave={handleCreatTask}
          loading={creating}
        />

      </div>
    </div>
  );
}