'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { Plus, Code2, Loader2, AlertCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import SnippetFilters from '@/components/snippets/SnippetFilters';
import SnippetCard from '@/components/snippets/SnippetCard';
import SnippetFormDrawer from '@/components/snippets/SnippetFormDrawer';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import { SnippetGridSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/context/ToastContext';
import { useSnippetFilters } from '@/hooks/useSnippetFilters';
import { listSnippets, deleteSnippet, toggleFavorite, recordCopy } from '@/lib/snippets';
import { listCategories } from '@/lib/categories';
import { ApiError } from '@/lib/api';
import type { Snippet, Category } from '@/lib/types';

function SnippetsView() {
  // Filter state is mirrored to the URL (deep-linkable, survives refresh).
  const { filters, setFilters, clearFilters, hasActiveFilters } = useSnippetFilters();
  const { success, error: toastError } = useToast();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Drawer (create/edit) + delete dialog state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Snippet | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Snippet | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load categories once.
  useEffect(() => {
    listCategories()
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, []);

  const fetchSnippets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listSnippets(filters);
      setSnippets(data.snippets);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load snippets.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce refetch when filters change (covers search-as-you-type).
  const firstRun = useRef(true);
  useEffect(() => {
    const delay = firstRun.current ? 0 : 300;
    firstRun.current = false;
    const t = setTimeout(fetchSnippets, delay);
    return () => clearTimeout(t);
  }, [fetchSnippets]);

  function openCreate() {
    setEditing(null);
    setDrawerOpen(true);
  }
  function openEdit(s: Snippet) {
    setEditing(s);
    setDrawerOpen(true);
  }

  async function handleToggleFavorite(s: Snippet) {
    // Optimistic update
    setSnippets((prev) =>
      prev.map((x) => (x._id === s._id ? { ...x, favorite: !x.favorite } : x))
    );
    try {
      await toggleFavorite(s._id);
      // If filtering by favorites, a now-unfavorited card should drop out.
      if (filters.favorite) fetchSnippets();
    } catch {
      setSnippets((prev) =>
        prev.map((x) => (x._id === s._id ? { ...x, favorite: s.favorite } : x))
      );
    }
  }

  async function handleCopy(s: Snippet) {
    setSnippets((prev) =>
      prev.map((x) => (x._id === s._id ? { ...x, copyCount: x.copyCount + 1 } : x))
    );
    try {
      await recordCopy(s._id);
    } catch {
      /* non-critical */
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSnippet(deleteTarget._id);
      setSnippets((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      setDeleteTarget(null);
      success('Snippet deleted');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete snippet.';
      setError(msg);
      toastError(msg);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Snippets"
        description="Browse, search, and manage all your code snippets."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} />
            New Snippet
          </Button>
        }
      />

      <SnippetFilters
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <SnippetGridSkeleton />
      ) : snippets.length === 0 ? (
        <EmptyState
          icon={Code2}
          title={hasActiveFilters ? 'No snippets match your filters' : 'No snippets yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your filters.'
              : 'Create your first snippet to get started.'
          }
          action={
            <Button onClick={openCreate} className="mt-1">
              <Plus size={16} />
              New Snippet
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {snippets.map((s) => (
            <SnippetCard
              key={s._id}
              snippet={s}
              onToggleFavorite={handleToggleFavorite}
              onCopy={handleCopy}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Create / Edit drawer */}
      <SnippetFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={fetchSnippets}
        snippet={editing}
        categories={categories}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete snippet?"
        message={`"${deleteTarget?.title}" will be permanently removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default function SnippetsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-muted">
          <Loader2 size={22} className="animate-spin" />
        </div>
      }
    >
      <SnippetsView />
    </Suspense>
  );
}
