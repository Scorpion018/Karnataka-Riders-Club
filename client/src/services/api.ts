import { withBasePath } from '@/utils/sitePath';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/** Maps an API-style path to its pre-built file, e.g. /api/rides/nandi -> /data/rides/nandi.json. */
function dataUrl(url: string): string {
  const pathname = url.split('?')[0]!.slice('/api/'.length).replace(/\/+$/, '');
  return withBasePath(`/data/${pathname}.json`);
}

async function get<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(dataUrl(url), { headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0);
  }
  // Static hosts answer unknown paths with the app shell (HTML), so anything that is not JSON is a 404.
  if (res.status === 404 || !(res.headers.get('content-type') ?? '').includes('json')) throw new ApiError('Not found', 404);
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ApiError(String(json.error || `Request failed (${res.status})`), res.status, json);
  return ('data' in json ? json.data : json) as T;
}

/** Reads the website's pre-built content files. */
export const api = { get };
