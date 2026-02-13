"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ClipboardList, Plus } from 'lucide-react';
import { ServiceTaskTable } from '../helpers/service-tasks/service-task-table';
import { Button } from '@/components/ui/button';
import page from '../../page';
import { ServiceTaskColumn } from '../helpers/service-tasks/service-task-column';
import { authUtils } from "@/lib/auth-utils";
import { associateChecklist, createServiceTask, deleteServiceTask, detachChecklist, getAllServiceTask, getAssociatedChecklists, updateServiceTask } from "../../services";
import { LinkedChecklistModal } from "../helpers/service-tasks/linked-checklist-modal";
import { UnlinkChecklistConfirmDialog } from "../helpers/service-tasks/unlink-checklist-confirm-dialog";
import { toast } from "sonner";
import { DeleteServiceTaskConfirmDialog } from "../helpers/service-tasks/delete-service-task-confirm-dialog";
import { UpdateServiceTaskDialog } from "../helpers/service-tasks/update-service-task-dialog";
import { toastError } from "@/components/ui/sonner";
import { LinkChecklistModal } from "../helpers/service-tasks/link-checklist-modal";
import { AddServiceTaskDialog } from "../helpers/service-tasks/add-service-task-dialog";
import { ConfirmDeleteDialog } from "../helpers/common/confirm-delete-dialog";

export default function ServiceTasksView() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  const [open, setOpen] = useState(false);
  const [catalogId, setCatalogId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [excludedTasks, setExcludedTasks] = useState<any[]>([]);
  const [linking, setLinking] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [shimmering, setShimmering] = useState(false);
  const [deleteTask, setDeleteTask] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDeleteData, setConfirmDeleteData] = useState<any[]>([]);

  const pageSize = 10;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      setShimmering(true)
      const res = await getAllServiceTask(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
      setShimmering(false)
    }
    load();
  }, [page, token]);

  //  View click → open modal + load tasks
  const handleView = async (checklistId: number) => {
    setCatalogId(checklistId);
    setOpen(true);

    const res = await getAssociatedChecklists(token, checklistId);
    const associatedTasks =
      res?.data?.[0]?.associated ?? [];
    setTasks(associatedTasks);
  };

  const handleUnlinkClick = (task: any) => {
    setSelectedTask(task);
    setConfirmOpen(true);
  };


  const handleConfirmUnlink = async () => {
    if (!catalogId || !selectedTask) return;

    setLoading(true);

    try {
      // Detach task
      await detachChecklist(token, {
        st_id: catalogId,
        checklist_id: [selectedTask.id],
      });

      //  Re-fetch linked tasks
      const res = await getAssociatedChecklists(token, catalogId);

      const updatedTasks =
        res?.data?.[0]?.associated ?? [];

      //  Update UI
      setTasks(updatedTasks);
      setConfirmOpen(false);

      //  SUCCESS TOAST ONLY AFTER REFRESH
      toast.success("Service task unlinked successfully");
    } catch (error) {
      //  Any failure (detach or refresh)
      toast.error("Failed to unlink service task");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (row: any) => {
    setDeleteTask({
      id: row.id,
      name: row.name,
    });
    setDeleteOpen(true);
  };
  const handleConfirmDelete = async () => {
    if (!deleteTask) return;
    setDeleting(true);

    try {
      const deletedData = await deleteServiceTask(token, deleteTask.id);

      const res = await getAllServiceTask(token, page);
      setData(res.data?.[0]?.results ?? []);

       if (deletedData.data?.[0]?.success_code == 1090) {
        toast.success("Service task deleted successfully");
        // condition matched
      } else {
        setConfirmDelete(true);
        setConfirmDeleteData(deletedData.data);
      }
      setDeleteOpen(false);
      setDeleteTask(null);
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
    description: string | null;
    cost: string;
  }) => {
    if (!editRow) return;
    setUpdating(true);

    const payload = {
      id: editRow.id,
      name: formData.name,
      description: formData.description,
      discount: editRow.discount ?? null,
      created_by: editRow.created_by,
      last_updated_by: editRow.last_updated_by,
      time: editRow.time,
      cost: formData.cost === "" ? null : Number(formData.cost),
    };



    //  Optional validation
    if (payload.cost !== null && isNaN(payload.cost)) {
      toast.error("Cost must be a valid number");
      return false;
    }
    try {
      const updateTask = await updateServiceTask(token, editRow.id, payload);
      if (updateTask.status === true) { // Check for explicit success
        const res = await getAllServiceTask(token, page);
        setData(res.data?.[0]?.results ?? []);
        setEditOpen(false);
        toast.success("Service catalog updated successfully");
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
  const handleLinkClick = async (taskId: number) => {
    setCatalogId(taskId);
    setLinkOpen(true);

    const res = await getAssociatedChecklists(token, taskId);
    const excluded =
      res?.data?.[0]?.excluded ?? [];

    setExcludedTasks(excluded);
  };


  const handleLinkSave = async (checklistIds: number[]) => {
    if (!catalogId) return;

    setLinking(true);

    try {
      await associateChecklist(token, {
        st_id: catalogId,
        checklist_id: checklistIds,
      });

      // Refresh linked tasks (optional but recommended)
      const res = await getAssociatedChecklists(token, catalogId);
      const excluded =
        res?.data?.[0]?.excluded ?? [];

      setExcludedTasks(excluded);
      toast.success("Checklist linked successfully");
      // setLinkOpen(false);
    } catch (err) {
      toast.error("Failed to link Checklist");
    } finally {
      setLinking(false);
    }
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

      //  Optional validation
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
        return true; //  SUCCESS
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
      return false; // FAILURE
    } finally {
      setCreating(false);
    }
  };
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <ClipboardList className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Service Task</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Configure service tasks and workflows
        </p>
        <div className="flex justify-end">
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-1 sm:px-3 py-1 sm:py-2 space-y-4">

        <ServiceTaskTable
          columns={ServiceTaskColumn(handleView, handleDeleteClick, handleEditClick, handleLinkClick)}
          data={data}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          loading={shimmering}
        />
        <ConfirmDeleteDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          data={confirmDeleteData}
          title="Service Task"
          shortTitle="task"
          type="visit"
        />
        <LinkedChecklistModal
          open={open}
          onClose={() => setOpen(false)}
          tasks={tasks}
          onUnlinkClick={handleUnlinkClick}
        />

        <UnlinkChecklistConfirmDialog
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirmUnlink}
          loading={loading}
          tasks={selectedTask}

        />
        <DeleteServiceTaskConfirmDialog
          open={deleteOpen}
          taskName={deleteTask?.name}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
        />
        <UpdateServiceTaskDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initialData={{
            name: editRow?.name,
            description: editRow?.description,
            cost: editRow?.cost,
          }}
          loading={updating}
          onUpdate={handleUpdateTask}
        />
        <LinkChecklistModal
          open={linkOpen}
          onClose={() => setLinkOpen(false)}
          tasks={excludedTasks}
          onSave={handleLinkSave}
          loading={linking}
        />

        <AddServiceTaskDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSave={handleCreatTask}
          loading={creating}
        />
      </div>
    </div >
  );
}