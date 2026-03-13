import { fetchApi } from '@/lib/api-utils';


export async function getLanguageList(token: string, cookies?: string): Promise<any> {
    return fetchApi({  endpoint: `/api/language_list/`, token, cookies, });
}

export async function changeLanguage(payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/admin/update/language/`, token,
        body: payload,
        method: 'POST',
    });
}



