type JsonRequestOptions = {
    method?: string;
    body?: unknown;
};

function csrfToken(): string {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

export async function requestJson<T = any>(url: string, options: JsonRequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-CSRF-TOKEN': csrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
    };

    const init: RequestInit = {
        method: options.method ?? 'GET',
        headers,
        credentials: 'same-origin',
    };

    if (options.body !== undefined) {
        if (options.body instanceof FormData) {
            init.body = options.body;
        } else {
            headers['Content-Type'] = 'application/json';
            init.body = JSON.stringify(options.body);
        }
    }

    const response = await fetch(url, init);
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = payload?.message || payload?.error || 'The request could not be completed.';
        const error = new Error(message) as Error & { errors?: Record<string, string[]> };
        error.errors = payload?.errors;
        throw error;
    }

    return payload as T;
}

export const postJson = <T = any>(url: string, body?: unknown) =>
    requestJson<T>(url, { method: 'POST', body });

export const patchJson = <T = any>(url: string, body?: unknown) =>
    requestJson<T>(url, { method: 'PATCH', body });

export const deleteJson = <T = any>(url: string) =>
    requestJson<T>(url, { method: 'DELETE' });
