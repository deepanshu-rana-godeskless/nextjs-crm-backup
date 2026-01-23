
"use client";

import { ServiceCatalogTable } from "../helpers/service-catalog/data-table";
import { columns } from "../helpers/service-catalog/column";
import { useEffect, useState } from "react";
import {
  associateCatalogTask,
  deleteAgreement,
  deleteServiceCatalog,
  detachCatalogTask,
  getAllServiceCatalog,
  getEulaList,
  getLinkedServiceTasks,
  saveEula,
  updateEula,
} from "../../services/index";
import { authUtils } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { LinkedServiceTasksModal } from "../helpers/service-catalog/linked-service-tasks-modal";
import { UnlinkConfirmDialog } from "../helpers/service-catalog/unlink-confirm-dialog";
import { DeleteConfirmDialog } from "../helpers/service-catalog/delete-confirm-dialog";
import { updateServiceCatalog } from "../../services/index";
import { UpdateServiceCatalogDialog } from "../helpers/service-catalog/update-service-catalog-dialog";
import { LinkServiceTasksModal } from "../helpers/service-catalog/link-service-tasks-modal";
import { AddServiceCatalogDialog } from "../helpers/service-catalog/add-service-catalog-dialog";
import { createServiceCatalog } from "../../services/index";
import { toast } from "sonner";
import { EulaTable } from "../helpers/end-user-license-agreement/Eula-table";
import { EulaColumns } from "../helpers/end-user-license-agreement/Eula-columns";
import { DeleteConfirmEulaDialog } from "../helpers/end-user-license-agreement/delete-eula-dialog";
import { UpdateEulaDialog } from "../helpers/end-user-license-agreement/update-eula-dialog";
import { AddEulaDialog } from "../helpers/end-user-license-agreement/add-eula-dialog";
import { ViewEulaDialog } from "../helpers/end-user-license-agreement/view-eula-dialog";

export default function EndUserLicenseAgreementView() {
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
  const [deleteEula, setDeleteEula] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [viewOpen, setViewOpen] = useState(false);
  const [viewData, setViewData] = useState<any>(null);

  const handleRowClick = (row: any) => {
    setViewData(row);
    setViewOpen(true);
  };

  const pageSize = 20;
  const token = authUtils.getToken() || "";

  useEffect(() => {
    async function load() {
      const res = await getEulaList(token, page);
      const list = res.data?.[0]?.results ?? [];
      setData(list);
      setTotal(list?.length ?? list.length);
    }
    load();
  }, [page, token]);

  // ✅ View click → open modal + load tasks
  const handleView = async (scId: number) => {
    setCatalogId(scId);
    setOpen(true);

    const res = await getLinkedServiceTasks(token, scId);
    const associatedTasks =
      res?.data?.[0]?.results ?? [];

    setTasks(associatedTasks);
  };

  // ✅ Open confirmation dialog
  const handleUnlinkClick = (task: any) => {
    setSelectedTask(task);
    setConfirmOpen(true);
  };

  // ✅ Confirm unlink → API → refresh list
  const handleConfirmUnlink = async () => {
    if (!catalogId || !selectedTask) return;

    setLoading(true);

    try {
      // 1️⃣ Detach task
      await detachCatalogTask(token, {
        sc_id: catalogId,
        st_id: [selectedTask.id],
      });

      // 2️⃣ Re-fetch linked tasks
      const res = await getLinkedServiceTasks(token, catalogId);

      const updatedTasks =
        res?.data?.[0]?.Associated_Tasks ?? [];

      // 3️⃣ Update UI
      setTasks(updatedTasks);
      setConfirmOpen(false);

      // ✅ 4️⃣ SUCCESS TOAST ONLY AFTER REFRESH
      toast.success("Service task unlinked successfully");
    } catch (error) {
      // ❌ Any failure (detach or refresh)
      toast.error("Failed to unlink service task");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (row: any) => {
    setDeleteEula({
      id: row.id,
      name: row.version,
    });
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteEula) return;

    setDeleting(true);

    try {
      const deleted = await deleteAgreement(token, deleteEula.id);
      console.log("deleteddeleteddeleteddeleteddeleteddeleted", deleted, deleteEula.id)
      if (deleted.status === true) {
        const res = await getEulaList(token, page);
        console.log("resresresresresresresresresresres"), res
        const list = res.data?.[0]?.results;
        setData(list ?? []);
        toast.success("Agreement deleted successfully");
        setDeleteOpen(false);
        setDeleteEula(null);
      } else {
        toast.error("Failed to delete agreement");
      }
    } catch (err) {
      toast.error("Failed to delete agreement");
    } finally {
      setDeleting(false);
    }
  };


  const handleEditClick = (row: any) => {
    setEditRow(row);
    console.log("ROWROWROWROWORWROWROWORWORWOROW", row)
    setEditOpen(true);
  };


  const handleSaveDraftEula = async (data: {
    version: string;
    description: string | null;
  }) => {
    setUpdating(true);
    setCreating(true);
    const payload = {
      license_version: data.version,
      draft_data: data.description,

    };
    try {
      await updateEula(token, payload);

      const res = await getEulaList(token, page);
      setData(res.data?.[0]?.results ?? []);

      setEditOpen(false);
      toast.success("Agreement updated successfully");
    } catch (error) {
      toast.error("Failed to update service catalog");
    } finally {
      setUpdating(false);
       setCreating(false);
    }
  };

  saveEula


  const handleSavePublishEula = async (data: {
    version: string;
    description: string | null;
  }) => {
    setUpdating(true);
    setCreating(true);
    const payload = {
      license_version: data.version,
      user_agreement_data: data.description,
      is_publish: true,

    };
    try {
      await saveEula(token, payload);

      const res = await getEulaList(token, page);
      setData(res.data?.[0]?.results ?? []);

      setEditOpen(false);
      toast.success("Agreement updated successfully");
    } catch (error) {
      toast.error("Failed to update service catalog");
    } finally {
      setUpdating(false);
      setCreating(false);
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
      return true; // ✅ SUCCESS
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
          Add New
        </Button>
      </div>

      <EulaTable
        columns={EulaColumns(handleView, handleDeleteClick, handleEditClick, handleLinkClick)}
        data={data}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
        onRowClick={(row) => handleRowClick(row)}
      />

      {/* ✅ View Modal */}
      <LinkedServiceTasksModal
        open={open}
        onClose={() => setOpen(false)}
        tasks={tasks}
        onUnlinkClick={handleUnlinkClick}
      />
      <ViewEulaDialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        data={viewData}
      />
      {/* ✅ Confirmation Modal */}
      <UnlinkConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmUnlink}
        loading={loading}
      />
      <DeleteConfirmEulaDialog
        open={deleteOpen}
        catalogName={deleteEula?.name}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
      <UpdateEulaDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        loading={updating}
        initialData={{
          version: editRow?.version,
          description: editRow?.draft_data,
        }}
        onSaveDraft={handleSaveDraftEula}
        onSavePublish={handleSavePublishEula}
        token={token}
      // handleDefault={handleDefault}
      />
      {/* 
      <LinkServiceTasksModal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        tasks={excludedTasks}
        onSave={handleLinkSave}
        loading={linking}
      /> */}

      <AddEulaDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        // onSave={handleCreateCatalog}
        onSaveDraft={handleSaveDraftEula}
        onSavePublish={handleSavePublishEula}
        loading={creating}
        token={token}
      />

    </div>
  );
}
