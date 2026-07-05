"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * Central helper for reading/writing catalog filter state to the URL.
 * Every mutation resets pagination (except explicit page changes) and uses
 * `scroll: false` to keep the user's position in the list.
 */
export function useCatalogParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const commit = useCallback(
    (next: URLSearchParams, { resetPage = true }: { resetPage?: boolean } = {}) => {
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(searchParams);
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      commit(next);
    },
    [searchParams, commit],
  );

  const toggleInList = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams);
      const current = (next.get(key)?.split(",") ?? []).filter(Boolean);
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      if (updated.length) next.set(key, updated.join(","));
      else next.delete(key);
      commit(next);
    },
    [searchParams, commit],
  );

  const setPage = useCallback(
    (page: number) => {
      const next = new URLSearchParams(searchParams);
      if (page <= 1) next.delete("page");
      else next.set("page", String(page));
      commit(next, { resetPage: false });
    },
    [searchParams, commit],
  );

  const clearAll = useCallback(() => {
    // Preserve free-text search; clear structured filters.
    const next = new URLSearchParams();
    const search = searchParams.get("search");
    if (search) next.set("search", search);
    commit(next);
  }, [searchParams, commit]);

  return { searchParams, setParam, toggleInList, setPage, clearAll };
}
