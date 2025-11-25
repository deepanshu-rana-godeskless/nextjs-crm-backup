
import { fetchApi } from '@/lib/api-utils';
import { deleteVisitRequest, deleteVisitResponse } from '../types/visit';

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
