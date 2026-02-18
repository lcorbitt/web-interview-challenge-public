import type { ApiError } from '../types';

export async function parseErrorResponse(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as ApiError;
    return body.message || fallback;
  } catch {
    return fallback;
  }
}
