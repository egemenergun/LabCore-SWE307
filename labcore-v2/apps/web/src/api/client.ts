import type { ApiErrorBody } from '@labcore/shared';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorBody['error']['code'] | 'NETWORK';
  readonly details?: unknown;

  constructor(status: number, code: ApiError['code'], message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Field-level messages from a VALIDATION_ERROR (supports Zod issue arrays and flattened maps). */
  fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    const d = this.details as unknown;
    if (Array.isArray(d)) {
      for (const issue of d) {
        if (issue && typeof issue === 'object') {
          const i = issue as { path?: unknown; message?: unknown };
          const key = Array.isArray(i.path) ? i.path.join('.') : typeof i.path === 'string' ? i.path : '';
          if (key && typeof i.message === 'string' && !(key in out)) out[key] = i.message;
        }
      }
    } else if (d && typeof d === 'object') {
      const fe = (d as { fieldErrors?: unknown }).fieldErrors ?? d;
      if (fe && typeof fe === 'object') {
        for (const [k, v] of Object.entries(fe as Record<string, unknown>)) {
          if (Array.isArray(v) && typeof v[0] === 'string') out[k] = v[0];
          else if (typeof v === 'string') out[k] = v;
        }
      }
    }
    return out;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export function buildQuery(query?: Query): string {
  if (!query) return '';
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Query;
}

export async function apiFetch<T>(path: string, opts: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}${buildQuery(opts.query)}`, {
      method: opts.method ?? 'GET',
      credentials: 'include',
      headers: opts.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check that the API is running.');
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const err = (data as Partial<ApiErrorBody> | null)?.error;
    throw new ApiError(res.status, err?.code ?? 'INTERNAL', err?.message ?? 'Something went wrong.', err?.details);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'FORBIDDEN') return error.message || 'You are not allowed to do that.';
    if (error.code === 'RATE_LIMITED') return 'Too many attempts. Please wait a few minutes and try again.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}
