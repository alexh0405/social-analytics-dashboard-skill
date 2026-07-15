export class ApiError extends Error {
  constructor(message: string, public status: number, public retryAfter?: number) {
    super(message);
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, cache: "no-store" });
      if (response.ok) return (await response.json()) as T;
      const retryAfter = Number(response.headers.get("retry-after") ?? 0);
      const body = await response.text();
      if ((response.status === 429 || response.status >= 500) && attempt + 1 < attempts) {
        await new Promise((resolve) => setTimeout(resolve, Math.max(retryAfter * 1000, 500 * 2 ** attempt)));
        continue;
      }
      throw new ApiError(`API ${response.status}: ${body.slice(0, 300)}`, response.status, retryAfter);
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError || attempt + 1 === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
  throw lastError;
}
