
import { fetchApi } from '@/lib/api-utils';

export async function deleteVisit(

) {

}
export async function getSkillGroupRoleData(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/list/data/`, token, cookies });
}
// https://dazzleqa.godeskless.com/api/list/data/
// /api/tracking/map/fr/list/

export async function getMappedAgents(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/tracking/map/fr/list/`,
        token,
        body: payload,
        method: 'POST',
    });
}


export async function getMappedCustomer(
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/tracking/map/requestor/list/`,
        token,
        method: 'POST',
    });
}