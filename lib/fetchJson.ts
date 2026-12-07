export class FetchError extends Error {
  constructor(public readonly status: number) {
    super(`Request failed with status ${status}`);
  }
}

export async function fetchJson<T = unknown>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new FetchError(response.status);
  return response.json();
}
