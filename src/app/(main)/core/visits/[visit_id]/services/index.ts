
import { fetchApi, getApiBaseUrl } from '@/lib/api-utils';

// --- Delete Ticket API ---
export async function deleteTicket(
    token: string,
    ticketId: number | string,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/admin/ticket/${ticketId}/`,
        token,
        method: 'DELETE',
        cookies,
    });
}