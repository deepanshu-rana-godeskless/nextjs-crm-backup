// /api/service_catalog/get/service_catalog/?page=1

import { fetchApi } from "@/lib/api-utils";
import { AllServiceCatalogResponse } from "../types/service-catalog";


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
