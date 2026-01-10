
import { fetchApi } from '@/lib/api-utils';
import { bulkUpdateVisitInDataResponse, bulkUpdateVisitRequest, bulkUpdateVisitResponse, deleteVisitRequest, deleteVisitResponse } from '../types/visit';

export async function deleteVisit(
    token: string,
    payload: deleteVisitRequest,
    cookies?: string
): Promise<deleteVisitResponse> {
    return fetchApi({
        endpoint: `/api/delete/recurring/visit/`,
        token,
        method: 'POST',
        body: payload,
        cookies,
    });
}

export async function bulkUpdateVisit(
    token: string,
    payload: bulkUpdateVisitRequest,
    cookies?: string
): Promise<bulkUpdateVisitResponse> {
    return fetchApi({
        endpoint: `/api/check/update/recurring/`,
        token,
        method: 'POST',
        body: payload,
        cookies,
    });
}
export async function getGroupWiseFR(
    token: string,
    payload: bulkUpdateVisitRequest,
    cookies?: string
): Promise<bulkUpdateVisitResponse> {
    return fetchApi({
        endpoint: `/api/group_wise/fr/`,
        token,
        method: 'POST',
        body: payload,
        cookies,
    });
}

// https://circledev.godeskless.com/api/v2/group/all/
export async function getAllGroups(
    token: string,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/group/all/`,
        token,
        method: 'GET',
        cookies,
    });
}

export async function getGroupBasedFA(
    token: string,
    payload: any,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/group_wise/fr/`,
        token,
        body: payload,
        method: 'POST',
        cookies,
    });
}
export async function updateVisit(
    token: string,
    payload: any,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/update/recurring/visit/`,
        token,
        body: payload,
        method: 'POST',
        cookies,
    });
}