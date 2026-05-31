'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, Copy, Check, Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import type { Snippet, PopulatedCategory } from '@/lib/types';

interface SnippetCardProps {
  snippet: Snippet;
  onToggleFavorite: (s: Snippet) => void;
  onCopy: (s: Snippet) => void;
  onEdit: (s: Snippet) => void;
  onDelete: (s: Snippet) => void;
}

function getCategory(snippet: Snippet): PopulatedCategory | null {
  if (snippet.categoryId && typeof snippet.categoryId === 'object') {
    return snippet.categoryId as PopulatedCategory;
  }
  return null;
}

export default function SnippetCard({
  snippet,
  onToggleFavorite,
  onCopy,
  onEdit,
  onDelete,
}: SnippetCardProps) {
  const [copied, setCopied] = useState(false);
  const { success, error } = useToast();
  const category = getCategory(snippet);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet.code);
      success('Copied to clipboard');
    } catch {
      error('Could not access clipboard');
    }
    onCopy(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Card className="flex animate-fade-in-up flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 p-4 pb-2">
        <div className="min-w-0">
          <Link href={`/snippets/${snippet._id}`} className="block truncate font-medium hover:text-accent">
            {snippet.title}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge variant="accent">{snippet.language}</Badge>
            {category && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: `${category.color}22`, color: category.color }}
              >
                {category.name}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => onToggleFavorite(snippet)}
          className={cn(
            'shrink-0 rounded-md p-1.5 transition-colors',
            snippet.favorite
              ? 'text-amber-400 hover:bg-surface-hover'
              : 'text-muted hover:bg-surface-hover hover:text-foreground'
          )}
          aria-label={snippet.favorite ? 'Unfavorite' : 'Favorite'}
        >
          <Star size={16} fill={snippet.favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Code preview */}
      <div className="px-4">
        <pre className="max-h-32 overflow-hidden rounded-lg border border-border bg-background p-3 text-xs">
          <code className="font-mono text-muted">{snippet.code}</code>
        </pre>
      </div>

      {/* Tags */}
      {snippet.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 px-4 pt-3">
          {snippet.tags.map((tag) => (
            <span key={tag} className="text-xs text-muted">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="mt-auto flex items-center justify-between border-t border-border p-2 pt-2">
        <span className="px-2 text-xs text-muted">
          {snippet.copyCount > 0 ? `${snippet.copyCount} copies` : 'Not copied yet'}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            onClick={handleCopy}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground"
            aria-label="Copy code"
          >
            {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
          </button>
          <button
            onClick={() => onEdit(snippet)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground"
            aria-label="Edit"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={() => onDelete(snippet)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-red-400"
            aria-label="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </Card>
  );
}
