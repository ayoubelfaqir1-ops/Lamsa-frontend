import { config } from '@/lib/config';
import { session } from '@/lib/session';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Query = Record<string, string | number | boolean | null | undefined>;

interface Options {
  method?: Method;
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

/** An error answer from the API. `fields` holds Laravel's validation messages, one per field. */
export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

function buildUrl(path: string, query?: Query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return `${config.apiUrl}${path}${search ? `?${search}` : ''}`;
}

export async function api<T>(path: string, { method = 'GET', body, query, signal }: Options = {}): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  const token = session.get();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let payload: BodyInit | undefined;
  let verb: Method = method;
  if (body instanceof FormData) {
    // PHP only reads uploaded files on POST, so Laravel gets the real verb in "_method".
    if (method !== 'POST') {
      body.set('_method', method);
      verb = 'POST';
    }
    payload = body;
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), { method: verb, headers, body: payload, signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'We can’t reach Lamsa right now. Check your connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data as T;

  // A token the API no longer accepts: log out, unless a newer token has replaced it.
  if (response.status === 401 && token && session.get() === token) session.set(null);

  const fields = Object.fromEntries(
    Object.entries((data?.errors ?? {}) as Record<string, string[]>).map(([key, messages]) => [key, messages[0]]),
  );
  throw new ApiError(response.status, messageFor(response.status, data?.message), fields);
}

function messageFor(status: number, message?: string) {
  if (status === 429) return 'Too many tries in a short time. Wait a minute, then try again.';
  if (status >= 500) return 'Something went wrong on our side. Try again in a moment.';
  return message || 'Something went wrong. Try again.';
}
