"use client";

import { useEffect, useState } from "react";
import { CheckSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authUtils } from "@/lib/auth-utils";
import { deleteChecklist, getAllChecklist, getAssociatedChecklists } from "../../services";
import { toast } from "sonner";
import { toastError } from "@/components/ui/sonner";
import { ChecklistTable } from "../helpers/checklist/checklist-table";
import { ChecklistColumns } from "../helpers/checklist/checklist-column";
import { DeleteChecklistConfirmDialog } from "../helpers/checklist/delete-checklist-confirm-dialog";
import { UpdateChecklistDialog } from "../helpers/checklist/update-checklist-dialog";
import { AddChecklistDialog } from "../helpers/checklist/add-checklist-dialog";
import { encrypt } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { flexRender } from "@tanstack/react-table";
import { Skeleton } from "antd";
import { table } from "console";
import { ConfirmDeleteDialog } from "../helpers/common/confirm-delete-dialog";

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
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [url, setUrl] = useState<string>("");
  const [deleteTask, setDeleteTask] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDeleteData, setConfirmDeleteData] = useState<any[]>([]);

  const pageSize = 20;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await getAllChecklist(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
      setLoading(false);
    }
    load();
  }, [page, token]);

  // View click → open modal + load tasks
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

        if (deletedChecklist.data?.[0]?.success_code == 1085) {
          toast.success(deletedChecklist?.data?.[0]?.msg);
          // condition matched
        } else {
          setConfirmDelete(true);
          setConfirmDeleteData(deletedChecklist.data);
        }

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
  const handleUpdateTask = (data: {
    name: string;
    tags: string | null;
    cost: string;
    form_link: string;
    id: string;
  }) => {
    setUpdating(true);
    setEditOpen(true);

    let link = data.form_link;
    if (link.includes("/form")) {
      link = link.replace("/form", "/edit");
    }
    const checklistID = data.id;
    if (!link) {
      return <span className="text-muted-foreground">—</span>;
    }
    const encryptedToken = encodeURIComponent(encrypt(token));
    const url = `${link}&adminAccessToken=${encryptedToken}&formId=${checklistID}`;
    setUrl(url);
  };

  const handleCreatTask = async () => {
    setAddOpen(true);
    setCreating(true);
    let link = data?.[0].form_link;
    if (link.includes("/form")) {
      link = link.replace("/form", "/");
    }
    if (!link) {
      return <span className="text-muted-foreground">—</span>;
    }
    const encryptedToken = encodeURIComponent(encrypt(token));
    const url = `${link}&adminAccessToken=${encryptedToken}`;
    setUrl(url);
  };
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <CheckSquare className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Checklists</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Create and manage task checklists
        </p>
        <div className="flex justify-end">
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-1 sm:px-3 py-1 sm:py-2 space-y-4">
        <ChecklistTable
          columns={ChecklistColumns(handleView, handleDeleteClick, handleEditClick)}
          data={data}
          page={page}
          pageSize={pageSize}
          total={total}
          loading={loading}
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
          url={url}
          onClose={() => setEditOpen(false)}
          initialData={{
            name: editRow?.form_name,
            tags: editRow?.tags,
            cost: editRow?.cost,
            form_link: editRow?.form_link,
            id: editRow?.id,
          }}
          loading={updating}
          onUpdate={handleUpdateTask}
        />

        <ConfirmDeleteDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          data={confirmDeleteData}
          title="Checklist"
          shortTitle="checklist"
          type="visit"
        />
        <AddChecklistDialog
          token={token}
          open={addOpen}
          onClose={() => setAddOpen(false)}
          initialData={{
            name: editRow?.form_name,
            tags: editRow?.tags,
            cost: editRow?.cost,
            form_link: editRow?.form_link,
            id: editRow?.id,
          }}
          createChecklist={handleCreatTask}
          loading={creating}
          url={url}
        />

      </div>

    </div>
  );
}