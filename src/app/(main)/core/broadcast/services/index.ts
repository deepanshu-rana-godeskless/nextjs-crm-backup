import { fetchApi } from "@/lib/api-utils";
import { BroadcastResponse } from "../types/types";


export async function getBroadcastMessages(
    token: string,
    tab: "incoming" | "outgoing",
    page = 1,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/broadcast/message/?tab=${tab}&page=${page}`,
        token,
        method: 'GET',
        cookies,
    });
}

export async function sendBroadcastMessage(

    message_text: string,
    receiver_groups: number[],
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/broadcast/message/`,
        token,
        body: { "message_text": message_text, "receiver_groups": receiver_groups },
        method: 'POST',
    });
}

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

export async function getMessageRead(
    messageID: number,
    token: string,
    cookies?: string
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/broadcast/read/info/?msg_id=${messageID}`,
        token,
        method: 'GET',
        cookies,
    });
}
