/**
 * Small fetch wrapper for client components calling our REST API (src/app/api/**).
 * Throws an ApiClientError with the server's message, so components can show it to the user.
 */
export class ApiClientError extends Error {
  constructor(
    public status: number,
    message: string,
    public issues?: Record<string, string[] | undefined>,
  ) {
    super(message);
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const issues = data?.issues as Record<string, string[] | undefined> | undefined;
    const first = issues ? Object.entries(issues).find(([, v]) => v?.length) : undefined;
    const message = first ? `${data.error ?? "Invalid input"}: ${first[0]} - ${first[1]![0]}` : (data?.error ?? `Request failed (${res.status})`);
    throw new ApiClientError(res.status, message, issues);
  }
  return data as T;
}

export const api = {
  get: <T>(url: string) => request<T>("GET", url),
  post: <T>(url: string, body?: unknown) => request<T>("POST", url, body ?? {}),
  patch: <T>(url: string, body?: unknown) => request<T>("PATCH", url, body ?? {}),
  put: <T>(url: string, body?: unknown) => request<T>("PUT", url, body ?? {}),
  delete: <T>(url: string) => request<T>("DELETE", url),
};

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}
