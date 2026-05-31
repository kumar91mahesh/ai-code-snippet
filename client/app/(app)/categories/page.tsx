'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, FolderTree, AlertCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import { CategoryCardSkeleton } from '@/components/ui/Skeleton';
import CategoryCard from '@/components/categories/CategoryCard';
import CategoryFormModal from '@/components/categories/CategoryFormModal';
import { useToast } from '@/context/ToastContext';
import { listCategories, deleteCategory } from '@/lib/categories';
import { listSnippets } from '@/lib/snippets';
import { ApiError } from '@/lib/api';
import type { Category } from '@/lib/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { success, error: toastError } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { categories: cats } = await listCategories();
      setCategories(cats);

      // Snippet count per category (uses the API's `total`, unaffected by pagination).
      const entries = await Promise.all(
        cats.map(async (c) => {
          try {
            const res = await listSnippets({ category: c._id });
            return [c._id, res.total] as const;
          } catch {
            return [c._id, 0] as const;
          }
        })
      );
      setCounts(Object.fromEntries(entries));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(c: Category) {
    setEditing(c);
    setModalOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget._id);
      setCategories((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      setDeleteTarget(null);
      success('Category deleted');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete category.';
      setError(msg);
      toastError(msg);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize your snippets into categories."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} />
            New Category
          </Button>
        }
      />

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          description="Create a category to group related snippets."
          action={
            <Button onClick={openCreate} className="mt-1">
              <Plus size={16} />
              New Category
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard
              key={c._id}
              category={c}
              count={counts[c._id]}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <CategoryFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
        category={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={`"${deleteTarget?.name}" will be deleted. Its snippets won't be removed — they'll just become uncategorized.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
