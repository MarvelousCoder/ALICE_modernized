export type User = { id: number; full_name: string; username: string; email: string }

export async function api<T>(path: string, body?: object, method = body ? 'POST' : 'GET' ): Promise<T> {
    const token = localStorage.getItem('token')
    const response = await fetch(`/api${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    }).catch(() => null)

    const data = await response?.json().catch(() => null)
    if (response?.status === 204) return undefined as T
    if (response?.ok && data) return data as T

    const detail = data?.detail
    if (typeof detail === 'string') throw new Error(detail)
    if (Array.isArray(detail)) {
        throw new Error(detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join('. '))
    }
    throw new Error('Cannot reach the server. Please try again.')
}