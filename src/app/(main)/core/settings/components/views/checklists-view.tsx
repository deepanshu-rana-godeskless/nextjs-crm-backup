"use client";

import { useEffect, useState } from "react";
import {  Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authUtils } from "@/lib/auth-utils";
import {  createServiceTask, deleteChecklist, getAllChecklist, getAllServiceTask, getAssociatedChecklists} from "../../services";
import { toast } from "sonner";
import { toastError } from "@/components/ui/sonner";
import { ChecklistTable } from "../helpers/checklist/checklist-table";
import { ChecklistColumns } from "../helpers/checklist/checklist-column";
import { DeleteChecklistConfirmDialog } from "../helpers/checklist/delete-checklist-confirm-dialog";
import { UpdateChecklistDialog } from "../helpers/checklist/update-checklist-dialog";
import { AddChecklistDialog } from "../helpers/checklist/add-checklist-dialog";

export default function ChecklistView() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  const [open, setOpen] = useState(false);
  const [catalogId, setCatalogId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [excludedTasks, setExcludedTasks] = useState<any[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTask, setDeleteTask] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);


  const pageSize = 10;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      const res = await getAllChecklist(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
    }
    load();
  }, [page, token]);

  // ✅ View click → open modal + load tasks
  const handleView = async (checklistId: number) => {
    setCatalogId(checklistId);
    setOpen(true);

    const res = await getAssociatedChecklists(token, checklistId);
    const associatedTasks =
      res?.data?.[0]?.associated ?? [];
    setTasks(associatedTasks);
  };
  const handleDeleteClick = (row: any) => {
    setDeleteTask({
      id: row.id,
      name: row.form_name,
    });
    setDeleteOpen(true);
  };
  const handleConfirmDelete = async () => {
    if (!deleteTask) return;
    setDeleting(true);

    try {
      const deletedChecklist = await deleteChecklist(token, deleteTask.id);
      if (deletedChecklist.status === true) {
        const res = await getAllChecklist(token, page);
        setData(res.data?.[0]?.results ?? []);

        toast.success(deletedChecklist?.data?.[0]?.msg);
        setDeleteOpen(false);
        setDeleteTask(null);
      }
    } catch (err) {
      toast.error("Failed to delete service task");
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
    tags: string | null;
    cost: string;
  }) => {
    setUpdating(true);
  };
  const handleLinkClick = async (taskId: number) => {
    setCatalogId(taskId);
    setLinkOpen(true);

    const res = await getAssociatedChecklists(token, taskId);
    const excluded =
      res?.data?.[0]?.excluded ?? [];

    setExcludedTasks(excluded);
  };

  const handleCreatTask = async (data: {
    name: string;
    description: string | null;
    cost: string;
  }): Promise<boolean> => {
    setCreating(true);

    try {
      const payload = {
        name: data.name,
        description: data.description,
        cost: data.cost === "" ? null : Number(data.cost),
      };

      // ❗ Optional validation
      if (payload.cost !== null && isNaN(payload.cost)) {
        toast.error("Cost must be a valid number");
        return false;
      }

      const addedRes = await createServiceTask(token, payload);
      console.log(addedRes);
      if (addedRes.status === true) {
        const res = await getAllServiceTask(token, page);
        setData(res.data?.[0]?.results ?? []);

        toast.success("Service catalog created successfully");
        return true; // ✅ SUCCESS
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
      toast.error("Failed to create service catalog");
      return false; // ❌ FAILURE
    } finally {
      setCreating(false);
    }
  };
  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-end">
        <Button className="gap-2" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add New Checklist Form
        </Button>
      </div>

      <ChecklistTable
        columns={ChecklistColumns(handleView, handleDeleteClick)}
        data={data}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage} token={""} />

      <DeleteChecklistConfirmDialog
        open={deleteOpen}
        checklistName={deleteTask?.name}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
      <UpdateChecklistDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={{
          name: editRow?.form_name,
          tags: editRow?.tags,
          cost: editRow?.cost,
        }}
        loading={updating}
        onUpdate={handleUpdateTask}
      />
     

      <AddChecklistDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={handleCreatTask}
        loading={creating}
      />

    </div>
  );
}