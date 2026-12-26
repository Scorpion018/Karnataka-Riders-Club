import { useCallback, useEffect, useReducer } from 'react';
import { ApiError, api } from '@/services/api';

interface Entry {
  data?: unknown;
  error?: ApiError;
  promise?: Promise<void>;
  fetchedAt: number;
}

const STALE_MS = 4000;
const entries = new Map<string, Entry>();
const subscribers = new Map<string, Set<() => void>>();

function notify(key: string) {
  subscribers.get(key)?.forEach((fn) => fn());
}

function load(key: string): Promise<void> {
  const current = entries.get(key) ?? { fetchedAt: 0 };
  if (current.promise) return current.promise;
  const promise = api
    .get<unknown>(key)
    .then(
      (data) => {
        entries.set(key, { data, fetchedAt: Date.now() });
      },
      (error: unknown) => {
        const err = error instanceof ApiError ? error : new ApiError(String(error), 0);
        entries.set(key, { data: current.data, error: err, fetchedAt: Date.now() });
      },
    )
    .finally(() => notify(key));
  entries.set(key, { ...current, promise });
  return promise;
}

/** Small stale-while-revalidate data hook for the website's content files. */
export function useFetch<T>(key: string | null) {
  const [, rerender] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    if (!key) return;
    const set = subscribers.get(key) ?? new Set();
    set.add(rerender);
    subscribers.set(key, set);
    const entry = entries.get(key);
    if (!entry || (!entry.promise && Date.now() - entry.fetchedAt > STALE_MS)) void load(key);
    return () => {
      set.delete(rerender);
    };
  }, [key]);

  const entry = key ? entries.get(key) : undefined;
  const reload = useCallback(() => (key ? load(key) : Promise.resolve()), [key]);

  return {
    data: entry?.data as T | undefined,
    error: entry?.data === undefined ? entry?.error : undefined,
    loading: Boolean(key) && entry?.data === undefined && !entry?.error,
    reload,
  };
}
