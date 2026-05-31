'use client';

import { useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Check } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { useToast } from '@/context/ToastContext';
import { recordCopy } from '@/lib/snippets';
import type { Snippet } from '@/lib/types';

interface SnippetMiniListProps {
  snippets: Snippet[];
  /** Right-aligned metric for each row (e.g. copy count or "2h ago"). */
  metric: (s: Snippet) => ReactNode;
  emptyText: string;
  /** Notifies the parent after a successful copy so it can refresh metrics. */
  onCopied?: () => void;
}

export default function SnippetMiniList({
  snippets,
  metric,
  emptyText,
  onCopied,
}: SnippetMiniListProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (snippets.length === 0) {
    return <p className="mt-3 text-sm text-muted">{emptyText}</p>;
  }

  async function handleCopy(s: Snippet) {
    try {
      await navigator.clipboard.writeText(s.code);
      success('Copied to clipboard');
    } catch {
      error('Could not access clipboard');
    }
    setCopiedId(s._id);
    setTimeout(() => setCopiedId(null), 1500);
    try {
      await recordCopy(s._id);
      onCopied?.();
    } catch {
      /* non-critical */
    }
  }

  return (
    <ul className="mt-3 divide-y divide-border">
      {snippets.map((s) => (
        <li key={s._id} className="group flex items-center gap-3 py-2.5">
          <button
            onClick={() => router.push(`/snippets/${s._id}`)}
            className="min-w-0 flex-1 text-left"
          >
            <p className="truncate text-sm font-medium group-hover:text-accent">{s.title}</p>
            <p className="truncate text-xs text-muted">{metric(s)}</p>
          </button>
          <Badge variant="accent">{s.language}</Badge>
          <button
            onClick={() => handleCopy(s)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground"
            aria-label="Copy code"
          >
            {copiedId === s._id ? (
              <Check size={15} className="text-green-400" />
            ) : (
              <Copy size={15} />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
