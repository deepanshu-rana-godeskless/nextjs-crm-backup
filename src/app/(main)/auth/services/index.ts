import { getApiBaseUrl } from '@/lib/api-utils';

const baseUrl = getApiBaseUrl();

export async function loginAPI(data: { email: string; password: string }) {
    const res = await fetch(`${baseUrl}/api/admin/login/v2/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: data.email,
            password: data.password,
            source: 'ACCOUNTADMIN_APP',
        }),
    });
    const response = await res.json();
    return { status: res.status, data: response };
}

export async function logoutAPI({ token, login_id }: { token: string; login_id: string }) {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/api/log-out/`;
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ token, login_id }),
    });
    return res.json();
}

export async function fetchWhitelabelConfig(platform: string) {
    const res = await fetch(`${baseUrl}/api/web/tenant/white/labels/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
    });
    if (!res.ok) throw new Error('Failed to fetch whitelabel config');
    const json = await res.json();
    return json.data?.[0] || null;
}

export async function getUserAccessPermissions(token: string) {
    const res = await fetch(`${baseUrl}/api/admin/user_access_permission/v2/`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'Authorization': `Bearer ${token}`,
        },
    });
    const response = await res.json();
    return { status: res.ok, data: response.data, error: response.error };
}

export async function getStepsData(token: string) {
    const res = await fetch(`${baseUrl}/api/admin/steps_status/`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'Authorization': `Bearer ${token}`,
        },
    });
    const response = await res.json();
    return { status: res.ok, data: response, error: response.error };
}

// API for Forgot Password / Activate Account
export async function requestAccountLinkAPI({ email, isForgetPassword }: { email: string; isForgetPassword: boolean }) {
    const url = `${baseUrl}/api/stb/create/link/`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/plain, */*',
        },
        body: JSON.stringify({
            agent: true,
            email,
            is_forget_password: isForgetPassword,
        }),
    });
    const response = await res.json();
    return { status: res.ok, data: response.data, error: response.error };
}
