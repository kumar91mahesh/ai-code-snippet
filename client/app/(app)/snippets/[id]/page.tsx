'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Star,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  Calendar,
  Clock,
  Copy as CopyIcon,
  StickyNote,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import CodeBlock from '@/components/snippets/CodeBlock';
import SnippetFormDrawer from '@/components/snippets/SnippetFormDrawer';
import { getSnippet, deleteSnippet, toggleFavorite, recordCopy } from '@/lib/snippets';
import { listCategories } from '@/lib/categories';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/cn';
import type { Snippet, Category, PopulatedCategory } from '@/lib/types';

function fullDate(iso?: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getCategory(snippet: Snippet): PopulatedCategory | null {
  return snippet.categoryId && typeof snippet.categoryId === 'object'
    ? (snippet.categoryId as PopulatedCategory)
    : null;
}

export default function SnippetDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { id } = params;
  const { success, error: toastError } = useToast();

  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchSnippet = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { snippet } = await getSnippet(id);
      setSnippet(snippet);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load snippet.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSnippet();
    listCategories()
      .then((d) => setCategories(d.categories))
      .catch(() => {});
  }, [fetchSnippet]);

  async function handleToggleFavorite() {
    if (!snippet) return;
    setSnippet({ ...snippet, favorite: !snippet.favorite });
    try {
      await toggleFavorite(snippet._id);
    } catch {
      setSnippet({ ...snippet, favorite: snippet.favorite });
    }
  }

  async function handleCopy() {
    if (!snippet) return;
    setSnippet((s) => (s ? { ...s, copyCount: s.copyCount + 1 } : s));
    try {
      await recordCopy(snippet._id);
    } catch {
      /* non-critical */
    }
  }

  async function handleDelete() {
    if (!snippet) return;
    setDeleting(true);
    try {
      await deleteSnippet(snippet._id);
      success('Snippet deleted');
      router.push('/snippets');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete snippet.';
      setError(msg);
      toastError(msg);
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted">
        <Loader2 size={22} className="animate-spin" />
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div>
        <Button variant="ghost" onClick={() => router.push('/snippets')} className="mb-4">
          <ArrowLeft size={16} />
          Back to snippets
        </Button>
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error || 'Snippet not found.'}</span>
        </div>
      </div>
    );
  }

  const category = getCategory(snippet);

  return (
    <div className="mx-auto max-w-3xl">
      {/* Back + actions */}
      <div className="mb-5 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.push('/snippets')}>
          <ArrowLeft size={16} />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToggleFavorite}
            className={cn(snippet.favorite && 'text-amber-400')}
          >
            <Star size={15} fill={snippet.favorite ? 'currentColor' : 'none'} />
            {snippet.favorite ? 'Favorited' : 'Favorite'}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil size={15} />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={15} />
            Delete
          </Button>
        </div>
      </div>

      {/* Title + meta */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">{snippet.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="accent">{snippet.language}</Badge>
          {category && (
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: `${category.color}22`, color: category.color }}
            >
              {category.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <CopyIcon size={12} />
            {snippet.copyCount} {snippet.copyCount === 1 ? 'copy' : 'copies'}
          </span>
        </div>
      </div>

      {/* Description */}
      {snippet.description && <p className="mb-4 text-sm text-muted">{snippet.description}</p>}

      {/* Tags */}
      {snippet.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {snippet.tags.map((tag) => (
            <Badge key={tag}>#{tag}</Badge>
          ))}
        </div>
      )}

      {/* Code */}
      <CodeBlock code={snippet.code} language={snippet.language} onCopy={handleCopy} />

      {/* Notes (optional) */}
      {snippet.notes && (
        <Card className="mt-5">
          <CardBody>
            <h2 className="mb-2 flex items-center gap-1.5 text-sm font-medium">
              <StickyNote size={15} className="text-muted" />
              Notes
            </h2>
            <p className="whitespace-pre-wrap text-sm text-muted">{snippet.notes}</p>
          </CardBody>
        </Card>
      )}

      {/* Dates */}
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={13} />
          Created {fullDate(snippet.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} />
          Updated {fullDate(snippet.updatedAt)}
        </span>
      </div>

      {/* Edit drawer */}
      <SnippetFormDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={fetchSnippet}
        snippet={snippet}
        categories={categories}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete snippet?"
        message={`"${snippet.title}" will be permanently removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
