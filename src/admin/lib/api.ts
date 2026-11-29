// Same-origin fetch to /api: the Better Auth session cookie goes along automatically.
// Rejects with Error(message) using the API's { error } body, ready for toast / inline banners.
// A FormData body is sent as multipart (uploads); anything else as JSON.
export async function api<T>(path: string, init?: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; query?: Record<string, unknown> }): Promise<T> {
  const qs = init?.query
    ? `?${new URLSearchParams(Object.entries(init.query).filter(([, v]) => v !== undefined && v !== '' && v !== null).map(([k, v]) => [k, String(v)]))}`
    : ''
  const res = await fetch(`/api${path}${qs}`, {
    method: init?.method ?? (init?.body === undefined ? 'GET' : 'POST'),
    headers: init?.body === undefined || init.body instanceof FormData ? undefined : { 'content-type': 'application/json' },
    body: init?.body === undefined ? undefined : init.body instanceof FormData ? init.body : JSON.stringify(init.body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? `Request failed (${res.status})`)
  return data as T
}
