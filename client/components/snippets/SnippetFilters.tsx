'use client';

import { Star, X } from 'lucide-react';
import Select from '@/components/ui/Select';
import SearchInput from '@/components/ui/SearchInput';
import { cn } from '@/lib/cn';
import { LANGUAGES } from '@/lib/constants';
import type { Category, SnippetFilters as Filters, SortOption } from '@/lib/types';

interface SnippetFiltersProps {
  filters: Filters;
  categories: Category[];
  onChange: (next: Filters) => void;
  onClear?: () => void;
  hasActiveFilters?: boolean;
}

export default function SnippetFilters({
  filters,
  categories,
  onChange,
  onClear,
  hasActiveFilters,
}: SnippetFiltersProps) {
  function update(patch: Partial<Filters>) {
    onChange({ ...filters, ...patch });
  }

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {/* Search by title, description, or code */}
      <SearchInput
        className="min-w-[200px] flex-1"
        value={filters.search || ''}
        onChange={(v) => update({ search: v || undefined })}
        placeholder="Search title, description, or code…"
      />

      {/* Category */}
      <Select
        className="w-auto"
        value={filters.category || ''}
        onChange={(e) => update({ category: e.target.value || undefined })}
      >
        <option value="">All categories</option>
        <option value="none">Uncategorized</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>

      {/* Language */}
      <Select
        className="w-auto"
        value={filters.language || ''}
        onChange={(e) => update({ language: e.target.value || undefined })}
      >
        <option value="">All languages</option>
        {LANGUAGES.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </Select>

      {/* Sort */}
      <Select
        className="w-auto"
        value={filters.sort || 'newest'}
        onChange={(e) => update({ sort: e.target.value as SortOption })}
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="alpha">Alphabetical</option>
        <option value="recent">Recently used</option>
        <option value="popular">Most copied</option>
      </Select>

      {/* Favorites toggle */}
      <button
        onClick={() => update({ favorite: filters.favorite ? undefined : true })}
        className={cn(
          'flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
          filters.favorite
            ? 'border-amber-400/40 bg-amber-400/10 text-amber-400'
            : 'border-border bg-surface text-muted hover:text-foreground'
        )}
        aria-pressed={filters.favorite ? true : false}
      >
        <Star size={15} fill={filters.favorite ? 'currentColor' : 'none'} />
        Favorites
      </button>

      {/* Clear all */}
      {hasActiveFilters && onClear && (
        <button
          onClick={onClear}
          className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted hover:text-foreground"
        >
          <X size={15} />
          Clear
        </button>
      )}
    </div>
  );
}
