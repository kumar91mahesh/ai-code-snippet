'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import type { SnippetFilters, SortOption } from '@/lib/types';

const DEFAULT_SORT: SortOption = 'newest';

/** Read the current filters out of URL search params. */
function parse(sp: URLSearchParams): SnippetFilters {
  return {
    search: sp.get('search') || undefined,
    category: sp.get('category') || undefined,
    language: sp.get('language') || undefined,
    favorite: sp.get('favorite') === 'true' ? true : undefined,
    sort: (sp.get('sort') as SortOption) || DEFAULT_SORT,
  };
}

/** Serialize filters into a query string (omitting empty / default values). */
function toQuery(f: SnippetFilters): string {
  const p = new URLSearchParams();
  if (f.search) p.set('search', f.search);
  if (f.category) p.set('category', f.category);
  if (f.language) p.set('language', f.language);
  if (f.favorite) p.set('favorite', 'true');
  if (f.sort && f.sort !== DEFAULT_SORT) p.set('sort', f.sort);
  return p.toString();
}

export interface UseSnippetFilters {
  filters: SnippetFilters;
  setFilters: (next: SnippetFilters) => void;
  clearFilters: () => void;
  /** True when any filter beyond the default sort is active. */
  hasActiveFilters: boolean;
}

/**
 * Manages snippet filter state and mirrors it to the URL query string so
 * filters are preserved across refreshes and are shareable/bookmarkable.
 * URL writes are debounced to stay smooth during search-as-you-type.
 */
export function useSnippetFilters(): UseSnippetFilters {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Initialize from the URL once; thereafter this hook owns the state.
  const [filters, setFiltersState] = useState<SnippetFilters>(() => parse(searchParams));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncUrl = useCallback(
    (next: SnippetFilters) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const qs = toQuery(next);
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }, 350);
    },
    [router, pathname]
  );

  const setFilters = useCallback(
    (next: SnippetFilters) => {
      setFiltersState(next); // update UI immediately
      syncUrl(next); // mirror to URL (debounced)
    },
    [syncUrl]
  );

  const clearFilters = useCallback(() => {
    const cleared: SnippetFilters = { sort: DEFAULT_SORT };
    setFiltersState(cleared);
    if (timer.current) clearTimeout(timer.current);
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.category ||
      filters.language ||
      filters.favorite ||
      (filters.sort && filters.sort !== DEFAULT_SORT)
  );

  return { filters, setFilters, clearFilters, hasActiveFilters };
}
