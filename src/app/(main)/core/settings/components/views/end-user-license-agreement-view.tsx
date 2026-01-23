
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

  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [updating, setUpdating] = useState(false);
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



  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-end">
        <Button className="gap-2" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add New
        </Button>
      </div>

      <EulaTable
        columns={EulaColumns( handleDeleteClick, handleEditClick)}
        data={data}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
        onRowClick={(row) => handleRowClick(row)}
      />

     
      <ViewEulaDialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        data={viewData}
      />
    
      <DeleteConfirmEulaDialog
        open={deleteOpen}
        EulaName={deleteEula?.name}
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
      />

      <AddEulaDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaveDraft={handleSaveDraftEula}
        onSavePublish={handleSavePublishEula}
        loading={creating}
        token={token}
      />

    </div>
  );
}
