"use client";

import { ServiceCatalogTable } from "../helpers/service-catalog/data-table";
import { columns } from "../helpers/service-catalog/column";
import { useEffect, useState } from "react";
import {
  associateCatalogTask,
  deleteServiceCatalog,
  detachCatalogTask,
  getAllServiceCatalog,
  getLinkedServiceTasks,
} from "../../services/index";
import { authUtils } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { Briefcase, Plus } from "lucide-react";
import { LinkedServiceTasksModal } from "../helpers/service-catalog/linked-service-tasks-modal";
import { UnlinkConfirmDialog } from "../helpers/service-catalog/unlink-confirm-dialog";
import { DeleteConfirmDialog } from "../helpers/service-catalog/delete-confirm-dialog";
import { updateServiceCatalog } from "../../services/index";
import { UpdateServiceCatalogDialog } from "../helpers/service-catalog/update-service-catalog-dialog";
import { LinkServiceTasksModal } from "../helpers/service-catalog/link-service-tasks-modal";
import { AddServiceCatalogDialog } from "../helpers/service-catalog/add-service-catalog-dialog";
import { createServiceCatalog } from "../../services/index";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "../helpers/common/confirm-delete-dialog";

export default function ServiceCatalogPage() {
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
  const [shimmering, setShimmering] = useState(false);
  const [deleteCatalog, setDeleteCatalog] = useState<{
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
      const res = await getAllServiceCatalog(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
      setShimmering(false)
    }
    load();
  }, [page, token]);

  //  View click → open modal + load tasks
  const handleView = async (scId: number) => {
    setCatalogId(scId);
    setOpen(true);

    const res = await getLinkedServiceTasks(token, scId);
    const associatedTasks =
      res?.data?.[0]?.Associated_Tasks ?? [];

    setTasks(associatedTasks);
  };

  //  Open confirmation dialog
  const handleUnlinkClick = (task: any) => {
    setSelectedTask(task);
    setConfirmOpen(true);
  };

  //  Confirm unlink → API → refresh list
  const handleConfirmUnlink = async () => {
    if (!catalogId || !selectedTask) return;

    setLoading(true);

    try {
      //  Detach task
      await detachCatalogTask(token, {
        sc_id: catalogId,
        st_id: [selectedTask.id],
      });

      // Re-fetch linked tasks
      const res = await getLinkedServiceTasks(token, catalogId);

      const updatedTasks =
        res?.data?.[0]?.Associated_Tasks ?? [];

      // Update UI
      setTasks(updatedTasks);
      setConfirmOpen(false);

      // SUCCESS TOAST ONLY AFTER REFRESH
      toast.success("Service task unlinked successfully");
    } catch (error) {
      //  Any failure (detach or refresh)
      toast.error("Failed to unlink service task");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (row: any) => {
    setDeleteCatalog({
      id: row.id,
      name: row.name,
    });
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteCatalog) return;

    setDeleting(true);

    try {
      const deletedData = await deleteServiceCatalog(token, deleteCatalog.id);

      const res = await getAllServiceCatalog(token, page);
      setData(res.data?.[0]?.results ?? []);
      console.log("Deleted Data:", deletedData);
      if (deletedData.data?.[0]?.success_code == 1094) {
        toast.success("Service catalog deleted successfully");
        // condition matched
      } else {
        setConfirmDelete(true);
        setConfirmDeleteData(deletedData.data);
      }

      setDeleteOpen(false);
      setDeleteCatalog(null);
    } catch (err) {
      toast.error("Failed to delete service catalog");
    } finally {
      setDeleting(false);
    }
  };


  const handleEditClick = (row: any) => {
    setEditRow(row);
    setEditOpen(true);
  };

  const handleUpdateCatalog = async (formData: {
    name: string;
    description: string | null;
  }) => {
    if (!editRow) return;

    setUpdating(true);

    const payload = {
      id: editRow.id,
      name: formData.name,
      description: formData.description,
      discount: editRow.discount ?? null,
      is_deleted: editRow.is_deleted ?? false,
      created_by: editRow.created_by,
      last_updated_by: editRow.last_updated_by,
    };

    try {
      await updateServiceCatalog(token, editRow.id, payload);

      const res = await getAllServiceCatalog(token, page);
      setData(res.data?.[0]?.results ?? []);

      setEditOpen(false);
      toast.success("Service catalog updated successfully");
    } catch (error) {
      toast.error("Failed to update service catalog");
    } finally {
      setUpdating(false);
    }
  };



  const handleLinkClick = async (scId: number) => {
    setCatalogId(scId);
    setLinkOpen(true);

    const res = await getLinkedServiceTasks(token, scId);
    const excluded =
      res?.data?.[0]?.excluded_tasks ?? [];

    setExcludedTasks(excluded);
  };

  const handleLinkSave = async (taskIds: number[]) => {
    if (!catalogId) return;

    setLinking(true);

    try {
      await associateCatalogTask(token, {
        sc_id: catalogId,
        st_id: taskIds,
      });

      // Refresh linked tasks (optional but recommended)
      await getLinkedServiceTasks(token, catalogId);

      toast.success("Service tasks linked successfully");
      setLinkOpen(false);
    } catch (err) {
      toast.error("Failed to link service tasks");
    } finally {
      setLinking(false);
    }
  };

  const handleCreateCatalog = async (data: {
    name: string;
    description: string | null;
  }): Promise<boolean> => {
    setCreating(true);

    try {
      await createServiceCatalog(token, data);

      const res = await getAllServiceCatalog(token, page);
      setData(res.data?.[0]?.results ?? []);

      toast.success("Service catalog created successfully");
      return true; // SUCCESS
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
          <Briefcase className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Service Catalog</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Manage service offerings and catalog items
        </p>
        <div className="flex justify-end">
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-1 sm:px-3 py-1 sm:py-2 space-y-4">
        <ServiceCatalogTable
          columns={columns(handleView, handleDeleteClick, handleEditClick, handleLinkClick)}
          data={data}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          loading={shimmering}
        />

        {/*  View Modal */}
        <LinkedServiceTasksModal
          open={open}
          onClose={() => setOpen(false)}
          tasks={tasks}
          onUnlinkClick={handleUnlinkClick}
        />

        {/*  Confirmation Modal */}
        <UnlinkConfirmDialog
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirmUnlink}
          loading={loading}
        />
        <ConfirmDeleteDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          data={confirmDeleteData}
          title="Service Catalog"
          shortTitle="catalog"
          type="ticket"
        />
        <DeleteConfirmDialog
          open={deleteOpen}
          catalogName={deleteCatalog?.name}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
        />
        <UpdateServiceCatalogDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initialData={{
            name: editRow?.name,
            description: editRow?.description,
          }}
          loading={updating}
          onUpdate={handleUpdateCatalog}
        />
        <LinkServiceTasksModal
          open={linkOpen}
          onClose={() => setLinkOpen(false)}
          tasks={excludedTasks}
          onSave={handleLinkSave}
          loading={linking}
        />

        <AddServiceCatalogDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSave={handleCreateCatalog}
          loading={creating}
        />
      </div>

    </div>
  );
}
