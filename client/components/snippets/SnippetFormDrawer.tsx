'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import Drawer from '@/components/ui/Drawer';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { LANGUAGES } from '@/lib/constants';
import { createSnippet, updateSnippet } from '@/lib/snippets';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import type { Snippet, Category, SnippetInput, PopulatedCategory } from '@/lib/types';

interface SnippetFormDrawerProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  snippet: Snippet | null; // null = create mode
  categories: Category[];
}

function currentCategoryId(snippet: Snippet | null): string {
  if (!snippet || !snippet.categoryId) return '';
  if (typeof snippet.categoryId === 'object') return (snippet.categoryId as PopulatedCategory)._id;
  return snippet.categoryId;
}

export default function SnippetFormDrawer({
  open,
  onClose,
  onSaved,
  snippet,
  categories,
}: SnippetFormDrawerProps) {
  const isEdit = Boolean(snippet);
  const { success } = useToast();

  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Reset / hydrate fields whenever the drawer opens or target snippet changes.
  useEffect(() => {
    if (!open) return;
    setError(null);
    if (snippet) {
      setTitle(snippet.title);
      setLanguage(snippet.language || 'javascript');
      setCode(snippet.code);
      setDescription(snippet.description || '');
      setNotes(snippet.notes || '');
      setTags(snippet.tags.join(', '));
      setCategoryId(currentCategoryId(snippet));
    } else {
      setTitle('');
      setLanguage('javascript');
      setCode('');
      setDescription('');
      setNotes('');
      setTags('');
      setCategoryId('');
    }
  }, [open, snippet]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) return setError('Title is required.');
    if (!code.trim()) return setError('Code is required.');

    const payload: SnippetInput = {
      title: title.trim(),
      language,
      code,
      description: description.trim(),
      notes: notes.trim(),
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      categoryId: categoryId || null,
    };

    setSaving(true);
    try {
      if (isEdit && snippet) {
        await updateSnippet(snippet._id, payload);
        success('Snippet updated');
      } else {
        await createSnippet(payload);
        success('Snippet created');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save snippet.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit snippet' : 'New snippet'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="snippet-form" disabled={saving}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Create snippet'}
          </Button>
        </>
      }
    >
      <form id="snippet-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Title</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Debounce hook"
            disabled={saving}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Language</label>
            <Select value={language} onChange={(e) => setLanguage(e.target.value)} disabled={saving}>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Category</label>
            <Select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={saving}
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Code</label>
          <Textarea
            mono
            rows={10}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here…"
            disabled={saving}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Description <span className="text-muted/60">(optional)</span>
          </label>
          <Textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this snippet do?"
            disabled={saving}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Notes <span className="text-muted/60">(optional)</span>
          </label>
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Usage notes, gotchas, links…"
            disabled={saving}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Tags <span className="text-muted/60">(comma-separated)</span>
          </label>
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="react, hooks, async"
            disabled={saving}
          />
        </div>
      </form>
    </Drawer>
  );
}
