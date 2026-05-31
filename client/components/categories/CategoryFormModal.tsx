'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { CATEGORY_COLORS } from '@/lib/constants';
import { createCategory, updateCategory } from '@/lib/categories';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import type { Category } from '@/lib/types';

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  category: Category | null; // null = create mode
}

export default function CategoryFormModal({
  open,
  onClose,
  onSaved,
  category,
}: CategoryFormModalProps) {
  const isEdit = Boolean(category);
  const { success } = useToast();

  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(category?.name ?? '');
    setColor(category?.color ?? CATEGORY_COLORS[0]);
  }, [open, category]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError('Category name is required.');

    setSaving(true);
    try {
      if (isEdit && category) {
        await updateCategory(category._id, { name: name.trim(), color });
        success('Category updated');
      } else {
        await createCategory({ name: name.trim(), color });
        success('Category created');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="text-base font-semibold">{isEdit ? 'Edit category' : 'New category'}</h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. React, Utilities, SQL"
            disabled={saving}
            autoFocus
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Color</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  'h-7 w-7 rounded-full transition-transform',
                  color === c ? 'ring-2 ring-offset-2 ring-offset-surface' : 'hover:scale-110'
                )}
                style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : undefined }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Create category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
