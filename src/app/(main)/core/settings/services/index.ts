import { fetchApi } from "@/lib/api-utils";
import { AllServiceCatalogResponse } from "../types/service-catalog";
import { getAssetType } from "../../tickets/[ticket_id]/lib/ticket-details-utils";


export async function getAllServiceCatalog(token: string, pageNo: number, cookies?: string): Promise<AllServiceCatalogResponse> {
    return fetchApi({ endpoint: `/api/service_catalog/get/service_catalog/?page=${pageNo}`, token, cookies });
}
export async function getLinkedServiceTasks(
    token: string,
    catalogId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/alloted/service_tasks/${catalogId}/`,
        token,
        cookies,
    });
}


export async function detachCatalogTask(
    token: string,
    payload: {
        sc_id: number;
        st_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/detach/catalog_task/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function deleteServiceCatalog(
    token: string,
    catalogId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/update/delete/${catalogId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}
export async function updateServiceCatalog(
    token: string,
    catalogId: number,
    payload: {
        id: number;
        name: string;
        description: string | null;
        discount: number | null;
        is_deleted: boolean;
        created_by: number;
        last_updated_by: number;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/update/delete/${catalogId}/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}

export async function associateCatalogTask(
    token: string,
    payload: {
        sc_id: number;
        st_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/associate/task/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function createServiceCatalog(
    token: string,
    payload: {
        name: string;
        description: string | null;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/create/catalog/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}
export async function getAllServiceTask(token: string, pageNo: number, cookies?: string): Promise<AllServiceCatalogResponse> {
    return fetchApi({ endpoint: `/api/service_catalog/get/service_tasks/?page=${pageNo}`, token, cookies });
}


export async function getAssociatedChecklists(
    token: string,
    taskid: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/get/associated_checklist/${taskid}/`,
        token,
        cookies,
    });
}

export async function detachChecklist(
    token: string,
    payload: {
        st_id: number;
        checklist_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/get/deassociated/checklist/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}


export async function deleteServiceTask(
    token: string,
    taskId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/service_tasks/update_delete/${taskId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}



export async function updateServiceTask(
    token: string,
    taskId: number,
    payload: {
        id: number;
        name: string;
        description: string | null;
        discount: number | null;
        time: number;
        cost: number | null;
        created_by: number;
        last_updated_by: number;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/service_tasks/update_delete/${taskId}/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}


export async function associateChecklist(
    token: string,
    payload: {
        st_id: number;
        checklist_id: number[];
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/associate/checklist/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function createServiceTask(
    token: string,
    payload: {
        name: string;
        description: string | null;
        cost: number | null;
    },
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/service_catalog/add/tasks/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}
export async function getAllChecklist(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/form/checklist/view/?page=${pageNo}`, token, cookies });
}

export async function deleteChecklist(
    token: string,
    checklistId: number,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/form/checklist/${checklistId}/`,
        method: "DELETE",
        token,
        cookies,
    });
}

export async function getMobileConfig(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/admin/set_config_param/`, token, cookies });
}

export async function updateMobileConfig(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/admin/set_config_param/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}
export async function uploadLogo(token: string, file: any): Promise<any> {
    console.log("uploadAttachment", file)
    const formData = new FormData();
    formData.append("attachment", file);           // (binary)
    formData.append("name", file.name);             // filename
    formData.append("asset_type", String(getAssetType(file))); // e.g., 'image', 'document'
    return fetchApi({
        endpoint: `/api/v3/assets/multipart/`,
        token,
        method: 'POST',
        body: formData,
        isFormData: true
    });
}

export async function getCsrPreview(token: string,  cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/csr/form/data/`, token, cookies });
}


export async function getEulaList(token: string,pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/eula/licence/list/?page=${pageNo}`, token, cookies });
}


export async function deleteAgreement(
    token: string,
    id: number,
    cookies?: string
) {
    console.log("deleteAgreementdeleteAgreementdeleteAgreementdeleteAgreement")
    return fetchApi({
        endpoint: `/api/user/license/agreement/${id}`,
        method: "DELETE",
        token,
        cookies,
    });
}



export async function updateEula(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/draft/agreement/data/`,
        method: "POST",
        body: payload,
        token,
        cookies,
    });
}

export async function saveEula(
    token: string,
    payload: any,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/user/license/agreement/`,
        method: "PUT",
        body: payload,
        token,
        cookies,
    });
}

export async function DefaultEula(
    token: string,
    cookies?: string
) {
    return fetchApi({
        endpoint: `/api/user/license/agreement/`,
        method: "POST",
        body: {version:null},
        token,
        cookies,
    });
}